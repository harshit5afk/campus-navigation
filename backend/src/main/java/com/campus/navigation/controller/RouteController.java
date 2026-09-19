package com.campus.navigation.controller;

import com.campus.navigation.dto.RouteRequest;
import com.campus.navigation.dto.RouteResponse;
import com.campus.navigation.service.RouteService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/route")
public class RouteController {

    private final RouteService routeService;

    public RouteController(RouteService routeService) {
        this.routeService = routeService;
    }

    @PostMapping
    public ResponseEntity<RouteResponse> calculate(@Valid @RequestBody RouteRequest request) {
        return ResponseEntity.ok(routeService.calculate(request));
    }
}
