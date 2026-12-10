package com.campus.navigation.model;

import jakarta.persistence.*;

/**
 * A junction or waypoint in the indoor walkway graph.
 * Same concept as PathNode but uses pixel coordinates on a floor plan image.
 * Connector nodes (staircases, lifts) link floors together for multi-floor routing.
 */
@Entity
@Table(name = "indoor_nodes")
public class IndoorNode {

    @Id
    @Column(length = 40)
    private String id;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "floor_id", nullable = false)
    private Floor floor;

    @Column(name = "x_pixel", nullable = false)
    private Integer xPixel;

    @Column(name = "y_pixel", nullable = false)
    private Integer yPixel;

    @Column(length = 120)
    private String label;

    /** True for staircase/lift nodes that connect to another floor. */
    @Column(name = "is_connector", nullable = false)
    private Boolean isConnector = false;

    /** ID of the corresponding node on another floor (only set when isConnector is true). */
    @Column(name = "connects_to_node", length = 40)
    private String connectsToNode;

    public IndoorNode() {
    }

    public IndoorNode(String id, Floor floor, Integer xPixel, Integer yPixel,
                      String label, Boolean isConnector, String connectsToNode) {
        this.id = id;
        this.floor = floor;
        this.xPixel = xPixel;
        this.yPixel = yPixel;
        this.label = label;
        this.isConnector = isConnector != null ? isConnector : false;
        this.connectsToNode = connectsToNode;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public Floor getFloor() { return floor; }
    public void setFloor(Floor floor) { this.floor = floor; }

    public Integer getXPixel() { return xPixel; }
    public void setXPixel(Integer xPixel) { this.xPixel = xPixel; }

    public Integer getYPixel() { return yPixel; }
    public void setYPixel(Integer yPixel) { this.yPixel = yPixel; }

    public String getLabel() { return label; }
    public void setLabel(String label) { this.label = label; }

    public Boolean getIsConnector() { return isConnector; }
    public void setIsConnector(Boolean isConnector) { this.isConnector = isConnector; }

    public String getConnectsToNode() { return connectsToNode; }
    public void setConnectsToNode(String connectsToNode) { this.connectsToNode = connectsToNode; }
}
