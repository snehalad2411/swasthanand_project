package com.swasthanand.api.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.util.StringUtils;

import java.io.IOException;
import java.nio.file.*;
import java.util.UUID;
import java.util.Map;

@RestController
@RequestMapping("/api/files")
public class FileController {

    private final Path root = Paths.get("uploads");

    public FileController() {
        try {
            if (!Files.exists(root)) {
                Files.createDirectory(root);
            }
        } catch (IOException e) {
            throw new RuntimeException("Could not initialize folder for upload!");
        }
    }

    @PostMapping("/upload")
    public ResponseEntity<?> uploadFile(
            @RequestParam("file") MultipartFile file,
            @RequestParam("productName") String productName) {
        try {
            if (file.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("message", "File is empty"));
            }

            String originalFilename = StringUtils.cleanPath(file.getOriginalFilename());
            String extension = "";
            int i = originalFilename.lastIndexOf('.');
            if (i > 0) {
                extension = originalFilename.substring(i + 1);
            }
            if (extension.isEmpty()) extension = "pdf";

            // Sanitize product name: replace non-alphanumeric with underscores
            String sanitizedName = productName.replaceAll("[^a-zA-Z0-9]", "_");
            String filename = sanitizedName + "_Swasthanand." + extension;

            Files.copy(file.getInputStream(), this.root.resolve(filename), StandardCopyOption.REPLACE_EXISTING);

            String fileUrl = "http://localhost:8080/api/files/" + filename;
            return ResponseEntity.ok(Map.of("url", fileUrl, "filename", filename));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(Map.of("message", "Could not upload the file: " + e.getMessage()));
        }
    }
}
