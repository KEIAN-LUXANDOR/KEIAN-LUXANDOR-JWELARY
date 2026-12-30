package com.keianluxandor.backend.security;

import java.time.Duration;
import java.time.Instant;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicReference;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

/**
 * Stops password guessing: after 5 wrong passwords for one account, sign-in to it waits 15 minutes.
 * Use: attempt(key) BEFORE checking the password (so many tries at the same moment also count), success(key) after a right one.
 * Unknown emails are counted the same way, so the answer never shows whether an account exists.
 * Kept in memory: a restart clears it. With more than one backend server, move it to a shared store.
 */
@Component
public class LoginLimiter {

    private static final int MAX_ATTEMPTS = 5;
    private static final Duration WAIT = Duration.ofMinutes(15);
    private static final int CLEAN_ABOVE = 10_000;

    private record Attempts(int count, Instant until) {
    }

    private final ConcurrentHashMap<String, Attempts> attempts = new ConcurrentHashMap<>();

    /** Counts one try, or answers 429 when there were too many. Tries while waiting don't make the wait longer. */
    public void attempt(String key) {
        Instant now = Instant.now();
        if (attempts.size() > CLEAN_ABOVE) {
            attempts.values().removeIf(a -> !a.until().isAfter(now));
        }
        AtomicReference<Instant> blockedUntil = new AtomicReference<>();
        attempts.compute(key, (k, old) -> {
            if (old == null || !old.until().isAfter(now)) {
                return new Attempts(1, now.plus(WAIT));
            }
            if (old.count() >= MAX_ATTEMPTS) {
                blockedUntil.set(old.until());
                return old;
            }
            return new Attempts(old.count() + 1, now.plus(WAIT));
        });
        if (blockedUntil.get() != null) {
            long minutes = Math.max(1, (Duration.between(now, blockedUntil.get()).toSeconds() + 59) / 60);
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS,
                    "Too many wrong passwords. Please try again in " + minutes + (minutes == 1 ? " minute." : " minutes."));
        }
    }

    /** Right password, or the password was reset: start counting again from zero. */
    public void success(String key) {
        attempts.remove(key);
    }
}
