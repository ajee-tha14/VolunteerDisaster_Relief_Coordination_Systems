package com.disasterrelief.controller;

import com.disasterrelief.dto.ApiResponse;
import com.disasterrelief.dto.DisasterRequest;
import com.disasterrelief.dto.DisasterResponse;
import com.disasterrelief.enums.DisasterStatus;
import com.disasterrelief.enums.Severity;
import com.disasterrelief.service.DisasterService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/disasters")
public class DisasterController {

    private final DisasterService disasterService;

    public DisasterController(DisasterService disasterService) {
        this.disasterService = disasterService;
    }

    @GetMapping
    public ApiResponse<List<DisasterResponse>> list(
            @RequestParam(required = false) DisasterStatus status,
            @RequestParam(required = false) Severity severity,
            @RequestParam(required = false) String search) {
        return ApiResponse.ok("Disasters retrieved.", disasterService.list(status, severity, search));
    }

    @GetMapping("/{id}")
    public ApiResponse<DisasterResponse> getById(@PathVariable Integer id) {
        return ApiResponse.ok("Disaster retrieved.", disasterService.getById(id));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<DisasterResponse>> create(@Valid @RequestBody DisasterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Disaster created.", disasterService.create(request)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<DisasterResponse> update(
            @PathVariable Integer id,
            @Valid @RequestBody DisasterRequest request) {
        return ApiResponse.ok("Disaster updated.", disasterService.update(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> delete(@PathVariable Integer id) {
        disasterService.delete(id);
        return ApiResponse.ok("Disaster deleted.", null);
    }
}
