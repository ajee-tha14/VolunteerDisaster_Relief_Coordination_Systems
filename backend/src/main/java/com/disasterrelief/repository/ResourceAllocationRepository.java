package com.disasterrelief.repository;

import com.disasterrelief.entity.ResourceAllocation;
import com.disasterrelief.enums.AllocationStatus;
import java.util.List;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ResourceAllocationRepository extends JpaRepository<ResourceAllocation, Integer> {

    @Override
    @EntityGraph(attributePaths = {"area", "resource", "allocatedBy"})
    List<ResourceAllocation> findAll();

    @EntityGraph(attributePaths = {"area", "resource", "allocatedBy"})
    List<ResourceAllocation> findByAreaIdOrderByCreatedAtDesc(Integer areaId);

    long countByStatus(AllocationStatus status);
}
