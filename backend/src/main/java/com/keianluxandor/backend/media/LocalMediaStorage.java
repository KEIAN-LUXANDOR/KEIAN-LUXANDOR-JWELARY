package com.keianluxandor.backend.media;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Component;

/** Keeps uploads in one folder (app.media.dir, setting MEDIA_DIR). */
@Component
public class LocalMediaStorage implements MediaStorage {

    private static final Logger LOG = LoggerFactory.getLogger(LocalMediaStorage.class);

    private final Path folder;

    public LocalMediaStorage(@Value("${app.media.dir:uploads}") String dir) {
        this.folder = Path.of(dir).toAbsolutePath().normalize();
        LOG.info("Uploaded photos and videos are kept in {}", folder);
    }

    /** Written to a temporary file first, so a broken upload never leaves half a photo on the website. */
    @Override
    public void save(String name, InputStream content) throws IOException {
        Files.createDirectories(folder);
        Path target = resolve(name);
        Path temp = Files.createTempFile(folder, "upload-", ".part");
        try {
            Files.copy(content, temp, StandardCopyOption.REPLACE_EXISTING);
            Files.move(temp, target);
        } finally {
            Files.deleteIfExists(temp);
        }
    }

    @Override
    public Optional<Resource> load(String name) {
        Path file = resolve(name);
        return Files.isRegularFile(file) ? Optional.of(new FileSystemResource(file)) : Optional.empty();
    }

    private Path resolve(String name) {
        Path file = folder.resolve(name).normalize();
        if (!folder.equals(file.getParent())) {
            throw new IllegalArgumentException("Not a media file name");
        }
        return file;
    }
}
