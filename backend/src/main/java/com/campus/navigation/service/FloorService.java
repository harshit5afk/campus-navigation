package com.campus.navigation.service;

import com.campus.navigation.dto.FloorDTO;
import com.campus.navigation.exception.ResourceNotFoundException;
import com.campus.navigation.model.Floor;
import com.campus.navigation.repository.FloorRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class FloorService {

    private final FloorRepository floorRepository;

    public FloorService(FloorRepository floorRepository) {
        this.floorRepository = floorRepository;
    }

    @Transactional(readOnly = true)
    public List<FloorDTO> findByFacility(Long facilityId) {
        return floorRepository.findByFacility_IdOrderByFloorNumberAsc(facilityId)
                .stream()
                .map(FloorDTO::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public FloorDTO findById(Long id) {
        return FloorDTO.from(getEntity(id));
    }

    @Transactional(readOnly = true)
    public Floor getEntity(Long id) {
        return floorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("No floor found with id " + id));
    }
}
