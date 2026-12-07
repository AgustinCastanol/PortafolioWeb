import { localizePath } from '../i18n/ui';
import type { Locale } from './locale';

type Localized = Record<Locale, string>;

interface PersonSource {
  name: string;
  role: Localized;
  headline: Localized;
  location: Localized;
  socials: ReadonlyArray<{ url: string }>;
}

/**
 * schema.org Person for the home page. Contact details (email, phone) are left out
 * on purpose: the contact form is the way in, not a crawler-readable address.
 */
export const personJsonLd = (profile: PersonSource, locale: Locale, site: string | URL) => ({
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: profile.name,
  jobTitle: profile.role[locale],
  description: profile.headline[locale],
  url: new URL(localizePath('/', locale), site).href,
  image: new URL('/og-image.png', site).href,
  address: { '@type': 'PostalAddress', addressLocality: profile.location[locale] },
  sameAs: profile.socials.map((social) => social.url),
});
