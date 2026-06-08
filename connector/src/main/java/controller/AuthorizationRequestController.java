package com.healthcare.connector.controller;

import com.healthcare.connector.model.AuthorizationRequest;
import com.healthcare.connector.service.AuthorizationRequestService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/authorizations")
@CrossOrigin(origins = "http://localhost:4200")
public class AuthorizationRequestController {

    @Autowired
    private AuthorizationRequestService service;

    // ── CRUD ──────────────────────────────────────────────────────────────────

    @PostMapping
    public ResponseEntity<AuthorizationRequest> createRequest(@RequestBody AuthorizationRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.createRequest(request));
    }

    @GetMapping
    public ResponseEntity<List<AuthorizationRequest>> getAllRequests(
            @RequestParam(required = false) String status) {
        if (status != null && !status.isBlank()) {
            return ResponseEntity.ok(service.getRequestsByStatus(status));
        }
        return ResponseEntity.ok(service.getAllRequests());
    }

    @GetMapping("/{id}")
    public ResponseEntity<AuthorizationRequest> getRequest(@PathVariable Long id) {
        return ResponseEntity.ok(service.getRequestById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<AuthorizationRequest> updateRequest(
            @PathVariable Long id,
            @RequestBody AuthorizationRequest request) {
        return ResponseEntity.ok(service.updateRequest(id, request));
    }

    // ── WORKFLOW ──────────────────────────────────────────────────────────────

    @PostMapping("/{id}/submit")
    public ResponseEntity<AuthorizationRequest> submitRequest(@PathVariable Long id) {
        return ResponseEntity.ok(service.submitRequest(id));
    }

    @PostMapping("/{id}/approve")
    public ResponseEntity<AuthorizationRequest> approveRequest(@PathVariable Long id) {
        return ResponseEntity.ok(service.approveRequest(id));
    }

    @PostMapping("/{id}/reject")
    public ResponseEntity<AuthorizationRequest> rejectRequest(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(service.rejectRequest(id, body.get("reason")));
    }

    // ── AI COPILOT ────────────────────────────────────────────────────────────

    @PostMapping("/{id}/ai-review")
    public ResponseEntity<AuthorizationRequest> runAiReview(@PathVariable Long id) {
        return ResponseEntity.ok(service.runAiReview(id));
    }

    // ── DASHBOARD ─────────────────────────────────────────────────────────────

    @GetMapping("/dashboard/stats")
    public ResponseEntity<Map<String, Long>> getDashboardStats() {
        return ResponseEntity.ok(service.getDashboardStats());
    }

    @GetMapping("/pending")
    public ResponseEntity<List<AuthorizationRequest>> getPendingRequests() {
        return ResponseEntity.ok(service.getPendingRequests());
    }

    // ── ERROR HANDLING ────────────────────────────────────────────────────────

    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<Map<String, String>> handleException(RuntimeException ex) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of("error", ex.getMessage()));
    }
}
