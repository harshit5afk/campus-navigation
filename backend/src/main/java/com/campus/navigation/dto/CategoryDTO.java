package com.campus.navigation.dto;

import com.campus.navigation.model.Category;

public class CategoryDTO {

    private Long id;
    private String name;
    private String colour;
    private String icon;

    public static CategoryDTO from(Category category) {
        CategoryDTO dto = new CategoryDTO();
        dto.id = category.getId();
        dto.name = category.getName();
        dto.colour = category.getColour();
        dto.icon = category.getIcon();
        return dto;
    }

    public Long getId() { return id; }
    public String getName() { return name; }
    public String getColour() { return colour; }
    public String getIcon() { return icon; }
}
