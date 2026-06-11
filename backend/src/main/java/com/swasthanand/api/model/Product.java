package com.swasthanand.api.model;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.util.List;

@Entity
@Table(name = "products")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = true)
    private String sku;

    @Column(nullable = false)
    private BigDecimal price;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(columnDefinition = "TEXT")
    private String benefitsDescription;

    @Column(nullable = false)
    private String category;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "product_tags", joinColumns = @JoinColumn(name = "product_id"))
    @Column(name = "tag")
    private List<String> tags;

    private String batchId;
    private String origin;
    private String image;
    
    @Builder.Default
    private Integer stock = 100;
    
    // Traceability & Origin specific fields
    private String harvestDate;
    private String weatherTemp;
    private String growthQuality;
    private String organicMatter;
    private String nitrogen;
    private String zeroPesticides;
    private String certificateUrl;
}
