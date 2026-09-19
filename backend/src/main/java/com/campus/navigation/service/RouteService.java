package com.campus.navigation.service;

import com.campus.navigation.dto.RouteRequest;
import com.campus.navigation.dto.RouteResponse;
import com.campus.navigation.dto.RouteStep;
import com.campus.navigation.exception.BadRequestException;
import com.campus.navigation.model.Facility;
import com.campus.navigation.model.PathEdge;
import com.campus.navigation.model.PathNode;
import com.campus.navigation.repository.PathEdgeRepository;
import com.campus.navigation.repository.PathNodeRepository;
import com.campus.navigation.util.GeoUtils;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

/**
 * Works out a walking route across the campus.
 *
 * The campus walkways are stored as a graph (path_nodes + path_edges). We snap
 * the start and the destination to their nearest walkway node, run Dijkstra's
 * shortest path between those two nodes, then stitch the real start and end
 * points onto each end of the result.
 */
@Service
public class RouteService {

    private final PathNodeRepository nodeRepository;
    private final PathEdgeRepository edgeRepository;
    private final FacilityService facilityService;

    @Value("${app.navigation.walking-speed-kmph:4.5}")
    private double walkingSpeedKmph;

    public RouteService(PathNodeRepository nodeRepository,
                        PathEdgeRepository edgeRepository,
                        FacilityService facilityService) {
        this.nodeRepository = nodeRepository;
        this.edgeRepository = edgeRepository;
        this.facilityService = facilityService;
    }

    @Transactional(readOnly = true)
    public RouteResponse calculate(RouteRequest request) {
        Facility destination = facilityService.getEntity(request.getToFacilityId());

        double startLat;
        double startLng;
        String startName;

        if (request.hasCoordinateStart()) {
            startLat = request.getFromLat();
            startLng = request.getFromLng();
            startName = "Your location";
        } else if (request.getFromFacilityId() != null) {
            Facility origin = facilityService.getEntity(request.getFromFacilityId());
            if (origin.getId().equals(destination.getId())) {
                throw new BadRequestException("Start and destination are the same place");
            }
            startLat = origin.getLatitude();
            startLng = origin.getLongitude();
            startName = origin.getName();
        } else {
            throw new BadRequestException("Provide either a starting facility or your coordinates");
        }

        List<PathNode> nodes = nodeRepository.findAll();
        List<double[]> coordinates = new ArrayList<>();
        coordinates.add(new double[]{startLat, startLng});

        if (nodes.size() >= 2) {
            PathNode startNode = nearestNode(nodes, startLat, startLng);
            PathNode endNode = nearestNode(nodes, destination.getLatitude(), destination.getLongitude());

            if (startNode != null && endNode != null && !startNode.getId().equals(endNode.getId())) {
                for (PathNode node : shortestPath(nodes, startNode.getId(), endNode.getId())) {
                    coordinates.add(new double[]{node.getLatitude(), node.getLongitude()});
                }
            }
        }
        // If the graph is empty or unreachable we fall back to a direct line,
        // so the feature degrades gracefully instead of failing.

        coordinates.add(new double[]{destination.getLatitude(), destination.getLongitude()});
        coordinates = removeDuplicatePoints(coordinates);

        double distance = totalDistance(coordinates);
        int minutes = estimateMinutes(distance);
        List<RouteStep> steps = buildSteps(coordinates, startName, destination.getName());

        return new RouteResponse(coordinates, distance, minutes, steps, startName, destination.getName());
    }

    // ------------------------------------------------------------------
    //  Dijkstra
    // ------------------------------------------------------------------

