package com.campus.navigation.service;

import com.campus.navigation.dto.IndoorRouteRequest;
import com.campus.navigation.dto.IndoorRouteResponse;
import com.campus.navigation.dto.IndoorRouteResponse.IndoorRouteSegment;
import com.campus.navigation.dto.RouteStep;
import com.campus.navigation.exception.BadRequestException;
import com.campus.navigation.model.IndoorEdge;
import com.campus.navigation.model.IndoorNode;
import com.campus.navigation.model.Poi;
import com.campus.navigation.repository.IndoorEdgeRepository;
import com.campus.navigation.repository.IndoorNodeRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

/**
 * Indoor pathfinding using Dijkstra's algorithm on pixel-coordinate graphs.
 * Reuses the same algorithm pattern as RouteService but with:
 *   - Euclidean pixel distance instead of Haversine geo distance
 *   - Cross-floor connector nodes (staircase/lift) for multi-floor routing
 *   - Per-floor coordinate segments in the response
 */
@Service
public class IndoorRouteService {

    private final IndoorNodeRepository nodeRepository;
    private final IndoorEdgeRepository edgeRepository;
    private final PoiService poiService;

    public IndoorRouteService(IndoorNodeRepository nodeRepository,
                               IndoorEdgeRepository edgeRepository,
                               PoiService poiService) {
        this.nodeRepository = nodeRepository;
        this.edgeRepository = edgeRepository;
        this.poiService = poiService;
    }

    @Transactional(readOnly = true)
    public IndoorRouteResponse calculate(IndoorRouteRequest request) {
        Poi fromPoi = poiService.getEntity(request.getFromPoiId());
        Poi toPoi = poiService.getEntity(request.getToPoiId());

        if (fromPoi.getId().equals(toPoi.getId())) {
            throw new BadRequestException("Start and destination are the same place");
        }

        // Load all indoor nodes and edges (the indoor graph is small enough to load fully)
        List<IndoorNode> allNodes = nodeRepository.findAll();
        List<IndoorEdge> allEdges = edgeRepository.findAll();

        // Build adjacency including cross-floor connector edges
        Map<String, IndoorNode> nodeById = new HashMap<>();
        for (IndoorNode node : allNodes) {
            nodeById.put(node.getId(), node);
        }

        Map<String, List<String>> neighbours = new HashMap<>();
        for (IndoorEdge edge : allEdges) {
            if (!nodeById.containsKey(edge.getFromNode()) || !nodeById.containsKey(edge.getToNode())) {
                continue;
            }
            neighbours.computeIfAbsent(edge.getFromNode(), k -> new ArrayList<>()).add(edge.getToNode());
            neighbours.computeIfAbsent(edge.getToNode(), k -> new ArrayList<>()).add(edge.getFromNode());
        }

        // Add cross-floor connector edges (staircase/lift links between floors)
        for (IndoorNode node : allNodes) {
            if (Boolean.TRUE.equals(node.getIsConnector()) && node.getConnectsToNode() != null
                    && nodeById.containsKey(node.getConnectsToNode())) {
                neighbours.computeIfAbsent(node.getId(), k -> new ArrayList<>()).add(node.getConnectsToNode());
                neighbours.computeIfAbsent(node.getConnectsToNode(), k -> new ArrayList<>()).add(node.getId());
            }
        }

        // Snap POIs to nearest graph nodes
        IndoorNode startNode = nearestNode(allNodes, fromPoi.getXPixel(), fromPoi.getYPixel(),
                fromPoi.getFloor().getId());
        IndoorNode endNode = nearestNode(allNodes, toPoi.getXPixel(), toPoi.getYPixel(),
                toPoi.getFloor().getId());

        if (startNode == null || endNode == null) {
            throw new BadRequestException("No indoor navigation graph available for this building");
        }

        // Run Dijkstra
        List<IndoorNode> path = shortestPath(nodeById, neighbours, startNode.getId(), endNode.getId());

        if (path.isEmpty()) {
            throw new BadRequestException("No path found between these two locations");
        }

        // Build per-floor segments
        List<IndoorRouteSegment> segments = buildSegments(path);

        // Build step-by-step instructions
        List<RouteStep> steps = buildSteps(path, fromPoi.getName(), toPoi.getName());

        double totalDistance = totalPixelDistance(path);

        return new IndoorRouteResponse(segments, totalDistance, fromPoi.getName(), toPoi.getName(), steps);
    }

    // ------------------------------------------------------------------
    //  Dijkstra (same algorithm as RouteService, adapted for pixels)
    // ------------------------------------------------------------------

    private List<IndoorNode> shortestPath(Map<String, IndoorNode> nodeById,
                                           Map<String, List<String>> neighbours,
                                           String startId, String endId) {
        Map<String, Double> bestCost = new HashMap<>();
        Map<String, String> cameFrom = new HashMap<>();
        PriorityQueue<String> queue = new PriorityQueue<>(
                Comparator.comparingDouble(id -> bestCost.getOrDefault(id, Double.MAX_VALUE)));

        bestCost.put(startId, 0.0);
        queue.add(startId);
        Set<String> settled = new HashSet<>();

        while (!queue.isEmpty()) {
            String current = queue.poll();
            if (!settled.add(current)) {
                continue;
            }
            if (current.equals(endId)) {
                break;
            }

            IndoorNode from = nodeById.get(current);
            for (String neighbourId : neighbours.getOrDefault(current, List.of())) {
                if (settled.contains(neighbourId)) {
                    continue;
                }
                IndoorNode to = nodeById.get(neighbourId);

                double stepCost;
                // Cross-floor connector edges get a fixed cost (equivalent to climbing one floor)
                if (!from.getFloor().getId().equals(to.getFloor().getId())) {
                    stepCost = 50.0; // fixed transition cost in pixels
                } else {
                    stepCost = pixelDistance(from.getXPixel(), from.getYPixel(),
                                             to.getXPixel(), to.getYPixel());
                }

                double candidate = bestCost.get(current) + stepCost;
                if (candidate < bestCost.getOrDefault(neighbourId, Double.MAX_VALUE)) {
                    bestCost.put(neighbourId, candidate);
                    cameFrom.put(neighbourId, current);
                    queue.add(neighbourId);
                }
            }
        }

        if (!bestCost.containsKey(endId)) {
            return List.of();
        }

        LinkedList<IndoorNode> path = new LinkedList<>();
        String cursor = endId;
        while (cursor != null) {
            path.addFirst(nodeById.get(cursor));
            cursor = cameFrom.get(cursor);
        }
        return path;
    }

