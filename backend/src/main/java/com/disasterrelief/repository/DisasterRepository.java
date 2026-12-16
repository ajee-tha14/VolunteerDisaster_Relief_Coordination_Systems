package com.disasterrelief.repository;

import com.disasterrelief.entity.Disaster;
import com.disasterrelief.enums.DisasterStatus;
import com.disasterrelief.enums.Severity;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DisasterRepository extends JpaRepository<Disaster, Integer> {
    List<Disaster> findByStatusOrderByStartDateDesc(DisasterStatus status);
    List<Disaster> findBySeverity(Severity severity);
    long countByStatus(DisasterStatus status);
}
