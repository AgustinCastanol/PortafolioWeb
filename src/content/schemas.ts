import { z } from 'astro/zod';
import { LANDMARKS } from '../lib/landmarks';

/** Shared, framework-free building blocks for the content collections. */
export const localized = z.object({ en: z.string().min(1), es: z.string().min(1) });

export const localizedList = z.object({
  en: z.array(z.string().min(1)).min(1),
  es: z.array(z.string().min(1)).min(1),
});

export const yearMonth = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Expected YYYY-MM');

export const landmarkSchema = z.enum(LANDMARKS);

/** `YYYY-MM` strings compare lexicographically, so string order is date order. */
export const isOrderedPeriod = (start: string, end: string | null | undefined): boolean =>
  end == null || end >= start;
