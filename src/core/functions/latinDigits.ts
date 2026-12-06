/**
 * The whole app shows Western digits (0123456789), whatever the phone's or the browser's language:
 * - every date and number formatted in JS (Intl, toLocale…) gets the Latin numbering (nu-latn);
 * - the page's language says it too (ar-u-nu-latn): the date and time fields follow it;
 * - any Arabic-Indic digit still shown in the page's text (from the server or typed) is turned into its Western one.
 */

const ARABIC = /[٠-٩۰-۹]/g;
const toLatin = (s: string) => s.replace(ARABIC, d => String((d.charCodeAt(0) & 0xf) % 10));

/** A locale with the Latin numbering (the app's language when none is given) */
const latin = (locales?: string | string[]): string[] => {
  const list = locales == null ? [document.documentElement.lang || 'ar'] : Array.isArray(locales) ? locales : [locales];
  return list.map(l => (/-u-(.*-)?nu-/.test(l) ? l : l.includes('-u-') ? `${l}-nu-latn` : `${l}-u-nu-latn`));
};

const patchFormats = () => {
  const NumberFormat = Intl.NumberFormat;
  const DateTimeFormat = Intl.DateTimeFormat;
  const wrap = <T extends typeof Intl.NumberFormat | typeof Intl.DateTimeFormat>(Original: T): T =>
    new Proxy(Original, {
      construct: (target, [locales, options]) => new (target as any)(latin(locales), options),
      apply: (target, _this, [locales, options]) => new (target as any)(latin(locales), options),
    });
  Intl.NumberFormat = wrap(NumberFormat);
  Intl.DateTimeFormat = wrap(DateTimeFormat);

  const numberToLocale = Number.prototype.toLocaleString;
  Number.prototype.toLocaleString = function (locales?: string | string[], options?: Intl.NumberFormatOptions) {
    return numberToLocale.call(this, latin(locales), options);
  };
  (['toLocaleString', 'toLocaleDateString', 'toLocaleTimeString'] as const).forEach(name => {
    const original = Date.prototype[name];
    Date.prototype[name] = function (locales?: string | string[], options?: Intl.DateTimeFormatOptions) {
      return original.call(this, latin(locales), options);
    };
  });
};

/** The page's text: a node with Arabic-Indic digits gets the Western ones (fields being typed in are left alone) */
const watchText = () => {
  const fix = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const v = node.nodeValue;
      if (v && ARABIC.test(v)) node.nodeValue = toLatin(v);
      ARABIC.lastIndex = 0;
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
    for (let t = walker.nextNode(); t; t = walker.nextNode()) fix(t);
  };
  fix(document.body);
  new MutationObserver(changes => {
    for (const c of changes) {
      if (c.type === 'characterData') fix(c.target);
      else c.addedNodes.forEach(fix);
    }
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
};

/**
 * Typed digits: an Arabic keyboard's ٣ becomes 3 in the field itself, before the app reads it (this listener, on the
 * window and capturing, runs before React's)
 */
const watchTyping = () => {
  window.addEventListener('input', e => {
    const el = e.target;
    if (!(el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement)) return;
    const v = el.value;
    if (!ARABIC.test(v)) return;
    ARABIC.lastIndex = 0;
    const at = el.selectionStart;
    el.value = toLatin(v);
    if (at != null) { try { el.setSelectionRange(at, at); } catch { /* not a text field */ } }
  }, true);
};

/** Once, before the app renders */
export const startLatinDigits = () => {
  patchFormats();
  watchTyping();
  if (document.body) watchText();
  else document.addEventListener('DOMContentLoaded', watchText, { once: true });
};
