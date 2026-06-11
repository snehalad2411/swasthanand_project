package com.swasthanand.api.service;

import com.swasthanand.api.model.FarmBatch;
import com.swasthanand.api.model.Product;
import com.swasthanand.api.repository.FarmBatchRepository;
import com.swasthanand.api.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class TraceabilityService {

    private final FarmBatchRepository farmBatchRepository;
    private final ProductRepository productRepository;

    public Optional<FarmBatch> getBatchDetails(String batchId) {
        return farmBatchRepository.findById(batchId);
    }

    public Optional<FarmBatch> getBatchByProductId(String productId) {
        return productRepository.findById(productId)
                .flatMap(p -> p.getBatchId() != null ? farmBatchRepository.findById(p.getBatchId()) : Optional.empty());
    }

    public FarmBatch saveBatch(FarmBatch batch) {
        return farmBatchRepository.save(batch);
    }
}
