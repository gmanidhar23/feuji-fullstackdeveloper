package com.healthcare.connector.service;

import com.healthcare.connector.model.AuthorizationRequest;
import com.healthcare.connector.repository.AuthorizationRequestRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class AuthorizationRequestService {

    @Autowired
    private AuthorizationRequestRepository repository;

    @Autowired
    private AICopilotService aiCopilotService;

    @Autowired
    private NotificationService notificationService;

    public AuthorizationRequest createRequest(AuthorizationRequest request) {
        // Run AI review before saving
        String aiRecommendations = aiCopilotService.reviewRequest(request);
        request.setAiRecommendations(aiRecommendations);
        request.setStatus(AuthorizationRequest.RequestStatus.DRAFT);
        return repository.save(request);
    }

    public AuthorizationRequest submitRequest(Long id) {
        AuthorizationRequest request = getRequestById(id);
        request.setStatus(AuthorizationRequest.RequestStatus.PENDING_REVIEW);
        request.setUpdatedAt(LocalDateTime.now());
        AuthorizationRequest saved = repository.save(request);
        notificationService.sendSubmissionNotification(saved);
        return saved;
    }

    public AuthorizationRequest approveRequest(Long id) {
        AuthorizationRequest request = getRequestById(id);
        request.setStatus(AuthorizationRequest.RequestStatus.APPROVED);
        request.setReviewedAt(LocalDateTime.now());
        AuthorizationRequest saved = repository.save(request);
        notificationService.sendStatusNotification(saved, "APPROVED");
        return saved;
    }

    public AuthorizationRequest rejectRequest(Long id, String reason) {
        AuthorizationRequest request = getRequestById(id);
        request.setStatus(AuthorizationRequest.RequestStatus.REJECTED);
        request.setRejectionReason(reason);
        request.setReviewedAt(LocalDateTime.now());
        AuthorizationRequest saved = repository.save(request);
        notificationService.sendStatusNotification(saved, "REJECTED");
        return saved;
    }

    public AuthorizationRequest runAiReview(Long id) {
        AuthorizationRequest request = getRequestById(id);
        String recommendations = aiCopilotService.reviewRequest(request);
        request.setAiRecommendations(recommendations);
        return repository.save(request);
    }

    public List<AuthorizationRequest> getAllRequests() {
        return repository.findAll();
    }

    public List<AuthorizationRequest> getPendingRequests() {
        return repository.findPendingRequests();
    }

    public List<AuthorizationRequest> getRequestsByStatus(String status) {
        return repository.findByStatus(AuthorizationRequest.RequestStatus.valueOf(status.toUpperCase()));
    }

    public AuthorizationRequest getRequestById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Authorization request not found with id: " + id));
    }

    public AuthorizationRequest updateRequest(Long id, AuthorizationRequest updated) {
        AuthorizationRequest existing = getRequestById(id);
        existing.setPatientName(updated.getPatientName());
        existing.setPatientId(updated.getPatientId());
        existing.setServiceType(updated.getServiceType());
        existing.setDiagnosisCode(updated.getDiagnosisCode());
        existing.setProcedureCode(updated.getProcedureCode());
        existing.setClinicalNotes(updated.getClinicalNotes());
        existing.setUpdatedAt(LocalDateTime.now());
        // Re-run AI review on update
        String aiRecommendations = aiCopilotService.reviewRequest(existing);
        existing.setAiRecommendations(aiRecommendations);
        return repository.save(existing);
    }

    public Map<String, Long> getDashboardStats() {
        Map<String, Long> stats = new HashMap<>();
        stats.put("total", repository.count());
        stats.put("pending", repository.countByStatus(AuthorizationRequest.RequestStatus.PENDING_REVIEW));
        stats.put("approved", repository.countByStatus(AuthorizationRequest.RequestStatus.APPROVED));
        stats.put("rejected", repository.countByStatus(AuthorizationRequest.RequestStatus.REJECTED));
        stats.put("draft", repository.countByStatus(AuthorizationRequest.RequestStatus.DRAFT));
        stats.put("requiresInfo", repository.countByStatus(AuthorizationRequest.RequestStatus.REQUIRES_INFO));
        return stats;
    }
}
