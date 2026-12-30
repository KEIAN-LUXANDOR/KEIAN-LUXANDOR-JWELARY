package com.keianluxandor.backend.customer;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

public interface PasswordResetTokenRepository extends JpaRepository<PasswordResetToken, Long> {

    Optional<PasswordResetToken> findByTokenHash(String tokenHash);

    long countByCustomerIdAndCreatedAtAfter(Long customerId, Instant after);

    List<PasswordResetToken> findByCustomerIdAndUsedAtIsNull(Long customerId);
}
