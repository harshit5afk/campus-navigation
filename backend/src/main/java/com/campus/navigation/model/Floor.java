package com.campus.navigation.model;

import jakarta.persistence.*;

/**
 * A single floor of a campus building (Facility).
 * Each floor has a floor-plan image and contains POIs and indoor graph nodes.
 */
@Entity
@Table(name = "floors", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"facility_id", "floor_number"})
})
public class Floor {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "facility_id", nullable = false)
    private Facility facility;

    @Column(name = "floor_number", nullable = false)
    private Integer floorNumber;

    @Column(name = "floor_name", length = 60)
    private String floorName;

    /** Relative URL to the floor plan image, e.g. "/floor-plans/block-a-ground.png". */
    @Column(name = "image_url", length = 255)
    private String imageUrl;

    @Column(name = "image_width")
    private Integer imageWidth;

    @Column(name = "image_height")
    private Integer imageHeight;

    public Floor() {
    }

    public Floor(Facility facility, Integer floorNumber, String floorName,
                 String imageUrl, Integer imageWidth, Integer imageHeight) {
        this.facility = facility;
        this.floorNumber = floorNumber;
        this.floorName = floorName;
        this.imageUrl = imageUrl;
        this.imageWidth = imageWidth;
        this.imageHeight = imageHeight;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Facility getFacility() { return facility; }
    public void setFacility(Facility facility) { this.facility = facility; }

    public Integer getFloorNumber() { return floorNumber; }
    public void setFloorNumber(Integer floorNumber) { this.floorNumber = floorNumber; }

    public String getFloorName() { return floorName; }
    public void setFloorName(String floorName) { this.floorName = floorName; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public Integer getImageWidth() { return imageWidth; }
    public void setImageWidth(Integer imageWidth) { this.imageWidth = imageWidth; }

    public Integer getImageHeight() { return imageHeight; }
    public void setImageHeight(Integer imageHeight) { this.imageHeight = imageHeight; }
}
