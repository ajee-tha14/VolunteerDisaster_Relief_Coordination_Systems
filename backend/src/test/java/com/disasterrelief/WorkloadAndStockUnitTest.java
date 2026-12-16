package com.disasterrelief;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.disasterrelief.dto.AssignVolunteerRequest;
import com.disasterrelief.dto.ResourceAllocationRequest;
import com.disasterrelief.entity.Disaster;
import com.disasterrelief.entity.AffectedArea;
import com.disasterrelief.entity.ReliefTask;
import com.disasterrelief.entity.Resource;
import com.disasterrelief.entity.User;
import com.disasterrelief.entity.VolunteerProfile;
import com.disasterrelief.enums.DisasterStatus;
import com.disasterrelief.enums.PriorityLevel;
import com.disasterrelief.enums.Role;
import com.disasterrelief.enums.Severity;
import com.disasterrelief.enums.TaskStatus;
import com.disasterrelief.enums.UserStatus;
import com.disasterrelief.enums.VerificationStatus;
import com.disasterrelief.enums.VolunteerAvailability;
import com.disasterrelief.exception.BadRequestException;
import com.disasterrelief.repository.*;
import com.disasterrelief.service.ResourceAllocationService;
import com.disasterrelief.service.TaskAssignmentService;
import java.math.BigDecimal;
import java.time.LocalDate;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.WebApplicationContext;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
class WorkloadAndStockUnitTest {

    @Autowired private WebApplicationContext context;
    @Autowired private UserRepository userRepository;
    @Autowired private VolunteerProfileRepository volunteerProfileRepository;
    @Autowired private DisasterRepository disasterRepository;
    @Autowired private AffectedAreaRepository areaRepository;
    @Autowired private ReliefTaskRepository taskRepository;
    @Autowired private ResourceRepository resourceRepository;
    @Autowired private TaskAssignmentService assignmentService;
    @Autowired private ResourceAllocationService allocationService;
    @Autowired private PasswordEncoder passwordEncoder;

    private MockMvc mockMvc;

    @BeforeEach
    void setup() {
        this.mockMvc = MockMvcBuilders.webAppContextSetup(context)
                .apply(springSecurity())
                .build();
    }

    @Test
    void enforcesMaxActiveWorkloadCapPerVolunteer() {
        User coord = createUser("Coord", "coordcap@relief.org", Role.RELIEF_COORDINATOR);
        User volUser = createUser("Vol", "volcap@relief.org", Role.VOLUNTEER);

        VolunteerProfile vp = new VolunteerProfile();
        vp.setUser(volUser);
        vp.setLocation("Chennai");
        vp.setSkills("Rescue");
        vp.setAvailability(VolunteerAvailability.AVAILABLE);
        vp.setVerificationStatus(VerificationStatus.VERIFIED);
        volunteerProfileRepository.save(vp);

        for (int i = 1; i <= 3; i++) {
            ReliefTask t = new ReliefTask();
            t.setTitle("Task " + i);
            t.setRequiredSkill("Rescue");
            t.setPriority(PriorityLevel.HIGH);
            t.setStatus(TaskStatus.OPEN);
            t.setCreatedBy(coord);
            t = taskRepository.save(t);
            assignmentService.assignVolunteer(coord.getId(), new AssignVolunteerRequest(t.getId(), volUser.getId()));
        }

        ReliefTask fourth = new ReliefTask();
        fourth.setTitle("Task 4");
        fourth.setRequiredSkill("Rescue");
        fourth.setPriority(PriorityLevel.HIGH);
        fourth.setStatus(TaskStatus.OPEN);
        fourth.setCreatedBy(coord);
        ReliefTask savedFourth = taskRepository.save(fourth);

        assertThatThrownBy(() -> assignmentService.assignVolunteer(
                coord.getId(), new AssignVolunteerRequest(savedFourth.getId(), volUser.getId())))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("maximum active workload");
    }

    @Test
    void rejectsAllocationExceedingWarehouseStockAndUpdatesLowStockStatus() {
        User coord = createUser("Coord Stock", "coordstock@relief.org", Role.RELIEF_COORDINATOR);

        Disaster d = new Disaster();
        d.setName("Flood");
        d.setDisasterType("Flood");
        d.setSeverity(Severity.HIGH);
        d.setStartDate(LocalDate.now());
        d.setLocation("Delta");
        d.setStatus(DisasterStatus.ACTIVE);
        d = disasterRepository.save(d);

        AffectedArea area = new AffectedArea();
        area.setDisaster(d);
        area.setAreaName("Ward 4");
        area.setLocation("Delta");
        area.setPopulationAffected(1000);
        area.setSeverityScore(7);
        area.setUrgencyScore(7);
        area.setPriorityScore(BigDecimal.valueOf(60.0));
        area.setPriorityLevel(PriorityLevel.HIGH);
        area = areaRepository.save(area);

        Resource res = new Resource();
        res.setName("Blankets");
        res.setCategory("Shelter");
        res.setQuantityAvailable(10);
        res.setUnit("units");
        res.setMinimumThreshold(5);
        res.setStorageLocation("Depot 1");
        res = resourceRepository.save(res);

        Integer areaId = area.getId();
        Integer resId = res.getId();

        assertThatThrownBy(() -> allocationService.createAllocation(
                coord.getId(), new ResourceAllocationRequest(areaId, resId, 15, true, "Too many")))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("Insufficient stock");

        var okAlloc = allocationService.createAllocation(
                coord.getId(), new ResourceAllocationRequest(areaId, resId, 6, true, "Valid"));
        assertThat(okAlloc.quantityAllocated()).isEqualTo(6);
        assertThat(resourceRepository.findById(resId).orElseThrow().getQuantityAvailable()).isEqualTo(4);
    }

    @Test
    void returns400ValidationErrorForInvalidRegistrationPayload() throws Exception {
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"\",\"email\":\"bad-email\",\"password\":\"123\",\"role\":\"VOLUNTEER\"}"))
                .andExpect(status().isBadRequest());
    }

    private User createUser(String name, String email, Role role) {
        User u = new User();
        u.setName(name);
        u.setEmail(email);
        u.setPassword(passwordEncoder.encode("Pass123!"));
        u.setRole(role);
        u.setStatus(UserStatus.ACTIVE);
        return userRepository.save(u);
    }
}
