package com.keianluxandor.backend.common;

/**
 * Links staff type in the admin (menus, collection pictures). Only addresses on this website
 * ("/rings", "/collections/gifts") or secure web addresses ("https://…") are accepted — never
 * "javascript:", "data:" or "//other-site".
 */
public final class SafeLinks {

    private SafeLinks() {
    }

    public static boolean isSafe(String link) {
        if (link == null || link.isBlank() || link.length() > 500) {
            return false;
        }
        String l = link.trim();
        if (l.chars().anyMatch(c -> c < 32 || c == '\\' || c == '"' || c == '<' || c == '>')) {
            return false;
        }
        return (l.startsWith("/") && !l.startsWith("//")) || l.startsWith("https://");
    }
}
