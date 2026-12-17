package com.disasterrelief;

import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.disasterrelief.entity.Disaster;
import com.disasterrelief.entity.AffectedArea;
import com.disasterrelief.entity.ReliefTask;
import com.disasterrelief.entity.User;
import com.disasterrelief.enums.DisasterStatus;
import com.disasterrelief.enums.PriorityLevel;
import com.disasterrelief.enums.Role;
import com.disasterrelief.enums.Severity;
import com.disasterrelief.enums.TaskStatus;
import com.disasterrelief.enums.UserStatus;
import com.disasterrelief.repository.AffectedAreaRepository;
import com.disasterrelief.repository.DisasterRepository;
import com.disasterrelief.repository.ReliefTaskRepository;
import com.disasterrelief.repository.UserRepository;
import com.disasterrelief.security.JwtService;
import java.math.BigDecimal;
import java.time.LocalDate;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.WebApplicationContext;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
class PagedEndpointsIntegrationTest {

    @Autowired private WebApplicationContext context;
    @Autowired private UserRepository userRepository;
    @Autowired private DisasterRepository disasterRepository;
    @Autowired private AffectedAreaRepository areaRepository;
    @Autowired private ReliefTaskRepository taskRepository;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private JwtService jwtService;

    private MockMvc mockMvc;
    private String token;

    @BeforeEach
    void setup() {
        this.mockMvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
        User u = new User();
        u.setName("Paged Tester");
        u.setEmail("paged@relief.org");
        u.setPassword(passwordEncoder.encode("Pass123!"));
        u.setRole(Role.RELIEF_COORDINATOR);
        u.setStatus(UserStatus.ACTIVE);
        u = userRepository.save(u);
        token = jwtService.generateToken(u.getId(), u.getEmail(), u.getRole().name());

        Disaster d = new Disaster();
        d.setName("Paged Flood");
        d.setDisasterType("Flood");
        d.setSeverity(Severity.HIGH);
        d.setStartDate(LocalDate.now());
        d.setLocation("Coast");
        d.setStatus(DisasterStatus.ACTIVE);
        d = disasterRepository.save(d);

        for (int i = 1; i <= 3; i++) {
            AffectedArea a = new AffectedArea();
            a.setDisaster(d);
            a.setAreaName("Area " + i);
            a.setLocation("Coast " + i);
            a.setPopulationAffected(1000 * i);
            a.setSeverityScore(7);
            a.setUrgencyScore(7);
            a.setPriorityScore(BigDecimal.valueOf(60 + i));
            a.setPriorityLevel(PriorityLevel.HIGH);
            a = areaRepository.save(a);

            ReliefTask t = new ReliefTask();
            t.setArea(a);
            t.setCreatedBy(u);
            t.setTitle("Task " + i);
            t.setRequiredSkill("Logistics");
            t.setPriority(PriorityLevel.HIGH);
            t.setStatus(TaskStatus.OPEN);
            taskRepository.save(t);
        }
    }

    @Test
    void returnsPagedAreasAndTasks() throws Exception {
        mockMvc.perform(get("/api/areas/paged?page=0&size=2")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.items.length()").value(2))
                .andExpect(jsonPath("$.data.totalItems").value(3))
                .andExpect(jsonPath("$.data.totalPages").value(2));

        mockMvc.perform(get("/api/tasks/paged?page=1&size=2")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.items.length()").value(1))
                .andExpect(jsonPath("$.data.totalItems").value(3));
    }
}
