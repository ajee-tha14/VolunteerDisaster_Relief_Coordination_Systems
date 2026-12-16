package com.disasterrelief;

import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.disasterrelief.entity.User;
import com.disasterrelief.enums.Role;
import com.disasterrelief.enums.UserStatus;
import com.disasterrelief.repository.UserRepository;
import com.disasterrelief.security.JwtService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.WebApplicationContext;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
class WorkflowIntegrationTest {

    @Autowired private WebApplicationContext context;
    @Autowired private UserRepository userRepository;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private JwtService jwtService;
    @Autowired private ObjectMapper objectMapper;

    private MockMvc mockMvc;
    private String adminToken;
    private String coordToken;
    private String volunteerToken;
    private Integer volunteerUserId;

    @BeforeEach
    void setup() throws Exception {
        this.mockMvc = MockMvcBuilders.webAppContextSetup(context)
                .apply(springSecurity())
                .build();

        User admin = new User();
        admin.setName("System Admin");
        admin.setEmail("admin@rescuegrid.org");
        admin.setPassword(passwordEncoder.encode("AdminPass123!"));
        admin.setRole(Role.ADMIN);
        admin.setStatus(UserStatus.ACTIVE);
        admin = userRepository.save(admin);
        adminToken = jwtService.generateToken(admin.getId(), admin.getEmail(), admin.getRole().name());

        MvcResult coordRes = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Coordinator","email":"coord1@rescuegrid.org","password":"Pass123!","role":"RELIEF_COORDINATOR"}
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        coordToken = objectMapper.readTree(coordRes.getResponse().getContentAsString()).path("data").path("token").asText();

        MvcResult volRes = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Asha Volunteer","email":"asha@rescuegrid.org","password":"Pass123!","role":"VOLUNTEER","phone":"9999988888","location":"Chennai","skills":"First Aid, Medical","experienceYears":4}
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        JsonNode volNode = objectMapper.readTree(volRes.getResponse().getContentAsString()).path("data");
        volunteerToken = volNode.path("token").asText();
        volunteerUserId = volNode.path("user").path("id").asInt();
    }

