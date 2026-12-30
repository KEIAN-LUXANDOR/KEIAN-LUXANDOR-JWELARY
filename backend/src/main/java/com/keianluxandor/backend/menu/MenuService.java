package com.keianluxandor.backend.menu;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.regex.Pattern;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.keianluxandor.backend.common.SafeLinks;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

/**
 * The website's menus (table site_menus, V012), edited in Admin -> Menus.
 *   main   → top menu and phone menu: [{ id, label, to, intro, columns: [{ title, links: [...] }], explore, feature }]
 *   footer → footer columns:          [{ title, links: [{ label, to | href | action, icon }] }]
 * No saved row = the website uses its built-in menu. Everything saved is checked first: known fields only,
 * short texts, and links that stay on this website or use https / tel / mailto.
 */
@Service
@Transactional(readOnly = true)
public class MenuService {

    public static final Set<String> KEYS = Set.of("main", "footer");

    /** A saved menu: its items (JSON array) and when it was saved. */
    public record SavedMenu(String key, JsonNode items, OffsetDateTime updatedAt) {
    }

    private static final int MAX_BYTES = 64 * 1024;
    private static final int MAX_TEXT = 300;
    private static final int MAX_DEPTH = 6;
    private static final Map<String, Integer> MAX_ITEMS = Map.of("main", 12, "footer", 8);
    private static final int MAX_ARRAY = 60;

    private static final Set<String> FIELDS = Set.of(
            "id", "label", "to", "title", "text", "intro", "columns", "links", "wide", "grid", "strong",
            "swatch", "shape", "thumb", "explore", "feature", "cta", "tone", "image", "href", "action", "icon");
    private static final Set<String> TONES = Set.of("cream", "gold", "rose", "silver", "blush");
    private static final Set<String> ACTIONS = Set.of("chat", "appointment", "search");
    private static final Pattern SWATCH = Pattern.compile("^(#[0-9a-fA-F]{3,8}|var\\(--[a-z0-9-]{1,40}\\))$");
    private static final Pattern WORD = Pattern.compile("^[a-zA-Z0-9-]{1,40}$");
    private static final Pattern HREF = Pattern.compile("^(tel:\\+?[0-9 ()-]{3,30}|mailto:[^\\s\"<>\\\\]{3,200})$");

    private final ObjectMapper mapper;

    @PersistenceContext
    private EntityManager em;

    public MenuService(ObjectMapper mapper) {
        this.mapper = mapper;
    }

    @SuppressWarnings("unchecked")
    public Optional<SavedMenu> find(String key) {
        checkKey(key);
        List<Object[]> rows = em.createNativeQuery("SELECT items::text, updated_at FROM site_menus WHERE menu_key = :key")
                .setParameter("key", key).getResultList();
        if (rows.isEmpty()) {
            return Optional.empty();
        }
        Object[] row = rows.get(0);
        return Optional.of(new SavedMenu(key, mapper.readTree((String) row[0]), toOffset(row[1])));
    }

    @Transactional
    public SavedMenu save(String key, JsonNode items) {
        checkKey(key);
        validate(key, items);
        String json = items.toString();
        if (json.getBytes(java.nio.charset.StandardCharsets.UTF_8).length > MAX_BYTES) {
            throw bad("The menu is too large (more than 64 KB).");
        }
        em.createNativeQuery("INSERT INTO site_menus (menu_key, items, updated_at) VALUES (:key, CAST(:items AS jsonb), now()) "
                + "ON CONFLICT (menu_key) DO UPDATE SET items = EXCLUDED.items, updated_at = now()")
                .setParameter("key", key).setParameter("items", json).executeUpdate();
        return find(key).orElseThrow();
    }

    /** Back to the website's built-in menu. */
    @Transactional
    public void reset(String key) {
        checkKey(key);
        em.createNativeQuery("DELETE FROM site_menus WHERE menu_key = :key").setParameter("key", key).executeUpdate();
    }

    // ---------- checks ----------

    private void checkKey(String key) {
        if (!KEYS.contains(key)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Unknown menu: " + key);
        }
    }

