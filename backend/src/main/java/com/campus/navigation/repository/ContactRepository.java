package com.campus.navigation.repository;

import com.campus.navigation.model.Contact;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ContactRepository extends JpaRepository<Contact, Long> {

    List<Contact> findByUser_IdOrderByNameAsc(Long userId);
}
