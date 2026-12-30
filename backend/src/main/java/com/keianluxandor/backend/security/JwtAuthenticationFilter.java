
package com.keianluxandor.backend.security;

import java.io.IOException;
import java.util.Locale;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final SecurityProperties securityProperties;
    private final com.keianluxandor.backend.customer.CustomerRepository customers;

    public JwtAuthenticationFilter(
            JwtService jwtService,
            SecurityProperties securityProperties,
            com.keianluxandor.backend.customer.CustomerRepository customers
    ) {
        this.jwtService = jwtService;
        this.securityProperties = securityProperties;
        this.customers = customers;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {

        String authorizationHeader = request.getHeader(
                HttpHeaders.AUTHORIZATION
        );

        if (authorizationHeader == null
                || !authorizationHeader.startsWith("Bearer ")) {

            filterChain.doFilter(request, response);
            return;
        }

        String token = authorizationHeader.substring(7).trim();

        if (token.isEmpty()
                || SecurityContextHolder.getContext().getAuthentication() != null) {

            filterChain.doFilter(request, response);
            return;
        }

        try {
            // Customer token (role CUSTOMER): principal "customer:{id}", authority ROLE_CUSTOMER.
            // Only while the account exists, isn't blocked and the password hasn't changed since the token was made.
            JwtService.CustomerClaims claims = jwtService.customerClaimsFrom(token);
            if (claims != null) {
                boolean valid = customers.findById(claims.customerId())
                        .filter(c -> !c.isBlocked() && c.getPasswordVersion() == claims.passwordVersion())
                        .isPresent();
                if (!valid) {
                    filterChain.doFilter(request, response);
                    return;
                }
                Long customerId = claims.customerId();
                UserDetails customer = User.withUsername("customer:" + customerId)
                        .password("")
                        .authorities("ROLE_CUSTOMER")
                        .build();
                UsernamePasswordAuthenticationToken authentication =
                        new UsernamePasswordAuthenticationToken(customer, null, customer.getAuthorities());
                authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                SecurityContextHolder.getContext().setAuthentication(authentication);
                filterChain.doFilter(request, response);
                return;
            }

            SecurityProperties.Admin admin = securityProperties.admin();

            if (admin == null
                    || admin.email() == null
                    || admin.email().isBlank()) {

                filterChain.doFilter(request, response);
                return;
            }

            String expectedEmail = admin.email()
                    .trim()
                    .toLowerCase(Locale.ROOT);

            if (jwtService.isTokenValid(token, expectedEmail)) {

                UserDetails userDetails = User.withUsername(expectedEmail)
                        .password("")
                        .authorities("ROLE_ADMIN")
                        .build();

                UsernamePasswordAuthenticationToken authentication =
                        new UsernamePasswordAuthenticationToken(
                                userDetails,
                                null,
                                userDetails.getAuthorities()
                        );

                authentication.setDetails(
                        new WebAuthenticationDetailsSource()
                                .buildDetails(request)
                );

                SecurityContextHolder.getContext()
                        .setAuthentication(authentication);
            }

        } catch (RuntimeException exception) {
            SecurityContextHolder.clearContext();
        }

        filterChain.doFilter(request, response);
    }
}