    @Test
    void shouldEnforceRoleAccessAndRunFullReliefWorkflow() throws Exception {
        // Volunteer cannot create disaster
        mockMvc.perform(post("/api/disasters")
                        .header("Authorization", "Bearer " + volunteerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Cyclone","disasterType":"Cyclone","severity":"CRITICAL","startDate":"2026-12-01","location":"Coast"}
                                """))
                .andExpect(status().isForbidden());

        // Admin creates disaster
        MvcResult disasterRes = mockMvc.perform(post("/api/disasters")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Coastal Cyclone 2026","disasterType":"Cyclone","severity":"CRITICAL","startDate":"2026-12-01","location":"Chennai","description":"Severe flooding"}
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        int disasterId = objectMapper.readTree(disasterRes.getResponse().getContentAsString()).path("data").path("id").asInt();

        // Coordinator creates affected area -> automatic priority scoring
        MvcResult areaRes = mockMvc.perform(post("/api/areas")
                        .header("Authorization", "Bearer " + coordToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"disasterId":%d,"areaName":"Zone A","location":"Chennai North","populationAffected":12000,"severityScore":9,"urgencyScore":9,"requiredSupport":"Medical, Food, Water"}
                                """.formatted(disasterId)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.priorityLevel").value("CRITICAL"))
                .andReturn();
        int areaId = objectMapper.readTree(areaRes.getResponse().getContentAsString()).path("data").path("id").asInt();

        // Admin verifies volunteer
        MvcResult volsRes = mockMvc.perform(get("/api/volunteers").header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andReturn();
        int profileId = objectMapper.readTree(volsRes.getResponse().getContentAsString()).path("data").get(0).path("id").asInt();

        mockMvc.perform(patch("/api/volunteers/" + profileId + "/verify")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"verificationStatus\":\"VERIFIED\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.verificationStatus").value("VERIFIED"));

        // Coordinator creates task and checks volunteer matching
        MvcResult taskRes = mockMvc.perform(post("/api/tasks")
                        .header("Authorization", "Bearer " + coordToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"areaId":%d,"title":"Emergency Medical Camp","description":"First aid camp","requiredSkill":"First Aid","priority":"CRITICAL","volunteersNeeded":2}
                                """.formatted(areaId)))
                .andExpect(status().isCreated())
                .andReturn();
        int taskId = objectMapper.readTree(taskRes.getResponse().getContentAsString()).path("data").path("id").asInt();

        mockMvc.perform(get("/api/volunteers/match?skill=First%20Aid")
                        .header("Authorization", "Bearer " + coordToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].userId").value(volunteerUserId));

        // Assign -> Accept -> In Progress -> Complete -> Verify
        MvcResult assignRes = mockMvc.perform(post("/api/assignments/assign")
                        .header("Authorization", "Bearer " + coordToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"taskId\":%d,\"volunteerUserId\":%d}".formatted(taskId, volunteerUserId)))
                .andExpect(status().isCreated())
                .andReturn();
        int assignmentId = objectMapper.readTree(assignRes.getResponse().getContentAsString()).path("data").path("id").asInt();

        mockMvc.perform(patch("/api/assignments/" + assignmentId + "/progress")
                        .header("Authorization", "Bearer " + volunteerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"ACCEPTED\",\"progressPercent\":10,\"progressNotes\":\"En route\"}"))
                .andExpect(status().isOk());

        mockMvc.perform(patch("/api/assignments/" + assignmentId + "/progress")
                        .header("Authorization", "Bearer " + volunteerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"IN_PROGRESS\",\"progressPercent\":60,\"progressNotes\":\"Camp active\"}"))
                .andExpect(status().isOk());

        mockMvc.perform(patch("/api/assignments/" + assignmentId + "/progress")
                        .header("Authorization", "Bearer " + volunteerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"COMPLETED\",\"progressPercent\":100,\"progressNotes\":\"Completed\"}"))
                .andExpect(status().isOk());

        mockMvc.perform(patch("/api/tasks/" + taskId + "/verify")
                        .header("Authorization", "Bearer " + coordToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("VERIFIED"));

        // Resource creation & allocation
        MvcResult resCreated = mockMvc.perform(post("/api/resources")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"name":"Water Kits","category":"Water","quantityAvailable":100,"unit":"boxes","minimumThreshold":25,"storageLocation":"Central Hub"}
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        int resourceId = objectMapper.readTree(resCreated.getResponse().getContentAsString()).path("data").path("id").asInt();

        mockMvc.perform(post("/api/allocations")
                        .header("Authorization", "Bearer " + coordToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"areaId":%d,"resourceId":%d,"quantityRequested":80,"allocateImmediately":true,"notes":"Urgent dispatch"}
                                """.formatted(areaId, resourceId)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.status").value("ALLOCATED"));

        // SOS trigger & resolve
        MvcResult sosRes = mockMvc.perform(post("/api/sos")
                        .header("Authorization", "Bearer " + volunteerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"areaId":%d,"location":"Zone A Bridge","severity":"CRITICAL","message":"Road flooded, need boat support"}
                                """.formatted(areaId)))
                .andExpect(status().isCreated())
                .andReturn();
        int sosId = objectMapper.readTree(sosRes.getResponse().getContentAsString()).path("data").path("id").asInt();

        mockMvc.perform(patch("/api/sos/" + sosId + "/status")
                        .header("Authorization", "Bearer " + coordToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"RESOLVED\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("RESOLVED"));

        // Reports summary
        mockMvc.perform(get("/api/reports/summary")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.completedOrVerifiedTasks").value(1))
                .andExpect(jsonPath("$.data.lowOrDepletedResources").value(1));
    }
}
