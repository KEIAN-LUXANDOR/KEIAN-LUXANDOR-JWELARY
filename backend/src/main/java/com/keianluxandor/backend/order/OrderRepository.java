package com.keianluxandor.backend.order;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

public interface OrderRepository extends JpaRepository<CustomerOrder, Long> {

    List<CustomerOrder> findAllByOrderByCreatedAtDesc();

    List<CustomerOrder> findByCustomerIdOrderByCreatedAtDesc(Long customerId);

    Optional<CustomerOrder> findByOrderNumberAndCustomerId(String orderNumber, Long customerId);
}
