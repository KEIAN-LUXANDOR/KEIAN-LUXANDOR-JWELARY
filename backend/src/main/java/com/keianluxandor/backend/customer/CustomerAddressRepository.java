package com.keianluxandor.backend.customer;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface CustomerAddressRepository extends JpaRepository<CustomerAddress, Long> {

    List<CustomerAddress> findByCustomerIdOrderByPositionAscIdAsc(Long customerId);

    void deleteByCustomerId(Long customerId);
}
