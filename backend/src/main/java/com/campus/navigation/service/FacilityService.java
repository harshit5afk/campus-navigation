package com.campus.navigation.service;

import com.campus.navigation.dto.FacilityDTO;
import com.campus.navigation.dto.FacilityRequest;
import com.campus.navigation.exception.BadRequestException;
import com.campus.navigation.exception.ResourceNotFoundException;
import com.campus.navigation.model.Category;
import com.campus.navigation.model.Facility;
import com.campus.navigation.repository.CategoryRepository;
import com.campus.navigation.repository.FacilityRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class FacilityService {

    private final FacilityRepository facilityRepository;
    private final CategoryRepository categoryRepository;

    public FacilityService(FacilityRepository facilityRepository,
                           CategoryRepository categoryRepository) {
        this.facilityRepository = facilityRepository;
        this.categoryRepository = categoryRepository;
    }

    @Transactional(readOnly = true)
    public List<FacilityDTO> findAll(String category, String query) {
        List<Facility> facilities;

        if (query != null && !query.isBlank()) {
            facilities = facilityRepository.search(query.trim());
        } else if (category != null && !category.isBlank() && !"All".equalsIgnoreCase(category)) {
            facilities = facilityRepository.findByCategory_NameIgnoreCaseOrderByNameAsc(category.trim());
        } else {
            facilities = facilityRepository.findAll();
        }

        return facilities.stream().map(FacilityDTO::from).toList();
    }

    @Transactional(readOnly = true)
    public FacilityDTO findById(Long id) {
        return FacilityDTO.from(getEntity(id));
    }

    @Transactional(readOnly = true)
    public Facility getEntity(Long id) {
        return facilityRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("No facility found with id " + id));
    }

    @Transactional
    public FacilityDTO create(FacilityRequest request) {
        if (facilityRepository.existsByNameIgnoreCase(request.getName().trim())) {
            throw new BadRequestException("A facility named \"" + request.getName().trim() + "\" already exists");
        }
        Facility facility = new Facility();
        apply(request, facility);
        return FacilityDTO.from(facilityRepository.save(facility));
    }

    @Transactional
    public FacilityDTO update(Long id, FacilityRequest request) {
        Facility facility = getEntity(id);
        apply(request, facility);
        return FacilityDTO.from(facilityRepository.save(facility));
    }

    @Transactional
    public void delete(Long id) {
        Facility facility = getEntity(id);
        facilityRepository.delete(facility);
    }

    /** Copies a validated request onto an entity, resolving the category by name. */
    private void apply(FacilityRequest request, Facility facility) {
        Category category = categoryRepository.findByNameIgnoreCase(request.getCategory().trim())
                .orElseThrow(() -> new BadRequestException(
                        "Unknown category \"" + request.getCategory() + "\""));

        facility.setName(request.getName().trim());
        facility.setDescription(trimOrNull(request.getDescription()));
        facility.setCategory(category);
        facility.setLatitude(request.getLatitude());
        facility.setLongitude(request.getLongitude());
        facility.setBuilding(trimOrNull(request.getBuilding()));
        facility.setContact(trimOrNull(request.getContact()));
        facility.setOpeningHours(trimOrNull(request.getOpeningHours()));
        facility.setServices(trimOrNull(request.getServices()));
    }

    private String trimOrNull(String value) {
        return (value == null || value.isBlank()) ? null : value.trim();
    }
}
