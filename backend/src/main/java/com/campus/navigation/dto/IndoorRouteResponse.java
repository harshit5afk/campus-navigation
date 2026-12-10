package com.campus.navigation.dto;

import java.util.List;

/**
 * Response for an indoor route calculation.
 * Contains per-floor segments so the frontend can draw the route on each floor plan.
 */
public class IndoorRouteResponse {

    private List<IndoorRouteSegment> segments;
    private double totalDistancePixels;
    private String fromName;
    private String toName;
    private List<RouteStep> steps;

    public IndoorRouteResponse(List<IndoorRouteSegment> segments, double totalDistancePixels,
                                String fromName, String toName, List<RouteStep> steps) {
        this.segments = segments;
        this.totalDistancePixels = Math.round(totalDistancePixels);
        this.fromName = fromName;
        this.toName = toName;
        this.steps = steps;
    }

    public List<IndoorRouteSegment> getSegments() { return segments; }
    public double getTotalDistancePixels() { return totalDistancePixels; }
    public String getFromName() { return fromName; }
    public String getToName() { return toName; }
    public List<RouteStep> getSteps() { return steps; }

    /** One contiguous stretch of the route on a single floor. */
    public static class IndoorRouteSegment {
        private Long floorId;
        private Integer floorNumber;
        private String floorName;
        private List<int[]> coordinates; // [x, y] pixel pairs

        public IndoorRouteSegment(Long floorId, Integer floorNumber, String floorName,
                                   List<int[]> coordinates) {
            this.floorId = floorId;
            this.floorNumber = floorNumber;
            this.floorName = floorName;
            this.coordinates = coordinates;
        }

        public Long getFloorId() { return floorId; }
        public Integer getFloorNumber() { return floorNumber; }
        public String getFloorName() { return floorName; }
        public List<int[]> getCoordinates() { return coordinates; }
    }
}
