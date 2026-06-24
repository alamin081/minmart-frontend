/**
 * FeaturedCollections — Zepto-style homepage collection sections
 *
 * Each featured collection renders as a separate horizontal scroll section.
 * Uses the /collections/homepage endpoint (single API call, no waterfalls).
 */
'use client';

import { useHomepageCollections } from '@/hooks/use-collections';
import { CollectionSection, CollectionSectionSkeleton } from '@/components/homepage/CollectionSection';

export function FeaturedCollections() {
  const { data: collections, isLoading, error } = useHomepageCollections(10);

  // Loading: show skeleton sections
  if (isLoading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <CollectionSectionSkeleton key={i} />
        ))}
      </div>
    );
  }

  // No collections or error: render nothing
  if (error || !collections || collections.length === 0) return null;

  return (
    <div className="space-y-2">
      {collections.map((col) => (
        <CollectionSection key={col.id} collection={col} />
      ))}
    </div>
  );
}
