package com.keianluxandor.backend.admin.menu;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.keianluxandor.backend.menu.MenuService;

import tools.jackson.databind.JsonNode;

/** Admin -> Menus: the main menu and the footer. Signed-in admins only (SecurityConfig: /api/admin/**). */
@RestController
@RequestMapping("/api/admin/menus")
public class AdminMenuController {

    /** Body of PUT: { "items": [ … ] }. */
    public record MenuBody(JsonNode items) {
    }

    private final MenuService service;

    public AdminMenuController(MenuService service) {
        this.service = service;
    }

    /** 404 = nothing saved yet (the admin screen then starts from the website's built-in menu). */
    @GetMapping("/{key}")
    public MenuService.SavedMenu get(@PathVariable String key) {
        return service.find(key).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "No saved menu"));
    }

    @PutMapping("/{key}")
    public MenuService.SavedMenu save(@PathVariable String key, @RequestBody MenuBody body) {
        return service.save(key, body == null ? null : body.items());
    }

    /** Back to the built-in menu. */
    @DeleteMapping("/{key}")
    public ResponseEntity<Void> reset(@PathVariable String key) {
        service.reset(key);
        return ResponseEntity.noContent().build();
    }
}
