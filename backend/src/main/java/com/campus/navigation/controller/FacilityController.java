package com.campus.navigation.controller;

import com.campus.navigation.dto.FacilityDTO;
import com.campus.navigation.dto.FacilityRequest;
import com.campus.navigation.service.FacilityService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/facilities")
public class FacilityController {

    private final FacilityService facilityService;

    public FacilityController(FacilityService facilityService) {
        this.facilityService = facilityService;
    }

    /** GET /api/facilities?category=Academic&q=library */
    @GetMapping
    public ResponseEntity<List<FacilityDTO>> list(
            @RequestParam(required = false) String category,
            @RequestParam(required = false, name = "q") String query) {
        return ResponseEntity.ok(facilityService.findAll(category, query));
    }

    @GetMapping("/{id}")
    public ResponseEntity<FacilityDTO> getOne(@PathVariable Long id) {
        return ResponseEntity.ok(facilityService.findById(id));
    }

    @PostMapping
    public ResponseEntity<FacilityDTO> create(@Valid @RequestBody FacilityRequest request) {
        FacilityDTO created = facilityService.create(request);
        return ResponseEntity.created(URI.create("/api/facilities/" + created.getId())).body(created);
    }

    @PutMapping("/{id}")
    public ResponseEntity<FacilityDTO> update(@PathVariable Long id,
                                              @Valid @RequestBody FacilityRequest request) {
        return ResponseEntity.ok(facilityService.update(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        facilityService.delete(id);
        return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
    }
}
