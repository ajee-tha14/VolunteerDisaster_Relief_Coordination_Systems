package com.disasterrelief.controller;

import com.disasterrelief.dto.ApiResponse;
import com.disasterrelief.dto.VolunteerProfileResponse;
import com.disasterrelief.dto.VolunteerProfileUpdateRequest;
import com.disasterrelief.dto.VolunteerVerificationRequest;
import com.disasterrelief.enums.VerificationStatus;
import com.disasterrelief.enums.VolunteerAvailability;
import com.disasterrelief.security.CustomUserDetails;
import com.disasterrelief.service.VolunteerService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/volunteers")
public class VolunteerController {

    private final VolunteerService volunteerService;

    public VolunteerController(VolunteerService volunteerService) {
        this.volunteerService = volunteerService;
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('VOLUNTEER')")
    public ApiResponse<VolunteerProfileResponse> getMyProfile(@AuthenticationPrincipal CustomUserDetails principal) {
        return ApiResponse.ok("Volunteer profile retrieved.",
                volunteerService.getOrCreateMyProfile(principal.getUserId()));
    }

    @PutMapping("/me")
    @PreAuthorize("hasRole('VOLUNTEER')")
    public ApiResponse<VolunteerProfileResponse> updateMyProfile(
            @AuthenticationPrincipal CustomUserDetails principal,
            @Valid @RequestBody VolunteerProfileUpdateRequest request) {
        return ApiResponse.ok("Volunteer profile saved.",
                volunteerService.updateMyProfile(principal.getUserId(), request));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'RELIEF_COORDINATOR')")
    public ApiResponse<List<VolunteerProfileResponse>> listVolunteers(
            @RequestParam(required = false) VerificationStatus verificationStatus,
            @RequestParam(required = false) VolunteerAvailability availability,
            @RequestParam(required = false) String skill,
            @RequestParam(required = false) String search) {
        return ApiResponse.ok("Volunteers retrieved.",
                volunteerService.listVolunteers(verificationStatus, availability, skill, search));
    }

    @PatchMapping("/{id}/verify")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<VolunteerProfileResponse> verifyVolunteer(
            @PathVariable Integer id,
            @Valid @RequestBody VolunteerVerificationRequest request) {
        return ApiResponse.ok("Volunteer verification updated.",
                volunteerService.verifyVolunteer(id, request));
    }

    @GetMapping("/match")
    @PreAuthorize("hasAnyRole('ADMIN', 'RELIEF_COORDINATOR')")
    public ApiResponse<List<VolunteerProfileResponse>> matchVolunteers(
            @RequestParam(required = false) String skill,
            @RequestParam(required = false) String location,
            @RequestParam(defaultValue = "false") boolean includeUnverified) {
        return ApiResponse.ok("Matched volunteers retrieved.",
                volunteerService.matchVolunteers(skill, location, includeUnverified));
    }
}
