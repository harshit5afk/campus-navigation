package com.campus.navigation.dto;

import jakarta.validation.constraints.NotNull;

/**
 * Request body for indoor route calculation.
 * Specifies two POIs (start and destination) for indoor pathfinding.
 */
public class IndoorRouteRequest {

    @NotNull(message = "Starting POI is required")
    private Long fromPoiId;

    @NotNull(message = "Destination POI is required")
    private Long toPoiId;

    public Long getFromPoiId() { return fromPoiId; }
    public void setFromPoiId(Long fromPoiId) { this.fromPoiId = fromPoiId; }

    public Long getToPoiId() { return toPoiId; }
    public void setToPoiId(Long toPoiId) { this.toPoiId = toPoiId; }
}
