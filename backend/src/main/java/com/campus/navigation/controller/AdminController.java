package com.campus.navigation.controller;

import com.campus.navigation.exception.UnauthorizedException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/** Lets the admin page check a key before showing the dashboard. */
@RestController
@RequestMapping("/api/admin")
public class AdminController {

    @Value("${app.admin.key}")
    private String adminKey;

    @PostMapping("/login")
    public ResponseEntity<Map<String, String>> login(@RequestBody Map<String, String> body) {
        String key = body.get("key");
        if (key == null || !key.equals(adminKey)) {
            throw new UnauthorizedException("That admin key is not correct");
        }
        return ResponseEntity.ok(Map.of("status", "ok"));
    }
}
