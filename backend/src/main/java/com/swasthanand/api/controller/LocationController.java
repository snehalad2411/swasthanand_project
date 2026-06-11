package com.swasthanand.api.controller;

import com.swasthanand.api.service.LocationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/locations")
@RequiredArgsConstructor

public class LocationController {

    private final LocationService locationService;

    @GetMapping("/states")
    public ResponseEntity<List<String>> getStates() {
        return ResponseEntity.ok(locationService.getStates());
    }

    @GetMapping("/districts/{state}")
    public ResponseEntity<List<String>> getDistricts(@PathVariable String state) {
        return ResponseEntity.ok(locationService.getDistricts(state));
    }
}
