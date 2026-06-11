package com.swasthanand.api.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

@Entity
@Table(name = "farm_batches")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FarmBatch {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(nullable = false)
    private LocalDate harvestDate;

    private String locationCoordinates;

    private String region;

    private String soilTestUrl;


    @Column(columnDefinition = "TEXT")
    private String weatherSnapshot;
}
