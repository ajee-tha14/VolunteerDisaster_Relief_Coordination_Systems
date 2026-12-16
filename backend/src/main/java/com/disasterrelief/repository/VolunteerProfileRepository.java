package com.disasterrelief.repository;

import com.disasterrelief.entity.VolunteerProfile;
import com.disasterrelief.enums.VerificationStatus;
import com.disasterrelief.enums.VolunteerAvailability;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface VolunteerProfileRepository extends JpaRepository<VolunteerProfile, Integer> {

    @EntityGraph(attributePaths = {"user"})
    Optional<VolunteerProfile> findByUserId(Integer userId);

    @Override
    @EntityGraph(attributePaths = {"user"})
    List<VolunteerProfile> findAll();

    @EntityGraph(attributePaths = {"user"})
    List<VolunteerProfile> findByVerificationStatusAndAvailability(
            VerificationStatus verificationStatus, VolunteerAvailability availability);

    long countByVerificationStatus(VerificationStatus verificationStatus);
}
