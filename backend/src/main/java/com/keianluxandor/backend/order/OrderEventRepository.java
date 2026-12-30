package com.keianluxandor.backend.order;

import java.util.Collection;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface OrderEventRepository extends JpaRepository<OrderEvent, Long> {

    List<OrderEvent> findByOrderIdInOrderByCreatedAtAscIdAsc(Collection<Long> orderIds);
}
