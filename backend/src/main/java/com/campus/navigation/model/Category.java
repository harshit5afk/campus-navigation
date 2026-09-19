package com.campus.navigation.model;

import jakarta.persistence.*;

@Entity
@Table(name = "categories")
public class Category {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 60)
    private String name;

    /** Hex colour used by the frontend to tint markers of this category. */
    @Column(length = 16)
    private String colour;

    /** Short emoji shown inside the marker pin. */
    @Column(length = 16)
    private String icon;

    public Category() {
    }

    public Category(String name, String colour, String icon) {
        this.name = name;
        this.colour = colour;
        this.icon = icon;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getColour() { return colour; }
    public void setColour(String colour) { this.colour = colour; }

    public String getIcon() { return icon; }
    public void setIcon(String icon) { this.icon = icon; }
}
