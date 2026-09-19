package com.campus.navigation.dto;

/** One line of the turn-by-turn list. */
public class RouteStep {

    private final String instruction;
    private final double distanceMetres;

    public RouteStep(String instruction, double distanceMetres) {
        this.instruction = instruction;
        this.distanceMetres = Math.round(distanceMetres);
    }

    public String getInstruction() { return instruction; }
    public double getDistanceMetres() { return distanceMetres; }
}
