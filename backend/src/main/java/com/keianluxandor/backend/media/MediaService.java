package com.keianluxandor.backend.media;

import java.io.IOException;
import java.io.InputStream;
import java.util.Optional;
import java.util.UUID;
import java.util.regex.Pattern;

import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

/** Checks and stores uploads from the admin, and finds them again for the website. */
@Service
public class MediaService {

    static final long MAX_IMAGE_BYTES = 15L * 1024 * 1024;
    static final long MAX_VIDEO_BYTES = 100L * 1024 * 1024;

    private static final Pattern NAME = Pattern.compile("^[A-Za-z0-9]+(-[A-Za-z0-9]+)*\\.(jpg|png|webp|mp4|webm)$");

    /** An uploaded file: its website address, IMAGE or VIDEO, type and size in bytes. */
    public record Uploaded(String url, String mediaType, String contentType, long size) {
    }

    /** A stored file with its type, ready to send. */
    public record Stored(Resource resource, MediaType type) {
    }

    /** Longest product number used in a file name. */
    private static final int MAX_LABEL = 80;

    private final MediaStorage storage;

    public MediaService(MediaStorage storage) {
        this.storage = storage;
    }

    /**
     * Stores a photo or video. With a label (a product's style number) the files are numbered:
     * KL-RNG-101-1.webp, KL-RNG-101-2.webp … Without one the name is random.
     */
    public Uploaded upload(MultipartFile file, String label) {
        if (file == null || file.isEmpty()) {
            throw error(HttpStatus.BAD_REQUEST, "Choose a photo or video to upload.");
        }
        try {
            byte[] header;
            try (InputStream in = file.getInputStream()) {
                header = in.readNBytes(MediaType.HEADER_BYTES);
            }
            MediaType type = MediaType.detect(header);
            if (type == null) {
                throw error(HttpStatus.UNSUPPORTED_MEDIA_TYPE, "This file type can't be used. Photos: JPG, PNG or WebP. Videos: MP4 or WebM.");
            }
            long limit = type.isVideo() ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
            if (file.getSize() > limit) {
                throw error(HttpStatus.CONTENT_TOO_LARGE, "The " + (type.isVideo() ? "video" : "photo") + " is too large (at most " + limit / (1024 * 1024) + " MB).");
            }
            String name = save(file, cleanLabel(label), type);
            return new Uploaded("/media/" + name, type.isVideo() ? "VIDEO" : "IMAGE", type.contentType(), file.getSize());
        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "The file could not be saved. Please try again.", e);
        }
    }

    /** One at a time, so two uploads never get the same number. A number is never used again: browsers keep old files for a year. */
    private synchronized String save(MultipartFile file, String label, MediaType type) throws IOException {
        String base = UUID.randomUUID().toString().replace("-", "");
        if (!label.isEmpty()) {
            int number = 1;
            while (taken(label + "-" + number)) {
                number++;
            }
            base = label + "-" + number;
        }
        String name = base + "." + type.extension();
        try (InputStream in = file.getInputStream()) {
            storage.save(name, in);
        }
        return name;
    }

    private boolean taken(String base) {
        for (MediaType type : MediaType.values()) {
            if (storage.load(base + "." + type.extension()).isPresent()) {
                return true;
            }
        }
        return false;
    }

    /** Only letters, numbers and single dashes: "KL/RNG 101" → "KL-RNG-101". */
    static String cleanLabel(String label) {
        if (label == null) {
            return "";
        }
        String clean = label.replaceAll("[^A-Za-z0-9]+", "-");
        clean = clean.substring(0, Math.min(MAX_LABEL, clean.length()));
        return clean.replaceAll("^-+|-+$", "");
    }

    public Optional<Stored> find(String name) {
        if (name == null || !NAME.matcher(name).matches()) {
            return Optional.empty();
        }
        MediaType type = MediaType.byExtension(name.substring(name.lastIndexOf('.') + 1));
        return storage.load(name).map(resource -> new Stored(resource, type));
    }

    private static ResponseStatusException error(HttpStatus status, String message) {
        return new ResponseStatusException(status, message);
    }
}
