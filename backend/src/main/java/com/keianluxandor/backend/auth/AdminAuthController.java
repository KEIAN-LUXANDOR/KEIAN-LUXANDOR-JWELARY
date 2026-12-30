
package com.keianluxandor.backend.auth;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AdminAuthController {

    private final AdminAuthService adminAuthService;

    public AdminAuthController(AdminAuthService adminAuthService) {
        this.adminAuthService = adminAuthService;
    }

    @PostMapping("/login")
    @ResponseStatus(HttpStatus.OK)
    public AdminLoginResponse login(
            @Valid @RequestBody AdminLoginRequest request
    ) {
        return adminAuthService.login(request);
    }

    @GetMapping("/me")
    public AdminSessionResponse currentAdmin(
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        return new AdminSessionResponse(
                userDetails.getUsername(),
                "ADMIN"
        );
    }
}
