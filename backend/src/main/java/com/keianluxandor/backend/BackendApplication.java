
package com.keianluxandor.backend;

import java.util.TimeZone;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;

@SpringBootApplication
public class BackendApplication {

    // Set UTC as soon as this class is loaded.
    // This also applies when Spring Boot starts through tests.
    static {
        TimeZone.setDefault(TimeZone.getTimeZone("UTC"));
    }

    public static void main(String[] args) {
        SpringApplication.run(BackendApplication.class, args);
    }

    // Prevent Spring Security from creating its unused generated default user.
    // Administrator login is handled by our AdminAuthService.
    @Bean
    public UserDetailsService userDetailsService() {
        return username -> {
            throw new UsernameNotFoundException(
                    "No UserDetails account is configured."
            );
        };
    }
}
