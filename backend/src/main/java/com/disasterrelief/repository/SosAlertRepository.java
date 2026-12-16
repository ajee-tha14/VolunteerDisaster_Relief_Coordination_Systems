package com.disasterrelief.repository;

import com.disasterrelief.entity.SosAlert;
import com.disasterrelief.enums.SosStatus;
import java.util.List;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SosAlertRepository extends JpaRepository<SosAlert, Integer> {

    @EntityGraph(attributePaths = {"volunteer", "volunteer.user", "area", "resolvedBy"})
    List<SosAlert> findAllByOrderByCreatedAtDesc();

    @EntityGraph(attributePaths = {"volunteer", "volunteer.user", "area", "resolvedBy"})
    List<SosAlert> findByVolunteerUserIdOrderByCreatedAtDesc(Integer userId);

    long countByStatus(SosStatus status);
}
