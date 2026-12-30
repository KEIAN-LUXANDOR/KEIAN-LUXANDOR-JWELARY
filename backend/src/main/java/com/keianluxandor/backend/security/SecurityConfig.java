
package com.keianluxandor.backend.security;

import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;

@Configuration
@EnableConfigurationProperties(SecurityProperties.class)
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    public SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http)
            throws Exception {

        http
                .csrf(AbstractHttpConfigurer::disable)

                .sessionManagement(session -> session
                        .sessionCreationPolicy(SessionCreationPolicy.STATELESS)
                )

                .exceptionHandling(exception -> exception
                        .authenticationEntryPoint(
                                new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)
                        )
                )

                .authorizeHttpRequests(authorize -> authorize

                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                        .requestMatchers("/api/auth/login").permitAll()

                        .requestMatchers("/api/auth/me").hasRole("ADMIN")

                        // Customer accounts: sign-up / sign-in are open, everything under /me needs a customer token.
                        .requestMatchers(HttpMethod.POST, "/api/customers/auth/register", "/api/customers/auth/login",
                                "/api/customers/auth/forgot-password", "/api/customers/auth/reset-password").permitAll()
                        .requestMatchers("/api/customers/me", "/api/customers/me/**").hasRole("CUSTOMER")

                        // Checkout: guests and signed-in customers can place an order.
                        .requestMatchers(HttpMethod.POST, "/api/orders").permitAll()

                        .requestMatchers(
                                "/api/products",
                                "/api/products/**"
                        ).permitAll()

                        .requestMatchers("/api/settings/public", "/api/settings/shipping", "/api/settings/home-page", "/api/settings/site-images").permitAll()

                        .requestMatchers(HttpMethod.GET, "/api/banners").permitAll()

                        // Collections and menus for the website (read only).
                        .requestMatchers(HttpMethod.GET, "/api/collections", "/api/collections/**", "/api/menus/**").permitAll()

                        // Admin only. A customer token is never enough (it has ROLE_CUSTOMER, not ROLE_ADMIN).
                        .requestMatchers("/api/admin/**").hasRole("ADMIN")

                        .requestMatchers("/api/customers/**", "/api/orders/**").denyAll()

                        .anyRequest().permitAll()
                )

                .addFilterBefore(
                        jwtAuthenticationFilter,
                        UsernamePasswordAuthenticationFilter.class
                );

        return http.build();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
