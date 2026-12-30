package com.keianluxandor.backend.media;

import java.io.IOException;
import java.io.InputStream;
import java.util.Optional;

import org.springframework.core.io.Resource;

/**
 * Where uploaded photos and videos are kept. Today: a folder on this computer (LocalMediaStorage).
 * For a live server with several copies or no permanent disk, add a cloud version (e.g. Azure Blob Storage)
 * and nothing else has to change: the website address stays /media/{name}.
 */
public interface MediaStorage {

    void save(String name, InputStream content) throws IOException;

    /** The file, or empty when there is none with this name. */
    Optional<Resource> load(String name);
}
