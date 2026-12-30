package com.keianluxandor.backend.collection;

/** A collection as JSON. productCount = active products tagged with its slug. */
public record CollectionResponse(
        Long id,
        String slug,
        String name,
        String description,
        String imageUrl,
        String seoTitle,
        String metaDescription,
        Boolean active,
        Integer position,
        long productCount
) {
    public static CollectionResponse of(ShopCollection c, long productCount) {
        return new CollectionResponse(c.getId(), c.getSlug(), c.getName(), c.getDescription(), c.getImageUrl(),
                c.getSeoTitle(), c.getMetaDescription(), c.getActive(), c.getPosition(), productCount);
    }
}
