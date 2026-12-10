package com.campus.navigation.controller;

import com.campus.navigation.dto.IndoorRouteRequest;
import com.campus.navigation.dto.IndoorRouteResponse;
import com.campus.navigation.service.IndoorRouteService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/indoor-route")
public class IndoorRouteController {

    private final IndoorRouteService indoorRouteService;

    public IndoorRouteController(IndoorRouteService indoorRouteService) {
        this.indoorRouteService = indoorRouteService;
    }

    @PostMapping
    public ResponseEntity<IndoorRouteResponse> calculate(@Valid @RequestBody IndoorRouteRequest request) {
        return ResponseEntity.ok(indoorRouteService.calculate(request));
    }
}
