package com.campus.navigation.service;

import com.campus.navigation.dto.ContactDTO;
import com.campus.navigation.dto.CreateContactRequest;
import com.campus.navigation.exception.ResourceNotFoundException;
import com.campus.navigation.model.Contact;
import com.campus.navigation.model.User;
import com.campus.navigation.repository.ContactRepository;
import com.campus.navigation.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ContactService {

    private final ContactRepository contactRepository;
    private final UserRepository userRepository;

    public ContactService(ContactRepository contactRepository, UserRepository userRepository) {
        this.contactRepository = contactRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<ContactDTO> getContactsForUser(Long userId) {
        return contactRepository.findByUser_IdOrderByNameAsc(userId)
                .stream()
                .map(ContactDTO::new)
                .toList();
    }

    @Transactional
    public ContactDTO createContact(Long userId, CreateContactRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id " + userId));

        Contact contact = new Contact(
                user,
                request.getName().trim(),
                request.getPhone().trim(),
                request.getRelationship() != null ? request.getRelationship().trim() : null
        );

        Contact saved = contactRepository.save(contact);
        return new ContactDTO(saved);
    }

    @Transactional
    public ContactDTO updateContact(Long userId, Long contactId, CreateContactRequest request) {
        Contact contact = contactRepository.findById(contactId)
                .orElseThrow(() -> new ResourceNotFoundException("Contact not found with id " + contactId));

        if (!contact.getUser().getId().equals(userId)) {
            throw new ResourceNotFoundException("Contact not found with id " + contactId);
        }

        contact.setName(request.getName().trim());
        contact.setPhone(request.getPhone().trim());
        contact.setRelationship(request.getRelationship() != null ? request.getRelationship().trim() : null);

        Contact updated = contactRepository.save(contact);
        return new ContactDTO(updated);
    }

    @Transactional
    public void deleteContact(Long userId, Long contactId) {
        Contact contact = contactRepository.findById(contactId)
                .orElseThrow(() -> new ResourceNotFoundException("Contact not found with id " + contactId));

        if (!contact.getUser().getId().equals(userId)) {
            throw new ResourceNotFoundException("Contact not found with id " + contactId);
        }

        contactRepository.delete(contact);
    }
}
