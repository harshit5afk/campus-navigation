package com.campus.navigation.model;

import jakarta.persistence.*;

/**
 * A junction or corner on a campus walkway.
 * PathNode + PathEdge together form the graph the router walks over.
 */
@Entity
@Table(name = "path_nodes")
public class PathNode {

    @Id
    @Column(length = 40)
    private String id;

    @Column(nullable = false)
    private Double latitude;

    @Column(nullable = false)
    private Double longitude;

    @Column(length = 120)
    private String label;

    public PathNode() {
    }

    public PathNode(String id, Double latitude, Double longitude, String label) {
        this.id = id;
        this.latitude = latitude;
        this.longitude = longitude;
        this.label = label;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }

    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }

    public String getLabel() { return label; }
    public void setLabel(String label) { this.label = label; }
}
