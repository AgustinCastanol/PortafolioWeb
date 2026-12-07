import { DEFAULT_LOCALE, isLocale, type Locale } from '../lib/locale';

const en = {
  'meta.title': 'Agustín Castañol — Full Stack Engineer & Platform Architect',
  'meta.description':
    'Full Stack Engineer and platform architect from Buenos Aires. Node.js, TypeScript, NestJS and Google Cloud. Builder of the IWC 2025 Best E-commerce platform.',
  'nav.label': 'Main',
  'nav.about': 'About',
  'nav.projects': 'Projects',
  'nav.experience': 'Experience',
  'nav.skills': 'Skills',
  'nav.contact': 'Contact',
  'nav.menu': 'Menu',
  'nav.close': 'Close menu',
  'nav.skip': 'Skip to content',
  'nav.home': 'Home',
  'theme.toggle': 'Switch between day and night',
  'lang.switch': 'Leer en español',
  'lang.short': 'ES',
  'hero.kicker': 'Hello, traveller! I’m',
  'hero.ctaProjects': 'Explore the island',
  'hero.ctaCv': 'Download CV',
  'island.label': 'Interactive 3D island. Each building is one of my projects.',
  'island.hint': 'Drag to look around · click a building',
  'island.legend': 'Island map',
  'island.loading': 'Building the island…',
  'about.kicker': '01 · About',
  'about.title': 'From an order to a delivery',
  'about.avatar': 'Illustrated avatar of Agustín smiling',
  'projects.kicker': '02 · Projects',
  'projects.title': 'Selected work',
  'projects.lead': 'Each one is a building on the island. Pick one to read the story behind it.',
  'projects.caseStudy': 'Read case study',
  'projects.details': 'View details',
  'projects.demo': 'Live site',
  'projects.code': 'Source code',
  'projects.other': 'Side quests',
  'experience.kicker': '03 · Experience',
  'experience.title': 'The road so far',
  'experience.current': 'Now',
  'skills.kicker': '04 · Skills',
  'skills.title': 'Toolbox',
  'skills.level.basic': 'Basic',
  'skills.level.intermediate': 'Intermediate',
  'skills.level.experienced': 'Experienced',
  'credentials.title': 'Awards & credentials',
  'credentials.award': 'Award',
  'credentials.certification': 'Certification',
  'credentials.education': 'Education',
  'credentials.verify': 'Verify credential',
  'credentials.inProgress': 'In progress',
  'contact.kicker': '05 · Contact',
  'contact.title': 'Let’s build something',
  'contact.lead':
    'Have a platform that needs to work as one system? Send me a message — I usually reply within a couple of days.',
  'contact.name': 'Name',
  'contact.email': 'Email',
  'contact.message': 'Message',
  'contact.send': 'Send message',
  'contact.sending': 'Sending…',
  'contact.success': 'Thanks! Your message is on its way.',
  'contact.error': 'Something went wrong. Please write to me by email instead.',
  'contact.direct': 'Or reach me directly',
  'contact.whatsapp': 'WhatsApp',
  'footer.built': 'Built with Astro & Three.js',
  'footer.top': 'Back to top',
  'case.back': 'Back to the island',
  'case.role': 'Role',
  'case.period': 'Period',
  'case.stack': 'Stack & topics',
  'case.challenge': 'The challenge',
  'case.solution': 'What I did',
  'case.outcomes': 'Outcomes',
  'case.next': 'Next project',
  'case.links': 'Links',
  'notFound.title': 'Lost at sea',
  'notFound.lead': 'This page drifted away. Let’s get you back to the island.',
} as const;

export type UIKey = keyof typeof en;