    private void validate(String key, JsonNode items) {
        if (items == null || !items.isArray()) {
            throw bad("The menu must be a list.");
        }
        if (items.size() > MAX_ITEMS.get(key)) {
            throw bad("At most " + MAX_ITEMS.get(key) + " " + ("main".equals(key) ? "top menus" : "footer columns") + ".");
        }
        for (JsonNode item : items) {
            if (!item.isObject()) {
                throw bad("Every menu entry must be an object.");
            }
            String label = "main".equals(key) ? "label" : "title";
            if (!item.hasNonNull(label) || item.get(label).asString().isBlank()) {
                throw bad("main".equals(key) ? "Every top menu needs a name." : "Every footer column needs a title.");
            }
            if ("main".equals(key) && (!item.hasNonNull("to") || item.get("to").asString().isBlank())) {
                throw bad("Top menu \"" + item.get("label").asString() + "\" needs a link.");
            }
            check(item, 1, item.has("label") ? item.get("label").asString() : item.get("title").asString());
        }
    }

    private void check(JsonNode node, int depth, String where) {
        if (depth > MAX_DEPTH) {
            throw bad("The menu is nested too deeply.");
        }
        if (node.isArray()) {
            if (node.size() > MAX_ARRAY) {
                throw bad("Too many entries in \"" + where + "\" (at most " + MAX_ARRAY + ").");
            }
            for (JsonNode child : node) {
                if (!child.isObject()) {
                    throw bad("Unexpected value in \"" + where + "\".");
                }
                check(child, depth + 1, where);
            }
            return;
        }
        for (Map.Entry<String, JsonNode> field : node.properties()) {
            String name = field.getKey();
            JsonNode value = field.getValue();
            if (!FIELDS.contains(name)) {
                throw bad("Unknown field \"" + name + "\" in \"" + where + "\".");
            }
            if (value.isNull()) {
                continue;
            }
            if (value.isBoolean()) {
                continue;
            }
            if (value.isObject() || value.isArray()) {
                check(value, depth + 1, node.has("label") ? node.get("label").asString() : where);
                continue;
            }
            if (!value.isString()) {
                throw bad("Unexpected value for \"" + name + "\" in \"" + where + "\".");
            }
            String text = value.asString();
            if (text.length() > MAX_TEXT) {
                throw bad("\"" + name + "\" is too long in \"" + where + "\" (at most " + MAX_TEXT + " characters).");
            }
            String label = node.has("label") ? node.get("label").asString() : where;
            switch (name) {
                case "to", "image" -> {
                    if (!SafeLinks.isSafe(text)) {
                        throw bad("The link for \"" + label + "\" must start with / (a page on this website) or https://");
                    }
                }
                case "href" -> {
                    if (!HREF.matcher(text).matches() && !SafeLinks.isSafe(text)) {
                        throw bad("The link for \"" + label + "\" must be a phone (tel:), email (mailto:) or https:// address.");
                    }
                }
                case "swatch" -> {
                    if (!SWATCH.matcher(text).matches()) {
                        throw bad("The colour for \"" + label + "\" must look like #c9a227.");
                    }
                }
                case "tone" -> {
                    if (!TONES.contains(text)) {
                        throw bad("Unknown picture colour \"" + text + "\".");
                    }
                }
                case "action" -> {
                    if (!ACTIONS.contains(text)) {
                        throw bad("Unknown action \"" + text + "\".");
                    }
                }
                case "shape", "icon", "id" -> {
                    if (!WORD.matcher(text).matches()) {
                        throw bad("\"" + name + "\" can only use letters, numbers and dashes (\"" + label + "\").");
                    }
                }
                default -> {
                    // label, title, text, cta: plain text, shown escaped by the website
                }
            }
        }
    }

    private static OffsetDateTime toOffset(Object value) {
        if (value instanceof OffsetDateTime o) {
            return o;
        }
        if (value instanceof java.time.Instant i) {
            return i.atOffset(java.time.ZoneOffset.UTC);
        }
        if (value instanceof java.sql.Timestamp t) {
            return t.toInstant().atOffset(java.time.ZoneOffset.UTC);
        }
        return null;
    }

    private static ResponseStatusException bad(String message) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
    }
}
