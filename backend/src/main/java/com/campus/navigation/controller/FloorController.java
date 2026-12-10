package com.campus.navigation.controller;

import com.campus.navigation.dto.FloorDTO;
import com.campus.navigation.dto.PoiDTO;
import com.campus.navigation.service.FloorService;
import com.campus.navigation.service.PoiService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class FloorController {

    private final FloorService floorService;
    private final PoiService poiService;

    public FloorController(FloorService floorService, PoiService poiService) {
        this.floorService = floorService;
        this.poiService = poiService;
    }

    /** GET /api/facilities/{id}/floors — list floors of a building */
    @GetMapping("/facilities/{facilityId}/floors")
    public ResponseEntity<List<FloorDTO>> listFloors(@PathVariable Long facilityId) {
        return ResponseEntity.ok(floorService.findByFacility(facilityId));
    }

    /** GET /api/floors/{id} — get a single floor */
    @GetMapping("/floors/{id}")
    public ResponseEntity<FloorDTO> getFloor(@PathVariable Long id) {
        return ResponseEntity.ok(floorService.findById(id));
    }

    /** GET /api/floors/{id}/pois — get all POIs on a floor */
    @GetMapping("/floors/{floorId}/pois")
    public ResponseEntity<List<PoiDTO>> listPois(@PathVariable Long floorId) {
        return ResponseEntity.ok(poiService.findByFloor(floorId));
    }
}
