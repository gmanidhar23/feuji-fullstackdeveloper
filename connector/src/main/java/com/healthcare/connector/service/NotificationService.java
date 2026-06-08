package com.healthcare.connector.service;

import com.healthcare.connector.model.AuthorizationRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

/**
 * Notification Service for sending status updates.
 * In production, integrate with email (JavaMail), SMS (Twilio), 
 * or push notification services.
 */
@Service
public class NotificationService {

    private static final Logger log = LoggerFactory.getLogger(NotificationService.class);

    public void sendSubmissionNotification(AuthorizationRequest request) {
        // TODO: Integrate with actual notification provider
        log.info("[NOTIFICATION] Request {} submitted by provider {} to payer {}",
                request.getRequestId(), request.getProviderName(), request.getPayerName());
        // In production: send email/SMS to payer about new pending request
    }

    public void sendStatusNotification(AuthorizationRequest request, String status) {
        log.info("[NOTIFICATION] Request {} status updated to {} for patient {}",
                request.getRequestId(), status, request.getPatientName());
        // In production: send email/SMS to provider about approval/rejection
        if ("REJECTED".equals(status)) {
            log.info("[NOTIFICATION] Rejection reason: {}", request.getRejectionReason());
        }
    }

    public void sendReminderNotification(AuthorizationRequest request) {
        log.info("[NOTIFICATION] Reminder: Request {} is still pending review for {} days",
                request.getRequestId(), 
                java.time.temporal.ChronoUnit.DAYS.between(request.getCreatedAt(), java.time.LocalDateTime.now()));
    }
}
