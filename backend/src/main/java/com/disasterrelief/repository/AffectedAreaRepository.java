package com.disasterrelief.repository;

import com.disasterrelief.entity.AffectedArea;
import com.disasterrelief.enums.PriorityLevel;
import java.util.List;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AffectedAreaRepository extends JpaRepository<AffectedArea, Integer> {

    @EntityGraph(attributePaths = {"disaster"})
    List<AffectedArea> findAllByOrderByPriorityScoreDesc();

    @EntityGraph(attributePaths = {"disaster"})
    List<AffectedArea> findByDisasterIdOrderByPriorityScoreDesc(Integer disasterId);

    long countByPriorityLevel(PriorityLevel priorityLevel);
}
