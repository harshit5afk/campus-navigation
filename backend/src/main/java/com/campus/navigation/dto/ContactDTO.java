package com.campus.navigation.dto;

import com.campus.navigation.model.Contact;

public class ContactDTO {

    private Long id;
    private String name;
    private String phone;
    private String relationship;

    public ContactDTO() {}

    public ContactDTO(Contact contact) {
        this.id = contact.getId();
        this.name = contact.getName();
        this.phone = contact.getPhone();
        this.relationship = contact.getRelationship();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getRelationship() { return relationship; }
    public void setRelationship(String relationship) { this.relationship = relationship; }
}
