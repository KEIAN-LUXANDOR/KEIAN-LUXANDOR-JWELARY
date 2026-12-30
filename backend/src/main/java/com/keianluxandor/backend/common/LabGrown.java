package com.keianluxandor.backend.common;

import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * US rule (FTC Jewelry Guides, 16 CFR 23): "lab-grown" must stand directly in front of the word "diamond".
 * Every Keian piece uses lab-grown diamonds, so the website adds the words when staff only typed "Diamond":
 * "18K Yellow Gold Diamond Ring" → "18K Yellow Gold Lab-Grown Diamond Ring".
 * What is saved in the admin does not change. A text that says "natural" or "mined" is left as it is.
 */
public final class LabGrown {

    private static final Pattern DIAMOND = Pattern.compile("\\bdiamonds?\\b(?!-cut)", Pattern.CASE_INSENSITIVE);
    private static final Pattern ALREADY = Pattern.compile("(lab|laboratory)[- ](grown|created)\\s+$", Pattern.CASE_INSENSITIVE);
    private static final Pattern NATURAL = Pattern.compile("\\b(natural|mined)\\b", Pattern.CASE_INSENSITIVE);

    /** "… Ring - 2.38 ct" at the end of a name. */
    private static final Pattern CARATS = Pattern.compile("\\s*[-–—]\\s*(\\d+(?:\\.\\d+)?)\\s*ct\\.?(?=\\s*$|\\s*\\|)", Pattern.CASE_INSENSITIVE);

    private LabGrown() {
    }

    /** A product name the way US jewelers write it: "18K White Gold Lab-Grown Diamond Ring (2.38 ct. tw.)". "tw" = total weight. */
    public static String name(String text) {
        return text == null ? null : CARATS.matcher(label(text)).replaceFirst(" ($1 ct. tw.)");
    }

    /** The first "diamond" of the text gets "lab-grown" in front of it. */
    public static String label(String text) {
        if (text == null || NATURAL.matcher(text).find()) {
            return text;
        }
        Matcher m = DIAMOND.matcher(text);
        if (!m.find() || ALREADY.matcher(text.substring(0, m.start())).find()) {
            return text;
        }
        boolean capital = Character.isUpperCase(text.charAt(m.start()));
        boolean allCapitals = m.group().equals(m.group().toUpperCase(java.util.Locale.ROOT));
        String words = allCapitals ? "LAB-GROWN " : capital ? "Lab-Grown " : "lab-grown ";
        return text.substring(0, m.start()) + words + text.substring(m.start());
    }
}
