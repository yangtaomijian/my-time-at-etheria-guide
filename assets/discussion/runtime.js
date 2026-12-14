(() => {
  'use strict';
  if (window.__ktDiscussionRuntime) return;

  if (location.origin !== 'https://etheria.carambi.com') return;
  const routes = ['journey','quests','exploration','equipment','memories'];
  const pageKeys = Object.freeze(Object.fromEntries([
    ...routes.map(page => ['/' + page + '.html', 'zh.' + page]),
    ['/gm-differences.html', 'zh.gm-differences'],
    ...routes.map(page => ['/en/' + page + '.html', 'en.' + page]),
  ]));

  function getContentHash(hash = location.hash, forFeedback = false) {
    if (!hash || Array.from(hash).length > 256 || /[?#]/.test(hash.slice(1))) return '';
    let id;
    try { id = decodeURIComponent(hash.slice(1)); } catch { return ''; }
    if (/^(?:etheria-comment-|.*discussion)|^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(id)) return '';
    const main = document.querySelector('main#quarto-document-content');
    const target = document.getElementById(id);
    if (!target || !main?.contains(target) || target === main ||
        target.closest('header,footer,aside,form,dialog,.quarto-title-block,.quarto-title,.footnotes,#TOC,[role="doc-endnotes"],[role="navigation"],[role="dialog"]') ||
        !target.matches('section,h2,h3,h4,h5,h6,p,li,table,blockquote,figure,pre')) return '';
    // Journey moves real article sections inside the stage picker after load.
    const nav = target.closest('nav');
    if (nav && !(forFeedback && nav.matches('nav.journey-stage-picker') &&
        target.matches('section.journey-stage-panel, .journey-stage-panel section'))) return '';
    return hash;
  }

  function getContext() {
    const htmlLang = document.documentElement.lang;
    const locale = htmlLang === 'zh-Hans' ? 'zh-CN' : htmlLang;
    if (locale !== 'en' && locale !== 'zh-CN') return null;
    const pagePath = location.pathname;
    if ((locale === 'en') !== pagePath.startsWith('/en/')) return null;
    return Object.freeze({
      site: 'etheria',
      locale,
      pageKey: Object.hasOwn(pageKeys, pagePath) ? pageKeys[pagePath] : null,
      guideVersion: 'discussion',
      pagePath,
      pageHash: location.hash,
      viewportClass: matchMedia('(min-width: 768px)').matches ? 'desktop' : 'mobile',
    });
  }

  // Home, updates and the discussion hub accept private notes, not comment threads.
  function getFeedbackContext() {
    const ctx = getContext();
    if (!ctx) return null;
    const root = ctx.locale === 'en' ? '/en/' : '/';
    if (!ctx.pageKey && !['', 'index.html', 'updates.html', 'discussions.html'].some(name => root + name === ctx.pagePath)) return null;
    const hash = getContentHash(location.hash, true);
    return {
      locale: ctx.locale, pagePath: ctx.pagePath, viewportClass: ctx.viewportClass,
      pageHash: /^#[\p{L}\p{N}_-]+$/u.test(decodeURIComponent(hash)) ? hash : '',
      guideVersion: ctx.locale === 'en' ? 'Official FINAL' : '全汉化版',
    };
  }

  // Load the provider once. Each form owns its own widget, token and action.
  let turnstileScript = null;
  function ensureTurnstile() {
    if (window.turnstile) return Promise.resolve(window.turnstile);
    if (turnstileScript) return turnstileScript;
    turnstileScript = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      const timeout = setTimeout(() => { script.remove(); reject(Error('TURNSTILE_UNAVAILABLE')); }, 10_000);
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true;
      script.onload = () => {
        clearTimeout(timeout);
        if (window.turnstile) resolve(window.turnstile);
        else { script.remove(); reject(Error('TURNSTILE_UNAVAILABLE')); }
      };
      script.onerror = () => { clearTimeout(timeout); script.remove(); reject(Error('TURNSTILE_UNAVAILABLE')); };
      document.head.append(script);
    }).catch(error => { turnstileScript = null; throw error; });
    return turnstileScript;
  }
  const transport = window.__etheriaDiscussionTransport ?? null;
  window.__ktDiscussionRuntime = Object.freeze({ getContext, getContentHash, getFeedbackContext, ensureTurnstile, transport, mode: transport ? 'production' : 'inactive' });
  const context = getContext();
  if (!context?.pageKey || !transport) return;
  const main = document.querySelector('#quarto-content > main#quarto-document-content');
  if (!main || document.getElementById('kt-public-discussion')) return;
  const mount = document.createElement('div');
  mount.id = 'kt-public-discussion';
  mount.hidden = true;
  mount.setAttribute('data-kt-discussion-mount', '');
  mount.dataset.pageKey = context.pageKey;
  main.after(mount);
})();
