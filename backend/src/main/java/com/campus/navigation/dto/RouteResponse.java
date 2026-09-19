package com.campus.navigation.dto;

import java.util.List;

public class RouteResponse {

    /** Ordered [lat, lng] pairs to draw as a polyline. */
    private List<double[]> coordinates;
    private double distanceMetres;
    private int walkingTimeMinutes;
    private List<RouteStep> steps;
    private String fromName;
    private String toName;

    public RouteResponse(List<double[]> coordinates, double distanceMetres,
                         int walkingTimeMinutes, List<RouteStep> steps,
                         String fromName, String toName) {
        this.coordinates = coordinates;
        this.distanceMetres = Math.round(distanceMetres);
        this.walkingTimeMinutes = walkingTimeMinutes;
        this.steps = steps;
        this.fromName = fromName;
        this.toName = toName;
    }

    public List<double[]> getCoordinates() { return coordinates; }
    public double getDistanceMetres() { return distanceMetres; }
    public int getWalkingTimeMinutes() { return walkingTimeMinutes; }
    public List<RouteStep> getSteps() { return steps; }
    public String getFromName() { return fromName; }
    public String getToName() { return toName; }
}
