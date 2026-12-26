import { site } from '../site';

export type Lang = 'en' | 'tr';

/** Every page is built twice: English at / and Turkish at /tr/ */
export const languages = [{ params: { lang: undefined } }, { params: { lang: 'tr' } }];
export const readLang = (param: string | undefined): Lang => (param === 'tr' ? 'tr' : 'en');

/** t('English', 'Türkçe') returns the text in the language of the page */
export const translate = (lang: Lang) => (en: string, tr: string) => (lang === 'tr' ? tr : en);

/** Address of a page in the current language: href(lang, '/works/') */
export const href = (lang: Lang, path: string) => (lang === 'tr' ? `/tr${path}` : path);

/** Anything in [SQUARE BRACKETS] is a gap. After launch, a gap stops the build. */
export function gapCheck(text: string) {
  if (site.launched && /\[[^\]]+\]/.test(text)) {
    throw new Error(`Still missing: ${text}. Fill it in, or set launched to false in src/site.ts.`);
  }
  return text;
}

/** "with X" / "X ile" */
export const withName = (lang: Lang, name: string) => (lang === 'tr' ? `${name} ile` : `with ${name}`);
