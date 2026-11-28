import { state } from './state.js';
import { messages } from './messages.js';

const pluralRules = { en: new Intl.PluralRules('en'), ru: new Intl.PluralRules('ru') };

export function resolveLocale(savedLocale, browserLanguage) {
  if (savedLocale === 'en' || savedLocale === 'ru') return savedLocale;
  return browserLanguage?.toLowerCase().split('-')[0] === 'ru' ? 'ru' : 'en';
}

export function t(key, values = {}) {
  const entry = messages[key];
  if (!entry) return key;

  const locale = state.locale === 'ru' && entry[1] ? 'ru' : 'en';
  const translated = entry[locale === 'ru' ? 1 : 0];
  const template = typeof translated === 'string'
    ? translated
    : translated[pluralRules[locale].select(values.count)] ?? translated.other;

  return template.replace(/\{(\w+)\}/g, (placeholder, name) => {
    const value = values[name];
    return value && typeof value === 'object' && Object.hasOwn(value, 'key')
      ? messageText(value)
      : String(value ?? placeholder);
  });
}

/** A message that can be rendered again when the language changes. */
export function message(key, values) {
  return { key, values };
}

export function messageText(value) {
  return typeof value === 'string' ? value : t(value.key, value.values);
}

export function sourceLabel(source) {
  return source.labelKey ? t(source.labelKey) : source.label;
}
