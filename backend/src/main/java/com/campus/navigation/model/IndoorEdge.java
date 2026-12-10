package com.campus.navigation.model;

import jakarta.persistence.*;

/** A walkable segment between two IndoorNodes. Treated as bidirectional. */
@Entity
@Table(name = "indoor_edges")
public class IndoorEdge {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "from_node", nullable = false, length = 40)
    private String fromNode;

    @Column(name = "to_node", nullable = false, length = 40)
    private String toNode;

    @Column(name = "path_name", length = 120)
    private String pathName;

    public IndoorEdge() {
    }

    public IndoorEdge(String fromNode, String toNode, String pathName) {
        this.fromNode = fromNode;
        this.toNode = toNode;
        this.pathName = pathName;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getFromNode() { return fromNode; }
    public void setFromNode(String fromNode) { this.fromNode = fromNode; }

    public String getToNode() { return toNode; }
    public void setToNode(String toNode) { this.toNode = toNode; }

    public String getPathName() { return pathName; }
    public void setPathName(String pathName) { this.pathName = pathName; }
}
