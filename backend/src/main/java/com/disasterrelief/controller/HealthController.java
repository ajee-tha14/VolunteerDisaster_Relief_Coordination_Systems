package com.disasterrelief.controller;

import com.disasterrelief.dto.ApiResponse;
import java.util.Map;
import javax.sql.DataSource;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/health")
public class HealthController {

    private final DataSource dataSource;

    public HealthController(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    @GetMapping
    public ApiResponse<Map<String, Object>> health() {
        boolean dbUp;
        try (var conn = dataSource.getConnection()) {
            dbUp = conn.isValid(2);
        } catch (Exception ex) {
            dbUp = false;
        }
        return ApiResponse.ok("Service status retrieved.", Map.of(
                "status", dbUp ? "UP" : "DEGRADED",
                "database", dbUp ? "CONNECTED" : "UNAVAILABLE"
        ));
    }
}
