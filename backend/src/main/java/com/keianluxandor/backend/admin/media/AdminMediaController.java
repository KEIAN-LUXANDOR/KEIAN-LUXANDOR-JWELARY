package com.keianluxandor.backend.admin.media;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.keianluxandor.backend.media.MediaService;

/** Uploads from the admin panel. Signed-in admins only (SecurityConfig: /api/admin/**). */
@RestController
@RequestMapping("/api/admin/media")
public class AdminMediaController {

    private final MediaService service;

    public AdminMediaController(MediaService service) {
        this.service = service;
    }

    /** POST multipart/form-data with one "file" and, for product photos, "name" (the style number) → { url: "/media/….webp", mediaType, contentType, size }. */
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<MediaService.Uploaded> upload(
            @RequestParam("file") MultipartFile file,
            @RequestParam(name = "name", required = false) String name) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.upload(file, name));
    }
}
