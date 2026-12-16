package com.disasterrelief.repository;

import com.disasterrelief.entity.TaskAssignment;
import com.disasterrelief.enums.AssignmentStatus;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TaskAssignmentRepository extends JpaRepository<TaskAssignment, Integer> {

    @Override
    @EntityGraph(attributePaths = {"user", "task", "task.area", "volunteer", "assignedBy"})
    List<TaskAssignment> findAll();

    @EntityGraph(attributePaths = {"user", "task", "task.area", "volunteer", "assignedBy"})
    List<TaskAssignment> findByUserIdOrderByAssignedAtDesc(Integer userId);

    Optional<TaskAssignment> findByUserIdAndTaskId(Integer userId, Integer taskId);

    boolean existsByUserIdAndTaskId(Integer userId, Integer taskId);

    long countByUserIdAndStatusIn(Integer userId, Collection<AssignmentStatus> statuses);

    long countByStatus(AssignmentStatus status);
}
