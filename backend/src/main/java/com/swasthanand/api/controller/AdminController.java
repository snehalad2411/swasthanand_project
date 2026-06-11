package com.swasthanand.api.controller;

import com.swasthanand.api.model.Order;
import com.swasthanand.api.model.User;
import com.swasthanand.api.repository.OrderRepository;
import com.swasthanand.api.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")

public class AdminController {

    private final UserRepository userRepository;
    private final OrderRepository orderRepository;

    public AdminController(UserRepository userRepository, OrderRepository orderRepository) {
        this.userRepository = userRepository;
        this.orderRepository = orderRepository;
    }

    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(userRepository.findAll());
    }

    @GetMapping("/orders")
    public ResponseEntity<List<Order>> getAllOrders() {
        return ResponseEntity.ok(orderRepository.findAll());
    }

    @PutMapping("/orders/{orderId}/status")
    public ResponseEntity<Order> updateOrderStatus(
            @PathVariable String orderId,
            @RequestBody Map<String, String> body) {

        String status = body.getOrDefault("status", "");
        String reason = body.getOrDefault("reason", null);

        return orderRepository.findById(orderId).map(order -> {
            order.setStatus(Order.OrderStatus.valueOf(status));
            if (reason != null && !reason.isBlank()) {
                order.setCancellationReason(reason);
            }
            return ResponseEntity.ok(orderRepository.save(order));
        }).orElse(ResponseEntity.notFound().build());
    }
}