const es: Record<UIKey, string> = {
  'meta.title': 'Agustín Castañol — Full Stack Engineer y arquitecto de plataformas',
  'meta.description':
    'Full Stack Engineer y arquitecto de plataformas de Buenos Aires. Node.js, TypeScript, NestJS y Google Cloud. Detrás de la plataforma ganadora del IWC 2025 a Mejor E-commerce.',
  'nav.label': 'Principal',
  'nav.about': 'Sobre mí',
  'nav.projects': 'Proyectos',
  'nav.experience': 'Experiencia',
  'nav.skills': 'Skills',
  'nav.contact': 'Contacto',
  'nav.menu': 'Menú',
  'nav.close': 'Cerrar menú',
  'nav.skip': 'Saltar al contenido',
  'nav.home': 'Inicio',
  'theme.toggle': 'Cambiar entre día y noche',
  'lang.switch': 'Read in English',
  'lang.short': 'EN',
  'hero.kicker': '¡Hola, viajero! Soy',
  'hero.ctaProjects': 'Explorar la isla',
  'hero.ctaCv': 'Descargar CV',
  'island.label': 'Isla 3D interactiva. Cada edificio es uno de mis proyectos.',
  'island.hint': 'Arrastrá para mirar · hacé clic en un edificio',
  'island.legend': 'Mapa de la isla',
  'island.loading': 'Construyendo la isla…',
  'about.kicker': '01 · Sobre mí',
  'about.title': 'Del pedido a la entrega',
  'about.avatar': 'Avatar ilustrado de Agustín sonriendo',
  'projects.kicker': '02 · Proyectos',
  'projects.title': 'Trabajo destacado',
  'projects.lead': 'Cada uno es un edificio de la isla. Elegí uno para leer la historia detrás.',
  'projects.caseStudy': 'Leer caso de estudio',
  'projects.details': 'Ver detalle',
  'projects.demo': 'Sitio en vivo',
  'projects.code': 'Código fuente',
  'projects.other': 'Misiones secundarias',
  'experience.kicker': '03 · Experiencia',
  'experience.title': 'El camino hasta acá',
  'experience.current': 'Hoy',
  'skills.kicker': '04 · Skills',
  'skills.title': 'Caja de herramientas',
  'skills.level.basic': 'Básico',
  'skills.level.intermediate': 'Intermedio',
  'skills.level.experienced': 'Avanzado',
  'credentials.title': 'Premios y credenciales',
  'credentials.award': 'Premio',
  'credentials.certification': 'Certificación',
  'credentials.education': 'Formación',
  'credentials.verify': 'Verificar credencial',
  'credentials.inProgress': 'En curso',
  'contact.kicker': '05 · Contacto',
  'contact.title': 'Construyamos algo',
  'contact.lead':
    '¿Tenés una plataforma que necesita funcionar como un solo sistema? Escribime: suelo responder en un par de días.',
  'contact.name': 'Nombre',
  'contact.email': 'Email',
  'contact.message': 'Mensaje',
  'contact.send': 'Enviar mensaje',
  'contact.sending': 'Enviando…',
  'contact.success': '¡Gracias! Tu mensaje ya está en camino.',
  'contact.error': 'Algo salió mal. Escribime por email, por favor.',
  'contact.direct': 'O contactame directamente',
  'contact.whatsapp': 'WhatsApp',
  'footer.built': 'Hecho con Astro y Three.js',
  'footer.top': 'Volver arriba',
  'case.back': 'Volver a la isla',
  'case.role': 'Rol',
  'case.period': 'Período',
  'case.stack': 'Stack y temas',
  'case.challenge': 'El desafío',
  'case.solution': 'Qué hice',
  'case.outcomes': 'Resultados',
  'case.next': 'Siguiente proyecto',
  'case.links': 'Links',
  'notFound.title': 'Perdido en el mar',
  'notFound.lead': 'Esta página se fue a la deriva. Volvamos a la isla.',
};

export const ui = { en, es } as const;

export const useTranslations =
  (locale: Locale) =>
  (key: UIKey): string =>
    ui[locale][key];

/** Picks the value for a locale out of a `{ en, es }` content field. */
export const pick = <T>(value: Record<Locale, T>, locale: Locale): T => value[locale];

export const localeFromPath = (pathname: string): Locale => {
  const [first] = pathname.split('/').filter(Boolean);
  return isLocale(first) ? first : DEFAULT_LOCALE;
};

/** Returns `path` for `locale`: the default locale has no prefix, others get `/<locale>`. */
export const localizePath = (path: string, locale: Locale): string => {
  const current = localeFromPath(path);
  const bare = current === DEFAULT_LOCALE ? path : path.slice(current.length + 1) || '/';
  return locale === DEFAULT_LOCALE ? bare : `/${locale}${bare}`;
};
