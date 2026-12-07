import { describe, expect, it } from 'vitest';
import { personJsonLd } from './seo';

const profile = {
  name: 'Agustín Castañol',
  role: { en: 'Full Stack Engineer', es: 'Ingeniero Full Stack' },
  headline: { en: 'I build systems.', es: 'Construyo sistemas.' },
  location: { en: 'Buenos Aires, Argentina', es: 'Buenos Aires, Argentina' },
  email: 'private@example.com',
  phone: '+5400000000',
  socials: [
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/someone/', icon: 'linkedin' },
    { label: 'GitHub', url: 'https://github.com/someone', icon: 'github' },
  ],
};

describe('personJsonLd', () => {
  it('describes the person in the page locale with absolute URLs and social profiles', () => {
    const data = personJsonLd(profile, 'es', 'https://example.com');
    expect(data).toEqual({
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: 'Agustín Castañol',
      jobTitle: 'Ingeniero Full Stack',
      description: 'Construyo sistemas.',
      url: 'https://example.com/es/',
      image: 'https://example.com/og-image.png',
      address: { '@type': 'PostalAddress', addressLocality: 'Buenos Aires, Argentina' },
      sameAs: ['https://www.linkedin.com/in/someone/', 'https://github.com/someone'],
    });
  });

  it('never exposes contact details to crawlers', () => {
    const json = JSON.stringify(personJsonLd(profile, 'en', 'https://example.com'));
    expect(json).not.toContain('private@example.com');
    expect(json).not.toContain('+5400000000');
  });
});
