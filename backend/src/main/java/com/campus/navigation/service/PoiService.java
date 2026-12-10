package com.campus.navigation.service;

import com.campus.navigation.dto.PoiDTO;
import com.campus.navigation.exception.ResourceNotFoundException;
import com.campus.navigation.model.Poi;
import com.campus.navigation.repository.PoiRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class PoiService {

    private final PoiRepository poiRepository;

    public PoiService(PoiRepository poiRepository) {
        this.poiRepository = poiRepository;
    }

    @Transactional(readOnly = true)
    public List<PoiDTO> findByFloor(Long floorId) {
        return poiRepository.findByFloor_IdOrderByNameAsc(floorId)
                .stream()
                .map(PoiDTO::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public PoiDTO findById(Long id) {
        return PoiDTO.from(getEntity(id));
    }

    @Transactional(readOnly = true)
    public Poi getEntity(Long id) {
        return poiRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("No POI found with id " + id));
    }
}