    // ------------------------------------------------------------------
    //  Helpers
    // ------------------------------------------------------------------

    /** Find the nearest graph node to a pixel position, preferring nodes on the same floor. */
    private IndoorNode nearestNode(List<IndoorNode> nodes, int x, int y, Long floorId) {
        IndoorNode nearest = null;
        double best = Double.MAX_VALUE;
        for (IndoorNode node : nodes) {
            if (!node.getFloor().getId().equals(floorId)) {
                continue;
            }
            double distance = pixelDistance(x, y, node.getXPixel(), node.getYPixel());
            if (distance < best) {
                best = distance;
                nearest = node;
            }
        }
        return nearest;
    }

    private double pixelDistance(int x1, int y1, int x2, int y2) {
        double dx = x2 - x1;
        double dy = y2 - y1;
        return Math.sqrt(dx * dx + dy * dy);
    }

    private double totalPixelDistance(List<IndoorNode> path) {
        double total = 0;
        for (int i = 1; i < path.size(); i++) {
            IndoorNode prev = path.get(i - 1);
            IndoorNode curr = path.get(i);
            if (prev.getFloor().getId().equals(curr.getFloor().getId())) {
                total += pixelDistance(prev.getXPixel(), prev.getYPixel(),
                                       curr.getXPixel(), curr.getYPixel());
            } else {
                total += 50; // floor transition cost
            }
        }
        return total;
    }

    /** Splits the path into contiguous segments per floor. */
    private List<IndoorRouteSegment> buildSegments(List<IndoorNode> path) {
        List<IndoorRouteSegment> segments = new ArrayList<>();
        if (path.isEmpty()) return segments;

        Long currentFloorId = path.get(0).getFloor().getId();
        List<int[]> currentCoords = new ArrayList<>();

        for (IndoorNode node : path) {
            if (!node.getFloor().getId().equals(currentFloorId)) {
                // Finish current segment
                IndoorNode prevNode = path.get(path.indexOf(node) - 1);
                segments.add(new IndoorRouteSegment(
                        currentFloorId,
                        prevNode.getFloor().getFloorNumber(),
                        prevNode.getFloor().getFloorName(),
                        new ArrayList<>(currentCoords)));

                currentFloorId = node.getFloor().getId();
                currentCoords = new ArrayList<>();
            }
            currentCoords.add(new int[]{node.getXPixel(), node.getYPixel()});
        }

        // Add the last segment
        IndoorNode lastNode = path.get(path.size() - 1);
        segments.add(new IndoorRouteSegment(
                currentFloorId,
                lastNode.getFloor().getFloorNumber(),
                lastNode.getFloor().getFloorName(),
                currentCoords));

        return segments;
    }

    /** Converts the path into readable walking instructions. */
    private List<RouteStep> buildSteps(List<IndoorNode> path, String fromName, String toName) {
        List<RouteStep> steps = new ArrayList<>();

        if (path.size() < 2) {
            steps.add(new RouteStep("You are already at " + toName, 0));
            return steps;
        }

        steps.add(new RouteStep("Start at " + fromName, 0));

        for (int i = 0; i < path.size() - 1; i++) {
            IndoorNode current = path.get(i);
            IndoorNode next = path.get(i + 1);

            if (!current.getFloor().getId().equals(next.getFloor().getId())) {
                // Floor transition
                String connector = current.getLabel() != null ? current.getLabel() : "staircase";
                steps.add(new RouteStep(
                        "Take " + connector + " to " + next.getFloor().getFloorName(),
                        50));
            } else {
                double dist = pixelDistance(current.getXPixel(), current.getYPixel(),
                                             next.getXPixel(), next.getYPixel());
                String direction = pixelDirection(current, next);
                if (next.getLabel() != null && !next.getLabel().isBlank()) {
                    steps.add(new RouteStep("Walk " + direction + " towards " + next.getLabel(), dist));
                } else {
                    steps.add(new RouteStep("Walk " + direction, dist));
                }
            }
        }

        steps.add(new RouteStep("Arrive at " + toName, 0));
        return steps;
    }

    /** Simple cardinal direction from pixel deltas. */
    private String pixelDirection(IndoorNode from, IndoorNode to) {
        int dx = to.getXPixel() - from.getXPixel();
        int dy = to.getYPixel() - from.getYPixel();

        if (Math.abs(dx) > Math.abs(dy) * 2) {
            return dx > 0 ? "right" : "left";
        } else if (Math.abs(dy) > Math.abs(dx) * 2) {
            return dy > 0 ? "down the corridor" : "up the corridor";
        } else {
            String vert = dy > 0 ? "down" : "up";
            String horiz = dx > 0 ? "right" : "left";
            return vert + " and to the " + horiz;
        }
    }
}
