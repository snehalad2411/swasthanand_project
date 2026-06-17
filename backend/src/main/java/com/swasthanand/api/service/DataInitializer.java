package com.swasthanand.api.service;

import com.swasthanand.api.model.Product;
import com.swasthanand.api.model.User;
import com.swasthanand.api.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.logging.Logger;import jakarta.persistence.EntityManager;
import jakarta.transaction.Transactional;

@Service
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private static final Logger logger = Logger.getLogger(DataInitializer.class.getName());
    private final ProductRepository productRepository;
    private final UserService userService;
    private final com.swasthanand.api.repository.FarmBatchRepository farmBatchRepository;
    private final org.springframework.security.crypto.password.PasswordEncoder passwordEncoder;
    private final EntityManager entityManager;

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        logger.info("Initializing Swasthanand Product Data...");
        try {
            // Drop check constraint on users.role dynamically
            try {
                String dropSql = 
                    "DECLARE @ConstraintName NVARCHAR(200); " +
                    "SELECT @ConstraintName = Name FROM sys.check_constraints " +
                    "WHERE parent_object_id = OBJECT_ID('users') " +
                    "AND parent_column_id = COLUMNPROPERTY(OBJECT_ID('users'), 'role', 'ColumnId'); " +
                    "IF @ConstraintName IS NOT NULL " +
                    "BEGIN " +
                    "    EXEC('ALTER TABLE users DROP CONSTRAINT ' + @ConstraintName); " +
                    "END;";
                entityManager.createNativeQuery(dropSql).executeUpdate();
                logger.info(">> SUCCESS: Dropped CHECK constraint on users.role column.");
            } catch (Exception e) {
                logger.warning(">> WARNING: Could not drop constraint dynamically: " + e.getMessage());
            }

            // 1. Initialize Admin & Dealer Users
            String adminPhone = "9284993994";
            User existingAdmin = userService.findByPhone(adminPhone).orElse(null);
            if (existingAdmin == null) {
                User admin = User.builder()
                        .phone(adminPhone)
                        .password(passwordEncoder.encode("Admin@2024"))
                        .name("Swasthanand Admin")
                        .role(User.Role.ADMIN)
                        .addresses(new ArrayList<>())
                        .build();
                userService.registerUser(admin);
                logger.info(">> SUCCESS: Admin User created (Phone: " + adminPhone + ", Pass: Admin@2024)");
            } else {
                existingAdmin.setPassword(passwordEncoder.encode("Admin@2024"));
                existingAdmin.setRole(User.Role.ADMIN);
                existingAdmin.setName("Swasthanand Admin");
                userService.updateUser(existingAdmin);
                logger.info(">> SUCCESS: Admin User updated (Phone: " + adminPhone + ", Pass: Admin@2024)");
            }

            String dealerPhone = "9284939947";
            User existingDealer = userService.findByPhone(dealerPhone).orElse(null);
            if (existingDealer == null) {
                User dealer = User.builder()
                        .phone(dealerPhone)
                        .password(passwordEncoder.encode("Dealer@2024"))
                        .name("Swasthanand Dealer")
                        .role(User.Role.DEALER)
                        .addresses(new ArrayList<>())
                        .build();
                userService.registerUser(dealer);
                logger.info(">> SUCCESS: Dealer User created (Phone: " + dealerPhone + ", Pass: Dealer@2024)");
            } else {
                existingDealer.setPassword(passwordEncoder.encode("Dealer@2024"));
                existingDealer.setRole(User.Role.DEALER);
                existingDealer.setName("Swasthanand Dealer");
                userService.updateUser(existingDealer);
                logger.info(">> SUCCESS: Dealer User updated (Phone: " + dealerPhone + ", Pass: Dealer@2024)");
            }

            User user9876 = userService.findByPhone("9876543210").orElse(null);
            if (user9876 != null) {
                user9876.setPassword(passwordEncoder.encode("Ashish123"));
                userService.updateUser(user9876);
                logger.info(">> SUCCESS: User 9876543210 password set to Ashish123");
            }

            // 2. Initialize Sample Batches
            com.swasthanand.api.model.FarmBatch batch1 = null;
            if (farmBatchRepository.count() == 0) {
                 batch1 = com.swasthanand.api.model.FarmBatch.builder()
                    .harvestDate(java.time.LocalDate.now().minusDays(10))
                    .locationCoordinates("18.5204, 73.8567")
                    .region("Sangli District, Maharashtra")
                    .soilTestUrl("https://example.com/reports/soil-001.pdf")
                    .weatherSnapshot("Cloudy with moderate humidity. Avg Temp: 28°C")
                    .build();

                 batch1 = farmBatchRepository.save(batch1);
                 logger.info(">> SUCCESS: Sample FarmBatch created");
            } else {
                batch1 = farmBatchRepository.findAll().get(0);
            }

            // 3. Initialize Products
            initializeProduct("Organic Turmeric Finger", 
                "Premium organic turmeric fingers sourced from Sangli.",
                "Behold Haridra, the golden healer of the ancient texts. Its potent Ushna (heating) properties accelerate the Medo-Dhatu (fat) metabolism, while its Lekhana (scraping) action purifies the channels. For one seeking strength and weight correction, this is the sovereign remedy provided by Mother Earth herself.",
                new BigDecimal("299.00"),
                "Spices",
                new ArrayList<>(Arrays.asList("weight-loss", "immunity", "inflammation")),
                batch1.getId());

            initializeProduct("Pure A2 Vedic Ghee", 
                "Hand-churned A2 ghee from grass-fed Desi cows.",
                "Samskara Ghee is the very essence of Agni. Contrary to common misunderstanding, pure A2 Ghee acts as a lubrication for the intestines, enhancing the 'Ojas' and stimulating the digestive fire. It assists in the healthy assimilation of nutrients while gently flushing out toxins.",
                new BigDecimal("850.00"),
                "Dairy",
                new ArrayList<>(Arrays.asList("weight-loss", "digestion", "skin", "energy")),
                batch1.getId());

            initializeProduct("Moringa Powder (Shigru)", 
                "Organic moringa leaf powder rich in nutrients.",
                "Shigru, the 'Miracle Tree', is a powerhouse of Prana. Its bitter and pungent taste pacifies Kapha and Vata alike. It provides deep nourishment to the tissues while ensuring the lightness of the body. For those battling fatigue, Moringa serves as the sharp arrow that clears the fog.",
                new BigDecimal("199.00"),
                "Supplements",
                new ArrayList<>(Arrays.asList("immunity", "joint-pain", "weight-loss", "energy")),
                batch1.getId());
            
            logger.info(">> SUCCESS: Swasthanand Data Initialized Successfully.");
        } catch (Exception e) {
            logger.severe(">> ERROR during data initialization: " + e.getMessage());
            e.printStackTrace();
        }
    }

    private void initializeProduct(String name, String desc, String benefit, BigDecimal price, String category, java.util.List<String> tags, String batchId) {
        if (productRepository.findByNameContainingIgnoreCase(name).isEmpty()) {
            Product product = Product.builder()
                .name(name)
                .description(desc)
                .benefitsDescription(benefit)
                .price(price)
                .category(category)
                .tags(new ArrayList<>(tags))
                .origin("Maharashtra, India")
                .batchId(batchId)
                .harvestDate(java.time.LocalDate.now().minusDays(10).toString())
                .weatherTemp("28°C")
                .growthQuality("Excellent")
                .organicMatter("4.2%")
                .nitrogen("1.8%")
                .zeroPesticides("Verified")
                .image("/images/products/" + name.toLowerCase().replace(" ", "-") + ".jpg")
                .stock(100)
                .build();
            productRepository.save(product);
        } else {
            // Update existing if found
            Product existing = productRepository.findByNameContainingIgnoreCase(name).get(0);
            existing.setBenefitsDescription(benefit);
            existing.setTags(new ArrayList<>(tags));
            existing.setBatchId(batchId);
            if (existing.getStock() == null) {
                existing.setStock(100);
            }
            productRepository.save(existing);
        }
    }

}
