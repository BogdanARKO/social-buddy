import React, { useState, useEffect, useRef } from 'react';
import { I18nContext, LANGUAGES, TRANSLATIONS, TranslationKey } from '../i18n';

const LANG_STORAGE_KEY = 'social-buddy-lang';
const TR_CACHE_PREFIX = 'social-buddy-tr-v1-';

function shouldSkipText(raw: string): boolean {
  const trimmed = raw.trim();
  if (trimmed.length < 2) return true;
  if (/^[\d\s.,:/+\-–—%°()·•✓×hHmMsS]+$/.test(trimmed)) return true;
  return false;
}

function loadLangCache(lang: string): Record<string, string> {
  try {
    const raw = localStorage.getItem(TR_CACHE_PREFIX + lang);
    if (raw) return JSON.parse(raw) as Record<string, string>;
  } catch {
    // ignore
  }
  return {};
}

function saveLangCache(lang: string, cache: Record<string, string>): void {
  try {
    localStorage.setItem(TR_CACHE_PREFIX + lang, JSON.stringify(cache));
  } catch {
    // ignore
  }
}

interface MutatedRecord {
  orig: string;
  translated: string;
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (saved && LANGUAGES.some((l) => l.code === saved)) {
        return saved;
      }
    } catch {
      // ignore
    }
    return 'de';
  });

  // Tracks ONLY nodes whose text was actually overwritten by AutoPageTranslator
  const mutatedNodesRef = useRef<WeakMap<Text, MutatedRecord>>(new WeakMap());
  const isMutatingDomRef = useRef(false);
  const langRef = useRef(lang);

  useEffect(() => {
    langRef.current = lang;
    const opt = LANGUAGES.find((l) => l.code === lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = opt?.rtl ? 'rtl' : 'ltr';
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // ignore
    }
  }, [lang]);

  useEffect(() => {
    langRef.current = lang;
    let cancelled = false;
    let debounceTimer: number | null = null;

    const collectTextNodes = (): Text[] => {
      const nodes: Text[] = [];
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let current = walker.nextNode();
      while (current) {
        const textNode = current as Text;
        const parent = textNode.parentElement;
        if (parent) {
          const tag = parent.tagName;
          const skipTag =
            tag === 'SCRIPT' ||
            tag === 'STYLE' ||
            tag === 'CODE' ||
            tag === 'PRE' ||
            tag === 'TEXTAREA' ||
            tag === 'SVG' ||
            tag === 'PATH';
          if (!skipTag && !parent.closest('[data-no-translate="true"]')) {
            const val = textNode.nodeValue ?? '';
            if (!shouldSkipText(val)) {
              nodes.push(textNode);
            }
          }
        }
        current = walker.nextNode();
      }
      return nodes;
    };

    const runTranslation = async () => {
      if (cancelled || isMutatingDomRef.current) return;
      const targetLang = langRef.current;
      const nodes = collectTextNodes();

      // When German is selected, ONLY restore nodes that AutoPageTranslator itself mutated
      if (targetLang === 'de') {
        isMutatingDomRef.current = true;
        nodes.forEach((node) => {
          const rec = mutatedNodesRef.current.get(node);
          if (rec && node.nodeValue === rec.translated) {
            node.nodeValue = rec.orig;
          }
          mutatedNodesRef.current.delete(node);
        });
        document
          .querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('[data-orig-placeholder]')
          .forEach((el) => {
            const origPh = el.getAttribute('data-orig-placeholder');
            if (origPh !== null) el.placeholder = origPh;
          });
        isMutatingDomRef.current = false;
        return;
      }

      const cache = loadLangCache(targetLang);
      const missingTexts = new Set<string>();

      const inputs = Array.from(
        document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
          'input[placeholder], textarea[placeholder]',
        ),
      ).filter((el) => !el.closest('[data-no-translate="true"]'));

      inputs.forEach((el) => {
        if (!el.getAttribute('data-orig-placeholder') && el.placeholder) {
          el.setAttribute('data-orig-placeholder', el.placeholder);
        }
      });

      const getSourceText = (node: Text): string => {
        const rec = mutatedNodesRef.current.get(node);
        if (rec && node.nodeValue === rec.translated) {
          return rec.orig;
        }
        return node.nodeValue ?? '';
      };

      const applyNodeTranslation = (node: Text, orig: string, tr: string) => {
        const leading = orig.match(/^\s*/)?.[0] ?? '';
        const trailing = orig.match(/\s*$/)?.[0] ?? '';
        const nextVal = `${leading}${tr}${trailing}`;
        if (node.nodeValue !== nextVal) {
          mutatedNodesRef.current.set(node, { orig, translated: nextVal });
          node.nodeValue = nextVal;
        }
      };

      isMutatingDomRef.current = true;
      nodes.forEach((node) => {
        const orig = getSourceText(node);
        const trimmed = orig.trim();
        if (!trimmed) return;
        const cached = cache[trimmed];
        if (cached) {
          applyNodeTranslation(node, orig, cached);
        } else {
          missingTexts.add(trimmed);
        }
      });
      inputs.forEach((el) => {
        const origPh = (el.getAttribute('data-orig-placeholder') ?? '').trim();
        if (!origPh) return;
        if (cache[origPh]) {
          el.placeholder = cache[origPh];
        } else {
          missingTexts.add(origPh);
        }
      });
      isMutatingDomRef.current = false;

      if (missingTexts.size === 0) return;

      const allMissing = Array.from(missingTexts);
      for (let i = 0; i < allMissing.length; i += 80) {
        if (cancelled || langRef.current !== targetLang) return;
        const chunk = allMissing.slice(i, i + 80);
        try {
          const res = await fetch('/api/translate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ targetLang, texts: chunk }),
          });
          if (!res.ok || cancelled || langRef.current !== targetLang) continue;
          const data = (await res.json()) as {
            ok?: boolean;
            translations?: Record<string, string>;
          };
          if (!data?.ok || !data.translations) continue;

          Object.assign(cache, data.translations);
          saveLangCache(targetLang, cache);
        } catch {
          break;
        }
      }

      if (cancelled || langRef.current !== targetLang) return;

      const freshNodes = collectTextNodes();
      isMutatingDomRef.current = true;
      freshNodes.forEach((node) => {
        const orig = getSourceText(node);
        const trimmed = orig.trim();
        const tr = cache[trimmed];
        if (tr) {
          applyNodeTranslation(node, orig, tr);
        }
      });
      inputs.forEach((el) => {
        const origPh = (el.getAttribute('data-orig-placeholder') ?? '').trim();
        if (origPh && cache[origPh]) {
          el.placeholder = cache[origPh];
        }
      });
      isMutatingDomRef.current = false;
    };

    debounceTimer = window.setTimeout(runTranslation, 60);

    const observer = new MutationObserver(() => {
      if (isMutatingDomRef.current || cancelled || langRef.current === 'de') return;
      if (debounceTimer) window.clearTimeout(debounceTimer);
      debounceTimer = window.setTimeout(runTranslation, 120);
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });

    return () => {
      cancelled = true;
      observer.disconnect();
      if (debounceTimer) window.clearTimeout(debounceTimer);
    };
  }, [lang]);

  const setLang = (code: string) => {
    if (LANGUAGES.some((l) => l.code === code)) {
      setLangState(code);
    }
  };

  const t = (key: TranslationKey): string => {
    return TRANSLATIONS[lang]?.[key] ?? TRANSLATIONS.de[key] ?? key;
  };

  return (
    <I18nContext.Provider value={{ lang, setLang, t }}>
      {children}
    </I18nContext.Provider>
  );
}
