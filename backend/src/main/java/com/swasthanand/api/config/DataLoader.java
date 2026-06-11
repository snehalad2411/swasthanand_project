package com.swasthanand.api.config;

import com.swasthanand.api.model.Product;
import com.swasthanand.api.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import java.math.BigDecimal;
import java.util.Arrays;

@Component
@RequiredArgsConstructor
public class DataLoader implements CommandLineRunner {

    private final ProductRepository productRepository;

    @Override
    public void run(String... args) throws Exception {
        if (productRepository.count() == 0) {
            Product ghee = Product.builder()
                .name("Premium Desi Ghee")
                .price(new BigDecimal("850"))
                .image("/images/products/premium-desi-ghee.jpg")
                .category("Grains")
                .batchId("F-SATARA-2024-A")
                .origin("Satara, Maharashtra")
                .description("Pure buffalo milk ghee prepared using traditional bilona method.")
                .sku("GHEE-001")
                .build();

            Product oil = Product.builder()
                .name("Cold Pressed Mustard Oil")
                .price(new BigDecimal("420"))
                .image("/images/products/cold-pressed-mustard-oil.jpg")
                .category("Essential Oils")
                .batchId("F-ALWAR-2024-B")
                .origin("Alwar, Rajasthan")
                .description("Cold pressed organic mustard oil with high pungency.")
                .sku("OIL-001")
                .build();

            Product flour = Product.builder()
                .name("Stone Ground Wheat Flour")
                .price(new BigDecimal("180"))
                .image("/images/products/stone-ground-wheat-flour.jpg")
                .category("Grains")
                .batchId("F-SEHORE-2024-C")
                .origin("Sehore, Madhya Pradesh")
                .description("Stone ground sharbati wheat flour, rich in fiber.")
                .sku("WHEAT-001")
                .build();

            Product turmeric = Product.builder()
                .name("Organic Turmeric Finger")
                .price(new BigDecimal("340"))
                .image("/images/products/organic-turmeric-finger.jpg")
                .category("Spices")
                .batchId("F-WAI-2024-D")
                .origin("Wai, Maharashtra")
                .description("High curcumin organic turmeric fingers from Wai.")
                .sku("TURM-001")
                .build();

            productRepository.saveAll(Arrays.asList(ghee, oil, flour, turmeric));
            System.out.println("Seeded database with initial products.");
        }

        // Always update existing products to use local images if they are currently using unsplash links
        productRepository.findAll().forEach(product -> {
            if (product.getImage() != null && product.getImage().contains("unsplash.com")) {
                String name = product.getName().toLowerCase();
                if (name.contains("ghee")) {
                    product.setImage("/images/products/premium-desi-ghee.jpg");
                } else if (name.contains("mustard") || name.contains("oil")) {
                    product.setImage("/images/products/cold-pressed-mustard-oil.jpg");
                } else if (name.contains("wheat") || name.contains("flour")) {
                    product.setImage("/images/products/stone-ground-wheat-flour.jpg");
                } else if (name.contains("turmeric")) {
                    product.setImage("/images/products/organic-turmeric-finger.jpg");
                }
                productRepository.save(product);
                System.out.println("Updated image for " + product.getName() + " to local path: " + product.getImage());
            }
        });
    }
}
