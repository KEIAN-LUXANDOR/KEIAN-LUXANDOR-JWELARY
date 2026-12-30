package com.keianluxandor.backend.media;

/**
 * The files staff may upload. Recognised by the file's first bytes, never by its name or the
 * browser's Content-Type, so a renamed .html or .svg can't get in.
 */
public enum MediaType {

    JPEG("jpg", "image/jpeg", false),
    PNG("png", "image/png", false),
    WEBP("webp", "image/webp", false),
    MP4("mp4", "video/mp4", true),
    WEBM("webm", "video/webm", true);

    /** How many first bytes {@link #detect} needs. */
    public static final int HEADER_BYTES = 16;

    private final String extension;
    private final String contentType;
    private final boolean video;

    MediaType(String extension, String contentType, boolean video) {
        this.extension = extension;
        this.contentType = contentType;
        this.video = video;
    }

    public String extension() {
        return extension;
    }

    public String contentType() {
        return contentType;
    }

    public boolean isVideo() {
        return video;
    }

    /** The type for a file's first bytes, or null when it isn't an allowed photo or video. */
    public static MediaType detect(byte[] h) {
        if (h.length < 12) {
            return null;
        }
        if (at(h, 0, 0xFF, 0xD8, 0xFF)) {
            return JPEG;
        }
        if (at(h, 0, 0x89, 'P', 'N', 'G', 0x0D, 0x0A, 0x1A, 0x0A)) {
            return PNG;
        }
        if (at(h, 0, 'R', 'I', 'F', 'F') && at(h, 8, 'W', 'E', 'B', 'P')) {
            return WEBP;
        }
        if (at(h, 0, 0x1A, 0x45, 0xDF, 0xA3)) {
            return WEBM;
        }
        // "ftyp" is shared by MP4, iPhone .mov ("qt  ") and HEIC/AVIF photos; only MP4 plays in every browser.
        if (at(h, 4, 'f', 't', 'y', 'p')) {
            String brand = new String(h, 8, 4, java.nio.charset.StandardCharsets.ISO_8859_1);
            boolean mp4 = brand.startsWith("iso") || brand.startsWith("mp4") || brand.startsWith("avc")
                    || brand.equals("M4V ") || brand.equals("dash") || brand.equals("MSNV");
            return mp4 ? MP4 : null;
        }
        return null;
    }

    public static MediaType byExtension(String extension) {
        for (MediaType t : values()) {
            if (t.extension.equals(extension)) {
                return t;
            }
        }
        return null;
    }

    private static boolean at(byte[] h, int offset, int... expected) {
        for (int i = 0; i < expected.length; i++) {
            if ((h[offset + i] & 0xFF) != expected[i]) {
                return false;
            }
        }
        return true;
    }
}
