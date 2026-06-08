package com.healthcare.connector.service;

import com.healthcare.connector.model.AuthorizationRequest;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class AICopilotService {

    /**
     * Reviews an authorization request and returns AI-powered recommendations
     * In production, this would integrate with an LLM or rules engine.
     */
    public String reviewRequest(AuthorizationRequest request) {
        List<String> recommendations = new ArrayList<>();

        // Validate diagnosis code format (ICD-10)
        if (request.getDiagnosisCode() != null && !request.getDiagnosisCode().matches("[A-Z][0-9]{2}\\.?[0-9A-Z]*")) {
            recommendations.add("⚠️ Diagnosis code '" + request.getDiagnosisCode() + "' may not be a valid ICD-10 format. Expected format: A00.0");
        }

        // Validate procedure code format (CPT)
        if (request.getProcedureCode() != null && !request.getProcedureCode().matches("[0-9]{5}[A-Z]?")) {
            recommendations.add("⚠️ Procedure code '" + request.getProcedureCode() + "' may not be a valid CPT code. Expected 5-digit format.");
        }

        // Check clinical notes completeness
        if (request.getClinicalNotes() == null || request.getClinicalNotes().trim().length() < 50) {
            recommendations.add("⚠️ Clinical notes are too brief. Payers typically require detailed justification (minimum 50 characters). Please elaborate on medical necessity.");
        }

        // Service type specific checks
        if ("SURGERY".equalsIgnoreCase(request.getServiceType())) {
            recommendations.add("ℹ️ Surgical procedures typically require pre-authorization 5–7 business days in advance. Ensure supporting imaging/lab results are attached.");
        } else if ("MRI".equalsIgnoreCase(request.getServiceType()) || "CT_SCAN".equalsIgnoreCase(request.getServiceType())) {
            recommendations.add("ℹ️ Imaging requests require prior conservative treatment documentation. Confirm physical therapy or medication trials are noted.");
        }

        // FHIR compliance hint
        recommendations.add("✅ Request will be transmitted using FHIR R4 CoverageEligibilityRequest resource standard.");

        if (recommendations.isEmpty()) {
            recommendations.add("✅ Request looks complete and well-formed. Ready for submission.");
        }

        return String.join("\n", recommendations);
    }

    /**
     * Calculates an approval likelihood score (0-100)
     */
    public int calculateApprovalScore(AuthorizationRequest request) {
        int score = 100;

        if (request.getClinicalNotes() == null || request.getClinicalNotes().length() < 50) score -= 30;
        if (request.getDiagnosisCode() == null || request.getDiagnosisCode().isBlank()) score -= 20;
        if (request.getProcedureCode() == null || request.getProcedureCode().isBlank()) score -= 20;
        if (request.getServiceType() == null || request.getServiceType().isBlank()) score -= 10;

        return Math.max(score, 0);
    }
}
