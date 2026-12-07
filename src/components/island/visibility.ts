/**
 * IntersectionObserver may deliver several entries for the same element in one
 * batch (e.g. a stale "hidden" followed by a fresh "visible"); only the last one
 * reflects the current state.
 */
export const latestIntersection = (
  entries: ReadonlyArray<Pick<IntersectionObserverEntry, 'isIntersecting'>>
): boolean => entries.at(-1)?.isIntersecting ?? false;
