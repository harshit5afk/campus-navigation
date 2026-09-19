package com.campus.navigation.dto;

import com.campus.navigation.model.Facility;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;

/** What the frontend receives for a facility. Flattens the category to a name + colour. */
public class FacilityDTO {

    private Long id;
    private String name;
    private String description;
    private String category;
    private String categoryColour;
    private String categoryIcon;
    private Double latitude;
    private Double longitude;
    private String building;
    private String contact;
    private String openingHours;
    private List<String> services;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static FacilityDTO from(Facility facility) {
        FacilityDTO dto = new FacilityDTO();
        dto.id = facility.getId();
        dto.name = facility.getName();
        dto.description = facility.getDescription();
        dto.category = facility.getCategory().getName();
        dto.categoryColour = facility.getCategory().getColour();
        dto.categoryIcon = facility.getCategory().getIcon();
        dto.latitude = facility.getLatitude();
        dto.longitude = facility.getLongitude();
        dto.building = facility.getBuilding();
        dto.contact = facility.getContact();
        dto.openingHours = facility.getOpeningHours();
        dto.services = (facility.getServices() == null || facility.getServices().isBlank())
                ? List.of()
                : Arrays.stream(facility.getServices().split(","))
                        .map(String::trim)
                        .filter(s -> !s.isEmpty())
                        .toList();
        dto.createdAt = facility.getCreatedAt();
        dto.updatedAt = facility.getUpdatedAt();
        return dto;
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public String getDescription() { return description; }
    public String getCategory() { return category; }
    public String getCategoryColour() { return categoryColour; }
    public String getCategoryIcon() { return categoryIcon; }
    public Double getLatitude() { return latitude; }
    public Double getLongitude() { return longitude; }
    public String getBuilding() { return building; }
    public String getContact() { return contact; }
    public String getOpeningHours() { return openingHours; }
    public List<String> getServices() { return services; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
}
