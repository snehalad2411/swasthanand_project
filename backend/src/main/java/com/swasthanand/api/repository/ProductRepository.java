package com.swasthanand.api.repository;

import com.swasthanand.api.model.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ProductRepository extends JpaRepository<Product, String> {
    List<Product> findByNameContainingIgnoreCase(String name);
    Optional<Product> findByBatchId(String batchId);
}
