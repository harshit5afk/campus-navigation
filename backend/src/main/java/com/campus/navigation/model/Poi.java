package com.campus.navigation.model;

import jakarta.persistence.*;

/**
 * A Point of Interest on a building floor — classroom, lab, washroom, etc.
 * Coordinates are pixel positions on the floor plan image.
 */
@Entity
@Table(name = "pois")
public class Poi {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "floor_id", nullable = false)
    private Floor floor;

    @Column(nullable = false, length = 120)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(name = "poi_type", nullable = false, length = 30)
    private PoiType poiType;

    /** X position in pixels on the floor plan image. */
    @Column(name = "x_pixel", nullable = false)
    private Integer xPixel;

    /** Y position in pixels on the floor plan image. */
    @Column(name = "y_pixel", nullable = false)
    private Integer yPixel;

    @Column(length = 500)
    private String description;

    public Poi() {
    }

    public Poi(Floor floor, String name, PoiType poiType, Integer xPixel, Integer yPixel, String description) {
        this.floor = floor;
        this.name = name;
        this.poiType = poiType;
        this.xPixel = xPixel;
        this.yPixel = yPixel;
        this.description = description;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Floor getFloor() { return floor; }
    public void setFloor(Floor floor) { this.floor = floor; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public PoiType getPoiType() { return poiType; }
    public void setPoiType(PoiType poiType) { this.poiType = poiType; }

    public Integer getXPixel() { return xPixel; }
    public void setXPixel(Integer xPixel) { this.xPixel = xPixel; }

    public Integer getYPixel() { return yPixel; }
    public void setYPixel(Integer yPixel) { this.yPixel = yPixel; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
}
