package com.keianluxandor.backend.banner;

/** A banner as JSON: id, title, subtitle, text, image, mobileImage, layout, ctaLabel, ctaLink, placement, position, active. */
public record BannerResponse(
        String id,
        String title,
        String subtitle,
        String text,
        String image,
        String mobileImage,
        String layout,
        String ctaLabel,
        String ctaLink,
        String placement,
        int position,
        boolean active
) {
    public static BannerResponse of(Banner b) {
        return new BannerResponse(String.valueOf(b.getId()), b.getTitle(), nz(b.getSubtitle()), nz(b.getText()), b.getImage(),
                nz(b.getMobileImage()), b.getLayout(), nz(b.getCtaLabel()), nz(b.getCtaLink()), b.getPlacement(),
                b.getPosition() == null ? 1 : b.getPosition(), !Boolean.FALSE.equals(b.getActive()));
    }

    private static String nz(String s) {
        return s == null ? "" : s;
    }
}
