// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export const SITE_URL = 'https://www.acastanol.com.ar';

export default defineConfig({
  site: SITE_URL,
  integrations: [sitemap()],
  prefetch: { defaultStrategy: 'hover' },
});
