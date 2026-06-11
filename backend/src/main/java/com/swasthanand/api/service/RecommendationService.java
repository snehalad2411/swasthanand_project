package com.swasthanand.api.service;

import com.swasthanand.api.dto.GoalSuggestionRequest;
import com.swasthanand.api.dto.RecommendationRequest;
import com.swasthanand.api.dto.RecommendationResponse;
import com.swasthanand.api.model.Product;
import com.swasthanand.api.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RecommendationService {

    private final ProductRepository productRepository;

    public RecommendationResponse getRecommendations(RecommendationRequest request) {
        // 1. Calculate BMI
        double bmi;
        if (request.getHeight() != null && request.getHeight() > 0) {
            // Standard BMI = kg / m^2
            double heightInMeters = request.getHeight() / 100.0;
            bmi = request.getWeight() / (heightInMeters * heightInMeters);
        } else {
            // Fallback to weight/age as requested if height is missing (non-standard but follows prompt)
            bmi = request.getWeight() / (double) request.getAge();
        }

        String bmiStatus = getBmiStatus(bmi, request.getHeight() != null);

        // 2. Fetch all products and filter
        List<Product> allProducts = productRepository.findAll();
        
        List<RecommendationResponse.RecommendedProduct> recommendations = allProducts.stream()
            .filter(product -> matchesGoalOrDiseases(product, request))
            .map(product -> buildRecommendedProduct(product, request))
            .collect(Collectors.toList());

        // 3. Prioritization for weight-loss if BMI is high
        if ("weight-loss".equalsIgnoreCase(request.getGoal()) && bmi > 25) {
            // Sort to put Turmeric Finger and Ghee at the top if they match
            recommendations.sort((a, b) -> {
                if (a.getName().toLowerCase().contains("turmeric") || a.getName().toLowerCase().contains("ghee")) return -1;
                return 1;
            });
        }

        return RecommendationResponse.builder()
            .profileSummary(RecommendationResponse.HealthProfile.builder()
                .bmi(Math.round(bmi * 10) / 10.0)
                .bmiStatus(bmiStatus)
                .ayurvedicInsight(getAyurvedicInsight(request, bmi))
                .build())
            .recommendations(recommendations)
            .build();
    }

    public List<RecommendationResponse.RecommendedProduct> getSmartGoalRecommendations(GoalSuggestionRequest request) {
        String goal = request.getGoal();
        if (goal == null || goal.trim().isEmpty()) {
            return List.of();
        }

        String[] tokens = goal.toLowerCase().split("\\s+");
        List<Product> allProducts = productRepository.findAll();

        return allProducts.stream()
            .filter(product -> !isAllergic(product, request.getAllergies()))
            .map(product -> {
                int score = calculateScore(product, tokens);
                return new Object() {
                    Product p = product;
                    int s = score;
                };
            })
            .filter(obj -> obj.s > 0)
            .sorted((a, b) -> Integer.compare(b.s, a.s))
            .limit(3)
            .map(obj -> buildRecommendedProductForGoal(obj.p, request))
            .collect(Collectors.toList());
    }

    private boolean isAllergic(Product product, List<String> allergies) {
        if (allergies == null || allergies.isEmpty()) return false;
        for (String allergy : allergies) {
            String allergen = allergy.toLowerCase();
            if (product.getName().toLowerCase().contains(allergen) || 
                product.getCategory().toLowerCase().contains(allergen) ||
                (product.getTags() != null && product.getTags().stream().anyMatch(t -> t.toLowerCase().contains(allergen)))) {
                return true;
            }
        }
        return false;
    }

    // Natural language keyword → product tag mapping
    private static final java.util.Map<String, String> KEYWORD_TO_TAG = new java.util.HashMap<>();
    static {
        // Weight / fat
        KEYWORD_TO_TAG.put("weight", "weight-loss");
        KEYWORD_TO_TAG.put("lose", "weight-loss");
        KEYWORD_TO_TAG.put("fat", "weight-loss");
        KEYWORD_TO_TAG.put("slim", "weight-loss");
        KEYWORD_TO_TAG.put("obesity", "weight-loss");
        KEYWORD_TO_TAG.put("overweight", "weight-loss");
        // Immunity
        KEYWORD_TO_TAG.put("immun", "immunity");
        KEYWORD_TO_TAG.put("boost", "immunity");
        KEYWORD_TO_TAG.put("protect", "immunity");
        KEYWORD_TO_TAG.put("strong", "immunity");
        KEYWORD_TO_TAG.put("defense", "immunity");
        // Digestion
        KEYWORD_TO_TAG.put("digest", "digestion");
        KEYWORD_TO_TAG.put("gut", "digestion");
        KEYWORD_TO_TAG.put("stomach", "digestion");
        KEYWORD_TO_TAG.put("acid", "digestion");
        KEYWORD_TO_TAG.put("bloat", "digestion");
        // Energy / vitality
        KEYWORD_TO_TAG.put("energy", "energy");
        KEYWORD_TO_TAG.put("tired", "energy");
        KEYWORD_TO_TAG.put("fatigue", "energy");
        KEYWORD_TO_TAG.put("stamina", "energy");
        KEYWORD_TO_TAG.put("vital", "energy");
        KEYWORD_TO_TAG.put("activ", "energy");
        // Skin
        KEYWORD_TO_TAG.put("skin", "skin");
        KEYWORD_TO_TAG.put("glow", "skin");
        KEYWORD_TO_TAG.put("acne", "skin");
        KEYWORD_TO_TAG.put("radianc", "skin");
        KEYWORD_TO_TAG.put("complex", "skin");
        // Joint / bone
        KEYWORD_TO_TAG.put("joint", "joint-pain");
        KEYWORD_TO_TAG.put("bone", "joint-pain");
        KEYWORD_TO_TAG.put("arthr", "joint-pain");
        KEYWORD_TO_TAG.put("pain", "joint-pain");
        KEYWORD_TO_TAG.put("knee", "joint-pain");
        // Inflammation
        KEYWORD_TO_TAG.put("inflam", "inflammation");
        KEYWORD_TO_TAG.put("swel", "inflammation");
    }

    private int calculateScore(Product product, String[] tokens) {
        int score = 0;
        String name = product.getName().toLowerCase();
        String desc = (product.getDescription() != null ? product.getDescription().toLowerCase() : "");
        String benefits = (product.getBenefitsDescription() != null ? product.getBenefitsDescription().toLowerCase() : "");
        List<String> tags = product.getTags() != null ? product.getTags() : List.of();

        for (String token : tokens) {
            if (token.length() < 3) continue; // Skip very short tokens

            // Direct text matching
            if (name.contains(token)) score += 10;
            if (benefits.contains(token)) score += 5;
            if (desc.contains(token)) score += 2;

            // Direct tag matching
            for (String tag : tags) {
                if (tag.toLowerCase().contains(token)) {
                    score += 8;
                }
            }

            // Natural language → tag mapping (partial prefix match)
            for (java.util.Map.Entry<String, String> entry : KEYWORD_TO_TAG.entrySet()) {
                if (token.startsWith(entry.getKey()) || entry.getKey().startsWith(token)) {
                    String mappedTag = entry.getValue();
                    for (String tag : tags) {
                        if (tag.equalsIgnoreCase(mappedTag)) {
                            score += 12; // Boost: natural language matched a product tag
                            break;
                        }
                    }
                    break;
                }
            }
        }
        return score;
    }

    private RecommendationResponse.RecommendedProduct buildRecommendedProductForGoal(Product product, GoalSuggestionRequest request) {
        String dosage = calculateDosage(product, request.getAge(), request.getWeight());
        String timeline = calculateTimeline(product, request.getGoal(), request.getDiseases());

        return RecommendationResponse.RecommendedProduct.builder()
            .id(product.getId())
            .name(product.getName())
            .expertBenefit(product.getBenefitsDescription() != null ? product.getBenefitsDescription() : "Natural Ayurvedic support for your wellness journey.")
            .chosenReason("Aligned with your goal: " + request.getGoal())
            .usageInstructions(dosage)
            .dosageCycle("Twice daily, preferably on empty stomach")
            .recoveryTimeline(timeline)
            .image(product.getImage())
            .build();
    }

    private boolean matchesGoalOrDiseases(Product product, RecommendationRequest request) {
        // 1. Check Allergies (Immediate Exclusion)
        if (request.getAllergies() != null) {
            for (String allergy : request.getAllergies()) {
                String allergen = allergy.toLowerCase();
                if (product.getName().toLowerCase().contains(allergen) || 
                    product.getCategory().toLowerCase().contains(allergen) ||
                    (product.getTags() != null && product.getTags().stream().anyMatch(t -> t.toLowerCase().contains(allergen)))) {
                    return false;
                }
            }
        }

        // 2. Match goal
        if (product.getTags() != null && product.getTags().stream().anyMatch(tag -> tag.equalsIgnoreCase(request.getGoal()))) {
            return true;
        }

        // 3. Match any disease
        if (request.getDiseases() != null && product.getTags() != null) {
            for (String disease : request.getDiseases()) {
                if (product.getTags().stream().anyMatch(tag -> tag.equalsIgnoreCase(disease))) {
                    return true;
                }
            }
        }

        return false;
    }

    private RecommendationResponse.RecommendedProduct buildRecommendedProduct(Product product, RecommendationRequest request) {
        String chosenReason = "Traditional remedy matching your goal: " + request.getGoal();
        
        if (request.getDiseases() != null && product.getTags() != null) {
            for (String disease : request.getDiseases()) {
                if (product.getTags().stream().anyMatch(tag -> tag.equalsIgnoreCase(disease))) {
                    chosenReason = "Chosen for its effectiveness against: " + disease;
                    break;
                }
            }
        }

        // Advanced Logic: Dosage calculation
        String dosage = calculateDosage(product, request.getAge(), request.getWeight());
        String timeline = calculateTimeline(product, request.getGoal(), request.getDiseases());

        return RecommendationResponse.RecommendedProduct.builder()
            .id(product.getId())
            .name(product.getName())
            .expertBenefit(product.getBenefitsDescription() != null ? product.getBenefitsDescription() : "Pure and effective Ayurvedic solution.")
            .chosenReason(chosenReason)
            .usageInstructions(dosage)
            .dosageCycle("Twice daily, preferably on empty stomach")
            .recoveryTimeline(timeline)
            .image(product.getImage())
            .build();
    }

    private String calculateDosage(Product product, int age, double weight) {
        String category = product.getCategory().toLowerCase();

        double baseAmount = 1.0;
        String unit = "spoons";

        if (category.contains("dairy") || product.getName().toLowerCase().contains("ghee")) {
            baseAmount = 2.0;
        } else if (category.contains("spices") || product.getName().toLowerCase().contains("turmeric")) {
            baseAmount = 0.5;
        } else if (category.contains("supplements")) {
            baseAmount = 1.0;
        }

        // Scaling logic
        double multiplier = weight / 70.0;
        if (age > 0) { // Only scale if age is provided
            if (age < 12) multiplier *= 0.5;
            if (age > 65) multiplier *= 0.8;
        } else {
            multiplier = 1.0; // Default multiplier if data is missing
        }

        double rawAmount = baseAmount * multiplier;
        
        // Round to nearest 0.5 for simple suggestions (e.g., 1, 1.5, 2)
        double finalAmount = Math.round(rawAmount * 2) / 2.0;
        
        // Ensure at least 0.5 spoon
        if (finalAmount < 0.5) finalAmount = 0.5;

        // Format number to remove .0 if it's an integer
        String amountStr = (finalAmount == (long) finalAmount) 
            ? String.format("%d", (long) finalAmount) 
            : String.format("%.1f", finalAmount);

        return String.format("Take %s %s with warm water/milk", amountStr, unit);
    }

    private String calculateTimeline(Product product, String goal, List<String> diseases) {
        String goalStr = goal != null ? goal.toLowerCase() : "";

        if (diseases != null && (diseases.contains("diabetes") || diseases.contains("hypertension"))) {
            return "6 months (Long-term management)";
        }

        if (goalStr.contains("weight") || goalStr.contains("digestion")) {
            return "8-12 weeks (Deep detox cycle)";
        }

        return "4 weeks (Maintenance cycle)";
    }

    private String getBmiStatus(double bmi, boolean standard) {
        if (!standard) return "Age-Weight Ratio Index";
        if (bmi < 18.5) return "Underweight (Vata Imbalance Possible)";
        if (bmi < 25) return "Normal (Dhatu Balance)";
        if (bmi < 30) return "Overweight (Kapha Accumulation)";
        return "Obese (Ati-Kapha)";
    }

    private String getAyurvedicInsight(RecommendationRequest request, double bmi) {
        if (bmi > 25 || "weight-loss".equalsIgnoreCase(request.getGoal())) {
            return "Your bodily constitution suggests an excess of Kapha. We recommend light, warming herbs to ignite your digestive fire (Agni).";
        }
        return "Maintaining your Ojas (vitality) through balanced nutrition is key. Favor foods that harmonize your unique Prakriti.";
    }
}
