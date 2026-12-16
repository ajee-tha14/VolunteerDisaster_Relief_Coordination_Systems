package com.disasterrelief.repository;

import com.disasterrelief.entity.ReliefTask;
import com.disasterrelief.enums.PriorityLevel;
import com.disasterrelief.enums.TaskStatus;
import java.util.List;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ReliefTaskRepository extends JpaRepository<ReliefTask, Integer> {

    @Override
    @EntityGraph(attributePaths = {"area", "area.disaster", "createdBy"})
    List<ReliefTask> findAll();

    @EntityGraph(attributePaths = {"area", "area.disaster", "createdBy"})
    List<ReliefTask> findByStatusOrderByCreatedAtDesc(TaskStatus status);

    @EntityGraph(attributePaths = {"area", "area.disaster", "createdBy"})
    List<ReliefTask> findByAreaId(Integer areaId);

    long countByStatus(TaskStatus status);
    long countByPriority(PriorityLevel priority);
}
