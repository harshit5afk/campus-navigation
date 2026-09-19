package com.campus.navigation.dto;

import jakarta.validation.constraints.*;

/** Payload accepted when an admin creates or updates a facility. */
public class FacilityRequest {

    @NotBlank(message = "Facility name is required")
    @Size(max = 120, message = "Facility name must be 120 characters or fewer")
    private String name;

    @Size(max = 1000, message = "Description must be 1000 characters or fewer")
    private String description;

    @NotBlank(message = "Category is required")
    private String category;

    @NotNull(message = "Latitude is required")
    @DecimalMin(value = "-90.0",  message = "Latitude must be between -90 and 90")
    @DecimalMax(value = "90.0",   message = "Latitude must be between -90 and 90")
    private Double latitude;

    @NotNull(message = "Longitude is required")
    @DecimalMin(value = "-180.0", message = "Longitude must be between -180 and 180")
    @DecimalMax(value = "180.0",  message = "Longitude must be between -180 and 180")
    private Double longitude;

    @Size(max = 120) private String building;
    @Size(max = 120) private String contact;
    @Size(max = 120) private String openingHours;
    @Size(max = 500) private String services;

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }

    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }

    public String getBuilding() { return building; }
    public void setBuilding(String building) { this.building = building; }

    public String getContact() { return contact; }
    public void setContact(String contact) { this.contact = contact; }

    public String getOpeningHours() { return openingHours; }
    public void setOpeningHours(String openingHours) { this.openingHours = openingHours; }

    public String getServices() { return services; }
    public void setServices(String services) { this.services = services; }
}
