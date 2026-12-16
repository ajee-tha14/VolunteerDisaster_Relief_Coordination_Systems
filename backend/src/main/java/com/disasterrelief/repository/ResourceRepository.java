package com.disasterrelief.repository;

import com.disasterrelief.entity.Resource;
import com.disasterrelief.enums.ResourceStatus;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ResourceRepository extends JpaRepository<Resource, Integer> {
    List<Resource> findByStatus(ResourceStatus status);
    List<Resource> findByCategoryIgnoreCase(String category);
    long countByStatus(ResourceStatus status);
}
