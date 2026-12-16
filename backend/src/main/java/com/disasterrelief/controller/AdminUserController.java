package com.disasterrelief.controller;

import com.disasterrelief.dto.ApiResponse;
import com.disasterrelief.dto.RegisterRequest;
import com.disasterrelief.dto.UpdateUserRoleRequest;
import com.disasterrelief.dto.UpdateUserStatusRequest;
import com.disasterrelief.dto.UserResponse;
import com.disasterrelief.enums.Role;
import com.disasterrelief.enums.UserStatus;
import com.disasterrelief.service.UserManagementService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/users")
@PreAuthorize("hasRole('ADMIN')")
public class AdminUserController {

    private final UserManagementService userManagementService;

    public AdminUserController(UserManagementService userManagementService) {
        this.userManagementService = userManagementService;
    }

    @GetMapping
    public ApiResponse<List<UserResponse>> listUsers(
            @RequestParam(required = false) Role role,
            @RequestParam(required = false) UserStatus status,
            @RequestParam(required = false) String search) {
        return ApiResponse.ok("Users retrieved.", userManagementService.listUsers(role, status, search));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<UserResponse>> createUser(@Valid @RequestBody RegisterRequest request) {
        UserResponse created = userManagementService.createUser(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("User created successfully.", created));
    }

    @PatchMapping("/{id}/status")
    public ApiResponse<UserResponse> updateStatus(
            @PathVariable Integer id,
            @Valid @RequestBody UpdateUserStatusRequest request) {
        return ApiResponse.ok("User status updated.", userManagementService.updateStatus(id, request));
    }

    @PatchMapping("/{id}/role")
    public ApiResponse<UserResponse> updateRole(
            @PathVariable Integer id,
            @Valid @RequestBody UpdateUserRoleRequest request) {
        return ApiResponse.ok("User role updated.", userManagementService.updateRole(id, request));
    }
}
