
package com.keianluxandor.backend.auth;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;

import com.keianluxandor.backend.security.JwtService;

@SpringBootTest
@AutoConfigureMockMvc
class AdminAuthenticationIntegrationTests {

    private static final String TEST_EMAIL =
            "test-admin@keianluxandor.local";

    private static final String TEST_PASSWORD =
            "TestOnly-Password-2026!";

    private static final String TEST_PASSWORD_HASH =
            new BCryptPasswordEncoder().encode(TEST_PASSWORD);

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JwtService jwtService;

    @DynamicPropertySource
    static void authenticationProperties(DynamicPropertyRegistry registry) {

        registry.add(
                "app.security.admin.email",
                () -> TEST_EMAIL
        );

        registry.add(
                "app.security.admin.password-hash",
                () -> TEST_PASSWORD_HASH
        );
    }

    @Test
    void loginWithCorrectCredentialsReturnsAccessToken() throws Exception {

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                    "email": "test-admin@keianluxandor.local",
                                    "password": "TestOnly-Password-2026!"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accessToken").isNotEmpty())
                .andExpect(jsonPath("$.tokenType").value("Bearer"))
                .andExpect(jsonPath("$.expiresIn").value(3600));
    }

    @Test
    void loginWithIncorrectPasswordReturnsUnauthorized() throws Exception {

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                    "email": "test-admin@keianluxandor.local",
                                    "password": "Incorrect-Password"
                                }
                                """))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void adminEndpointWithoutTokenReturnsUnauthorized() throws Exception {

        mockMvc.perform(get("/api/admin/products"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void adminEndpointWithValidTokenAllowsAccess() throws Exception {

        String token = jwtService.generateToken(TEST_EMAIL);

        mockMvc.perform(get("/api/admin/products")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());
    }

    @Test
    void adminEndpointRejectsTokenForAnotherEmail() throws Exception {

        String token = jwtService.generateToken(
                "another-user@keianluxandor.local"
        );

        mockMvc.perform(get("/api/admin/products")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void customerProductEndpointRemainsPublic() throws Exception {

        mockMvc.perform(get("/api/products"))
                .andExpect(status().isOk());
    }

    @Test
    void adminEndpointRejectsMalformedToken() throws Exception {

        mockMvc.perform(get("/api/admin/products")
                        .header("Authorization", "Bearer invalid-token"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void adminEndpointRejectsExpiredToken() throws Exception {

        String expiredToken = io.jsonwebtoken.Jwts.builder()
                .subject(TEST_EMAIL)
                .issuedAt(new java.util.Date(
                        System.currentTimeMillis() - 7200000
                ))
                .expiration(new java.util.Date(
                        System.currentTimeMillis() - 3600000
                ))
                .signWith(
                        io.jsonwebtoken.security.Keys.hmacShaKeyFor(
                                io.jsonwebtoken.io.Decoders.BASE64.decode(
                                        "VGhpc0lzQVRlc3RPbmx5S2V5Rm9yS3VpZWFuTHV4YW5kb3I="
                                )
                        )
                )
                .compact();

        mockMvc.perform(get("/api/admin/products")
                        .header("Authorization", "Bearer " + expiredToken))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void currentAdminWithoutTokenReturnsUnauthorized() throws Exception {

        mockMvc.perform(get("/api/auth/me"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void currentAdminWithValidTokenReturnsAdminIdentity() throws Exception {

        String token = jwtService.generateToken(TEST_EMAIL);

        mockMvc.perform(get("/api/auth/me")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value(TEST_EMAIL))
                .andExpect(jsonPath("$.role").value("ADMIN"));
    }
}
