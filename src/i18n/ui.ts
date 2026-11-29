export const languages = {
  es: 'Español',
  en: 'English',
} as const;

export type Lang = keyof typeof languages;

export const defaultLang: Lang = 'es';

const es = {
  description: 'NoriumX. Tecnología.',
  contact: 'Contáctame',
  language: 'Idioma',
  toLight: 'Cambiar a tema claro',
  toDark: 'Cambiar a tema oscuro',
  ogLocale: 'es_MX',
};

// Every language must define the same keys as Spanish.
export const ui: Record<Lang, Record<keyof typeof es, string>> = {
  es,
  en: {
    description: 'NoriumX. Technology.',
    contact: 'Contact me',
    language: 'Language',
    toLight: 'Switch to light theme',
    toDark: 'Switch to dark theme',
    ogLocale: 'en_US',
  },
};
