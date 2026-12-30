package com.keianluxandor.backend.menu;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

/** The website's saved menus (open to everyone). 404 = nothing saved, use the built-in menu. */
@RestController
@RequestMapping("/api/menus")
public class MenuController {

    private final MenuService service;

    public MenuController(MenuService service) {
        this.service = service;
    }

    /** GET /api/menus/main or /api/menus/footer */
    @GetMapping("/{key}")
    public MenuService.SavedMenu get(@PathVariable String key) {
        return service.find(key).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "No saved menu"));
    }
}
