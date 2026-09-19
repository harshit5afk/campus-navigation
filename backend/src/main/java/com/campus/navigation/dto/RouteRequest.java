package com.campus.navigation.dto;

import jakarta.validation.constraints.NotNull;

/**
 * Either fromFacilityId, or a raw fromLat/fromLng pair (used when the route
 * starts at the user's live GPS position), plus a destination facility.
 */
public class RouteRequest {

    private Long fromFacilityId;
    private Double fromLat;
    private Double fromLng;

    @NotNull(message = "Destination facility is required")
    private Long toFacilityId;

    public boolean hasCoordinateStart() {
        return fromLat != null && fromLng != null;
    }

    public Long getFromFacilityId() { return fromFacilityId; }
    public void setFromFacilityId(Long fromFacilityId) { this.fromFacilityId = fromFacilityId; }

    public Double getFromLat() { return fromLat; }
    public void setFromLat(Double fromLat) { this.fromLat = fromLat; }

    public Double getFromLng() { return fromLng; }
    public void setFromLng(Double fromLng) { this.fromLng = fromLng; }

    public Long getToFacilityId() { return toFacilityId; }
    public void setToFacilityId(Long toFacilityId) { this.toFacilityId = toFacilityId; }
}
