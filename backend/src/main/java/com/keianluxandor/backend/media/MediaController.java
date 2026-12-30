package com.keianluxandor.backend.media;

import java.time.Duration;

import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

/** Uploaded photos and videos for the website (open to everyone). Videos can be read in parts, so seeking works. */
@RestController
public class MediaController {

    private final MediaService service;

    public MediaController(MediaService service) {
        this.service = service;
    }

    /** GET /media/{name}. Names are never reused, so browsers may keep the file for a year. */
    @GetMapping("/media/{name}")
    public ResponseEntity<Resource> get(@PathVariable String name) {
        MediaService.Stored file = service.find(name)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "File not found"));
        return ResponseEntity.ok()
                .contentType(org.springframework.http.MediaType.parseMediaType(file.type().contentType()))
                .cacheControl(CacheControl.maxAge(Duration.ofDays(365)).cachePublic().immutable())
                .header("X-Content-Type-Options", "nosniff")
                .body(file.resource());
    }
}
