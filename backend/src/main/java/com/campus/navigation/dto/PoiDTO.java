package com.campus.navigation.dto;

import com.campus.navigation.model.Poi;

/** What the frontend receives for a point of interest on a floor. */
public class PoiDTO {

    private Long id;
    private Long floorId;
    private String name;
    private String poiType;
    private Integer xPixel;
    private Integer yPixel;
    private String description;

    public static PoiDTO from(Poi poi) {
        PoiDTO dto = new PoiDTO();
        dto.id = poi.getId();
        dto.floorId = poi.getFloor().getId();
        dto.name = poi.getName();
        dto.poiType = poi.getPoiType().name();
        dto.xPixel = poi.getXPixel();
        dto.yPixel = poi.getYPixel();
        dto.description = poi.getDescription();
        return dto;
    }

    public Long getId() { return id; }
    public Long getFloorId() { return floorId; }
    public String getName() { return name; }
    public String getPoiType() { return poiType; }
    public Integer getXPixel() { return xPixel; }
    public Integer getYPixel() { return yPixel; }
    public String getDescription() { return description; }
}