    /** Shortest node-by-node path between two graph nodes, inclusive of both ends. */
    private List<PathNode> shortestPath(List<PathNode> nodes, String startId, String endId) {
        Map<String, PathNode> nodeById = new HashMap<>();
        for (PathNode node : nodes) {
            nodeById.put(node.getId(), node);
        }

        // Build an undirected adjacency list weighted by real walking distance.
        Map<String, List<String>> neighbours = new HashMap<>();
        for (PathEdge edge : edgeRepository.findAll()) {
            if (!nodeById.containsKey(edge.getFromNode()) || !nodeById.containsKey(edge.getToNode())) {
                continue;
            }
            neighbours.computeIfAbsent(edge.getFromNode(), k -> new ArrayList<>()).add(edge.getToNode());
            neighbours.computeIfAbsent(edge.getToNode(), k -> new ArrayList<>()).add(edge.getFromNode());
        }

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

            PathNode from = nodeById.get(current);
            for (String neighbourId : neighbours.getOrDefault(current, List.of())) {
                if (settled.contains(neighbourId)) {
                    continue;
                }
                PathNode to = nodeById.get(neighbourId);
                double stepCost = GeoUtils.distanceMetres(
                        from.getLatitude(), from.getLongitude(),
                        to.getLatitude(), to.getLongitude());
                double candidate = bestCost.get(current) + stepCost;

                if (candidate < bestCost.getOrDefault(neighbourId, Double.MAX_VALUE)) {
                    bestCost.put(neighbourId, candidate);
                    cameFrom.put(neighbourId, current);
                    queue.add(neighbourId);
                }
            }
        }

        if (!bestCost.containsKey(endId)) {
            return List.of();   // no walkway connects the two - caller falls back
        }

        LinkedList<PathNode> path = new LinkedList<>();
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

    private PathNode nearestNode(List<PathNode> nodes, double lat, double lng) {
        PathNode nearest = null;
        double best = Double.MAX_VALUE;
        for (PathNode node : nodes) {
            double distance = GeoUtils.distanceMetres(lat, lng, node.getLatitude(), node.getLongitude());
            if (distance < best) {
                best = distance;
                nearest = node;
            }
        }
        return nearest;
    }

    /** Drops points that are closer than a metre to the previous one. */
    private List<double[]> removeDuplicatePoints(List<double[]> points) {
        List<double[]> cleaned = new ArrayList<>();
        for (double[] point : points) {
            if (cleaned.isEmpty()) {
                cleaned.add(point);
                continue;
            }
            double[] previous = cleaned.get(cleaned.size() - 1);
            if (GeoUtils.distanceMetres(previous[0], previous[1], point[0], point[1]) > 1.0) {
                cleaned.add(point);
            }
        }
        return cleaned;
    }

    private double totalDistance(List<double[]> points) {
        double total = 0;
        for (int i = 1; i < points.size(); i++) {
            total += GeoUtils.distanceMetres(points.get(i - 1)[0], points.get(i - 1)[1],
                                             points.get(i)[0], points.get(i)[1]);
        }
        return total;
    }

    private int estimateMinutes(double distanceMetres) {
        double metresPerMinute = (walkingSpeedKmph * 1000) / 60.0;
        return Math.max(1, (int) Math.ceil(distanceMetres / metresPerMinute));
    }

    /** Converts the polyline into readable walking instructions. */
    private List<RouteStep> buildSteps(List<double[]> points, String fromName, String toName) {
        List<RouteStep> steps = new ArrayList<>();

        if (points.size() < 2) {
            steps.add(new RouteStep("You are already at " + toName, 0));
            return steps;
        }

        double firstBearing = GeoUtils.bearingDegrees(points.get(0)[0], points.get(0)[1],
                                                      points.get(1)[0], points.get(1)[1]);
        double firstLeg = GeoUtils.distanceMetres(points.get(0)[0], points.get(0)[1],
                                                  points.get(1)[0], points.get(1)[1]);
        steps.add(new RouteStep("Start at " + fromName + " and head "
                + GeoUtils.compassWord(firstBearing), firstLeg));

        double previousBearing = firstBearing;

        for (int i = 1; i < points.size() - 1; i++) {
            double[] current = points.get(i);
            double[] next = points.get(i + 1);

            double bearing = GeoUtils.bearingDegrees(current[0], current[1], next[0], next[1]);
            double legDistance = GeoUtils.distanceMetres(current[0], current[1], next[0], next[1]);
            String turn = GeoUtils.turnWord(previousBearing, bearing);

            // Walking straight through a junction is not an instruction, so roll the
            // distance into the previous step instead of printing "continue straight"
            // once per node.
            if (turn.equals("Continue straight") && !steps.isEmpty()) {
                RouteStep last = steps.remove(steps.size() - 1);
                steps.add(new RouteStep(last.getInstruction(), last.getDistanceMetres() + legDistance));
            } else {
                steps.add(new RouteStep(turn + " and walk " + GeoUtils.compassWord(bearing), legDistance));
            }

            previousBearing = bearing;
        }

        steps.add(new RouteStep("Arrive at " + toName, 0));
        return steps;
    }
}
