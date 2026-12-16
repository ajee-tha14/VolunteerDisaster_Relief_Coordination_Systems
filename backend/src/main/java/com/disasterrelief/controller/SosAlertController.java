package com.disasterrelief.controller;

import com.disasterrelief.dto.ApiResponse;
import com.disasterrelief.dto.SosAlertRequest;
import com.disasterrelief.dto.SosAlertResponse;
import com.disasterrelief.dto.SosStatusRequest;
import com.disasterrelief.security.CustomUserDetails;
import com.disasterrelief.service.SosAlertService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/sos")
public class SosAlertController {

    private final SosAlertService sosAlertService;

    public SosAlertController(SosAlertService sosAlertService) {
        this.sosAlertService = sosAlertService;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'RELIEF_COORDINATOR')")
    public ApiResponse<List<SosAlertResponse>> listAll() {
        return ApiResponse.ok("SOS alerts retrieved.", sosAlertService.listAll());
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('VOLUNTEER')")
    public ApiResponse<List<SosAlertResponse>> listMine(@AuthenticationPrincipal CustomUserDetails principal) {
        return ApiResponse.ok("My SOS alerts retrieved.", sosAlertService.listMine(principal.getUserId()));
    }

    @PostMapping
    @PreAuthorize("hasRole('VOLUNTEER')")
    public ResponseEntity<ApiResponse<SosAlertResponse>> trigger(
            @AuthenticationPrincipal CustomUserDetails principal,
            @Valid @RequestBody SosAlertRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("SOS alert sent to emergency coordinators.",
                        sosAlertService.triggerSos(principal.getUserId(), request)));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'RELIEF_COORDINATOR')")
    public ApiResponse<SosAlertResponse> updateStatus(
            @PathVariable Integer id,
            @AuthenticationPrincipal CustomUserDetails principal,
            @Valid @RequestBody SosStatusRequest request) {
        return ApiResponse.ok("SOS alert status updated.",
                sosAlertService.updateStatus(id, principal.getUserId(), request));
    }
}
