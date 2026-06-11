package com.swasthanand.api.controller;

import com.swasthanand.api.dto.GoalSuggestionRequest;
import com.swasthanand.api.dto.RecommendationRequest;
import com.swasthanand.api.service.RecommendationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/recommend")
@RequiredArgsConstructor
public class RecommendationController {

    private final RecommendationService recommendationService;

    @PostMapping
    public ResponseEntity<?> getRecommendations(@RequestBody RecommendationRequest request) {
        try {
            return ResponseEntity.ok(recommendationService.getRecommendations(request));
        } catch (Exception e) {
            System.err.println("Error processing recommendation: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.internalServerError().body("An error occurred while calculating recommendations. Please try again later.");
        }
    }

    @PostMapping("/smart-goal")
    public ResponseEntity<?> getGoalRecommendations(@RequestBody GoalSuggestionRequest request) {
        try {
            return ResponseEntity.ok(recommendationService.getSmartGoalRecommendations(request));
        } catch (Exception e) {
            System.err.println("Error processing goal recommendation: " + e.getMessage());
            return ResponseEntity.internalServerError().body("An error occurred while analyzing your goal.");
        }
    }
}
