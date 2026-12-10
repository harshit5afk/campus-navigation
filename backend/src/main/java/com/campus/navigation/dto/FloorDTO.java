package com.campus.navigation.dto;

import com.campus.navigation.model.Floor;

/** What the frontend receives for a floor. */
public class FloorDTO {

    private Long id;
    private Long facilityId;
    private String facilityName;
    private Integer floorNumber;
    private String floorName;
    private String imageUrl;
    private Integer imageWidth;
    private Integer imageHeight;

    public static FloorDTO from(Floor floor) {
        FloorDTO dto = new FloorDTO();
        dto.id = floor.getId();
        dto.facilityId = floor.getFacility().getId();
        dto.facilityName = floor.getFacility().getName();
        dto.floorNumber = floor.getFloorNumber();
        dto.floorName = floor.getFloorName();
        dto.imageUrl = floor.getImageUrl();
        dto.imageWidth = floor.getImageWidth();
        dto.imageHeight = floor.getImageHeight();
        return dto;
    }

    public Long getId() { return id; }
    public Long getFacilityId() { return facilityId; }
    public String getFacilityName() { return facilityName; }
    public Integer getFloorNumber() { return floorNumber; }
    public String getFloorName() { return floorName; }
    public String getImageUrl() { return imageUrl; }
    public Integer getImageWidth() { return imageWidth; }
    public Integer getImageHeight() { return imageHeight; }
}
