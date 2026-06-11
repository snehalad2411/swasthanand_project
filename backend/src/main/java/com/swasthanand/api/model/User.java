package com.swasthanand.api.model;

import jakarta.persistence.*;
import lombok.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "users")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(unique = true, nullable = false)
    private String phone;

    @Column(nullable = true)
    private String password;

    @Column(nullable = false)
    private String name;

    @Builder.Default
    @ElementCollection
    @CollectionTable(name = "user_addresses", joinColumns = @JoinColumn(name = "user_id"))
    private List<Address> addresses = new ArrayList<>();

    @Enumerated(EnumType.STRING)
    private Role role;

    @Embeddable
    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class Address {
        private String label; // "Work", "Home", etc.
        private String pincode;
        private String state;
        private String district;
        private String village;
        private String landMark;
        private boolean isDefault;
    }

    public enum Role {
        CUSTOMER, ADMIN, FARMER, DEALER
    }
}
