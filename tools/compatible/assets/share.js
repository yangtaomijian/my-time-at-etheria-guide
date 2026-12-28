(() => {
  'use strict';
  const main = document.getElementById('quarto-document-content');
  if (!main || !/^https?:$/.test(location.protocol)) return;
  const en = document.documentElement.lang === 'en';
  if (en !== location.pathname.startsWith('/en/')) return;
  const labels = en ? {
    page: 'Share page', section: 'Share section', paragraph: 'Share paragraph',
    comment: 'Share comment', reply: 'Share reply', share: 'Share', copy: 'Copy link',
    copied: 'Link copied', manual: 'Select and copy the link', close: 'Close', system: 'System share',
    preview: 'Local preview', title: 'My Time at Etheria · Official FINAL'
  } : {
    page: '分享本页', section: '分享小节', paragraph: '分享段落',
    comment: '分享评论', reply: '分享回复', share: '分享', copy: '复制链接',
    copied: '链接已复制', manual: '请手动复制链接', close: '关闭', system: '系统分享',
    preview: '本地预览', title: '我的艾瑟瑞尔时光 · 全汉化版'
  };
  const local = location.hostname !== 'etheria.carambi.com';
  const native = typeof navigator.share === 'function';
  const page = new URL(location.origin);
  page.pathname = location.pathname.replace(/\/index\.html$/, '/');
  function button(label, cls, action) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = cls;
    b.textContent = label;
    b.addEventListener('click', event => {
      event.preventDefault();
      action(b);
    });
    return b;
  }

  const bar = document.createElement('aside');
  bar.className = 'et-share-result';
  bar.setAttribute('aria-label', labels.share);
  bar.hidden = true;
  const status = document.createElement('span');
  status.setAttribute('role', 'status');
  const manual = document.createElement('textarea');
  manual.readOnly = true;
  manual.setAttribute('aria-label', labels.manual);
  manual.addEventListener('click', () => manual.select());
  let current, timer;
  function close() {
    clearTimeout(timer);
    if (bar.contains(document.activeElement)) current?.opener.focus({preventScroll:true});
    bar.hidden = true;
    current = null;
  }
  function schedule() {
    clearTimeout(timer);
    if (manual.hidden && !bar.matches(':focus-within, :hover')) timer = setTimeout(close, 5500);
  }
  function result(item, copied) {
    if (item !== current) return;
    status.textContent = (copied ? labels.copied : labels.manual) + (local ? ' · ' + labels.preview : '');
    manual.value = copied ? '' : item.url;
    manual.hidden = copied;
    bar.hidden = false;
    if (!copied) { manual.focus({preventScroll:true}); manual.select(); }
    schedule();
  }
  async function copy(item) {
    try { await navigator.clipboard.writeText(item.url); }
    catch { result(item, false); return; }
    result(item, true);
  }
  async function share(item) {
    try {
      await navigator.share({title:labels.title, url:item.url});
      if (current === item) close();
    } catch (error) {
      if (current !== item || error.name === 'AbortError') return;
      await copy(item);
    }
  }
  bar.append(status, button(labels.copy, 'et-share-copy', () => copy(current)));
  if (native) bar.append(button(labels.system, 'et-share-system', () => share(current)));
  const exit = button('×', 'et-share-close', close);
  exit.setAttribute('aria-label', labels.close);
  bar.append(exit, manual);
  bar.addEventListener('mouseenter', () => clearTimeout(timer));
  bar.addEventListener('mouseleave', schedule);
  bar.addEventListener('focusin', () => clearTimeout(timer));
  bar.addEventListener('focusout', () => queueMicrotask(schedule));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !bar.hidden) close(); });
  document.body.append(bar);

  // A language path identifies exactly one edition and one discussion scope.
  // Never propagate query strings, headings, quotations or author names.
  function control(kind, id = '') {
    const comment = kind === 'comment' || kind === 'reply';
    const label = comment ? labels.share : kind === 'page' ? labels.page : '';
    const b = button(label, 'et-share et-share-' + kind, opener => {
      close();
      const url = new URL(page);
      url.hash = id;
      current = {opener, url:url.href};
      if (native && matchMedia('(pointer: coarse)').matches) share(current);
      else copy(current);
    });
    b.title = labels[kind] + (local ? ' · ' + labels.preview : '');
    b.setAttribute('aria-label', b.title);
    if (!comment) {
      const icon = document.createElement('i');
      icon.className = kind === 'page' ? 'bi bi-box-arrow-up' : 'bi bi-link-45deg';
      icon.setAttribute('aria-hidden','true');
      b.prepend(icon);
    }
    return b;
  }
  window.etheriaShareComment = (id, root) => control(root ? 'comment' : 'reply', 'etheria-comment-' + id);
  const breadcrumb = main.querySelector('.kt-page-breadcrumb, .etheria-hub-breadcrumb');
  if (breadcrumb) breadcrumb.append(control('page'));
  else main.querySelector('h1')?.after(control('page'));
  for (const h of main.querySelectorAll('section[id] > :is(h2,h3,h4,h5,h6)')) {
    h.append(control('section', h.parentElement.id));
  }

  // Stable under insertion or reordering of unrelated paragraphs. Avoid
  // positional fallbacks that could point to different advice after an edit.
  const ids = new Map();
  for (const p of main.querySelectorAll('section[id] > p, section.level1 > p')) {
    if (p.closest('nav, form, header, footer, aside, [data-etheria-hub]') ||
        p.matches('.etheria-inline-links') || p.querySelector('img, picture, input, button, iframe')) continue;
    const text = p.textContent.replace(/\s+/g, '');
    if (!text) continue;
    let id = p.id;
    if (!id) {
      let hash = 0;
      for (const ch of p.parentElement.id + '/' + text) hash = (Math.imul(hash, 31) + ch.codePointAt(0)) >>> 0;
      id = 'et-p-' + hash.toString(36);
      if (document.getElementById(id)) continue;
    }
    ids.set(id, ids.has(id) ? null : p);
  }
  for (const [id,p] of ids) {
    if (!p) continue;
    p.id = id;
    p.classList.add('et-shareable');
    p.append(control('paragraph', id));
  }
})();
