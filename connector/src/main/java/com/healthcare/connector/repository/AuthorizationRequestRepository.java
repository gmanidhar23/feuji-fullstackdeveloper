package com.healthcare.connector.repository;

import com.healthcare.connector.model.AuthorizationRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AuthorizationRequestRepository extends JpaRepository<AuthorizationRequest, Long> {

    List<AuthorizationRequest> findByStatus(AuthorizationRequest.RequestStatus status);

    List<AuthorizationRequest> findByProviderId(String providerId);

    List<AuthorizationRequest> findByPayerId(String payerId);

    @Query("SELECT a FROM AuthorizationRequest a WHERE a.status = 'PENDING_REVIEW' OR a.status = 'REQUIRES_INFO'")
    List<AuthorizationRequest> findPendingRequests();

    @Query("SELECT COUNT(a) FROM AuthorizationRequest a WHERE a.status = :status")
    long countByStatus(AuthorizationRequest.RequestStatus status);
}