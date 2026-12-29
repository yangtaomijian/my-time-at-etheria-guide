'use strict';
// Local writing tools. Nothing in this module changes the submission payload.
window.createEtheriaComposer = function ({context, edition, state, words, make, bodyInput, bodyError, fieldError}) {
  const en = context.locale === 'en';
  const text = en ? {
    placeholder: 'Where are you stuck? Share a question, a tip or a thought about the story.',
    reply: 'Write a reply…', resume: 'Resume draft', resumeReply: 'Resume reply',
    saved: 'Draft text and formatting stay on this device for 7 days.', restored: 'Draft restored.',
    unavailable: 'Couldn’t save on this device. Copy your text before leaving.',
    discard: 'Clear draft', confirm: 'Delete this draft from this device?',
    expressions: 'Emoji', faces: 'Emoticons', close: 'Close emoji picker'
  } : {
    placeholder: '卡在哪一步了？可以说说任务和地点，也欢迎聊聊剧情。',
    reply: '写下你的回复…', resume: '继续草稿', resumeReply: '继续回复',
    saved: '文字草稿在本机保留 7 天。', restored: '已恢复草稿。',
    unavailable: '无法在本机保存，离开前请复制正文。',
    discard: '清除草稿', confirm: '要从本机删除这份草稿吗？',
    expressions: '表情', faces: '颜文字', close: '收起表情'
  };
  const prefix = 'etheria:draft:v1:';
  const base = prefix + [edition, context.locale, context.pageKey, context.guideVersion, ''].join(':');
  const week = 7 * 24 * 60 * 60 * 1000;
  function read(key) {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return null;
      const draft = JSON.parse(raw);
      if (Number.isFinite(draft?.expires) && draft.expires > Date.now() && typeof draft.body === 'string')
        return {body:(typeof draft.localText==="string" && Array.isArray(draft.ranges) ? draft.localText : draft.body),ranges:draft.ranges, sourceHash:draft.sourceHash};
      localStorage.removeItem(key);
    } catch { /* Storage can be disabled. Keep the in-page editor available. */ }
    return null;
  }
  try {
    for (const key of Object.keys(localStorage)) if (key.startsWith(prefix)) read(key);
  } catch { /* No access to storage. */ }
  function button(label, cls, action) {
    const b = make('button', cls, label);
    b.type = 'button';
    b.addEventListener('click', action);
    return b;
  }
  const tools = make('div', 'et-write-tools');
  const notice = make('span', 'et-draft-info');
  notice.setAttribute('role', 'status');
  const discard = button(text.discard, 'et-draft-clear', () => {
    if (!state.activeTarget || state.posting || !window.confirm(text.confirm)) return;
    bodyInput.value = '';
    bodyInput.dispatchEvent(new Event('input', {bubbles:true}));
    fieldError(bodyInput, bodyError, '');
    bodyInput.focus();
  });
  discard.hidden = true;
  function describe(b, target) {
    const draft = state.drafts.get(target) ?? read(base + target);
    const root = target === 'root';
    b.textContent = draft?.body.trim() ? (root ? text.resume : text.resumeReply) : (root ? words.add : words.reply);
  }
  function forget(target) {
    try { localStorage.removeItem(base + target); } catch { /* In-memory only. */ }
    state.drafts.delete(target);
    if (state.opener) describe(state.opener, target);
    notice.textContent = '';
    discard.hidden = true;
  }
  function restore(target) {
    const draft = state.drafts.get(target) ?? read(base + target);
    bodyInput.placeholder = target === 'root' ? text.placeholder : text.reply;
    discard.hidden = !draft?.body.trim();
    notice.textContent = discard.hidden ? '' : read(base + target) ? text.restored : text.unavailable;
    return draft;
  }
  // Only edits renew the expiry. Navigation, redraws and opening a saved
  // draft must not extend its lifetime or persist any of the other fields.
  function save() {
    const target = state.activeTarget;
    if (!target || state.posting) return;
    const body = bodyInput.value;
    discard.hidden = !body.trim();
    try {
      if (discard.hidden) localStorage.removeItem(base + target);
      else localStorage.setItem(base + target, JSON.stringify({...bodyInput.fx.pack(), sourceHash:state.activeTarget === 'root' ? state.sourceHash : undefined, expires:Date.now() + week}));
      notice.textContent = discard.hidden ? '' : text.saved;
    } catch { notice.textContent = text.unavailable; }
    describe(state.opener, target);
    if (bodyError.textContent && body.trim() && Array.from(body.trim()).length <= 2000)
      fieldError(bodyInput, bodyError, '');
  }

  const groups = [
    ['Emoji', ['😂','🥹','😭','🥰','🤔','😳','🙏','❤️','👀','🐾','😮','🤝','🥲','🤣','😅','🤗','😎','😴','🎉','✨','👍','🐱','🐶','🐺']],
    [text.faces, [':)',';)',':D',':P',':(',':O','XD','<3',':3','>:3','UwU','OwO',';w;','T_T','^-^','TwT',
      ':-)',';-)','^_^',":')",":'(",':/',':|','D:','x3','owo','>w<','^w^','o_O',':>','-_-','B)',
      '(=・ω・=)','(｡･ω･｡)','( •̀ ω •́ )✧','(≧▽≦)','(つд⊂)','(╯°□°)╯','(￣▽￣)','(｀・ω・´)']]
  ];
  const panel = make('div','et-expressions');
  panel.id = 'et-expressions';
  panel.hidden = true;
  panel.setAttribute('role','group');
  panel.setAttribute('aria-label',text.expressions);
  const tabs = make('div','et-expression-tabs');
  const grid = make('div','et-expression-grid');
  let current = 0;
  function close() {
    panel.hidden = true;
    toggle.setAttribute('aria-expanded','false');
  }
  function dismiss() { close(); toggle.focus({preventScroll:true}); }
  const toggle = button('☺ ' + text.expressions, 'kt-discussion-action et-expression-toggle', () => {
    if (!panel.hidden) return close();
    panel.hidden = false;
    toggle.setAttribute('aria-expanded','true');
    tabs.children[current].focus({preventScroll:true});
    panel.scrollIntoView({block:'nearest'});
  });
  toggle.setAttribute('aria-controls',panel.id);
  toggle.setAttribute('aria-expanded','false');
  function insert(value) {
    const {selectionStart:start, selectionEnd:end} = bodyInput;
    const next = bodyInput.value.slice(0, start) + value + bodyInput.value.slice(end);
    if (Array.from(next.trim()).length > 2000) {
      fieldError(bodyInput, bodyError, words.bodyLong);
      return;
    }
    bodyInput.setRangeText(value, start, end, 'end');
    bodyInput.dispatchEvent(new Event('input',{bubbles:true}));
    if (bodyInput.selectionEnd === bodyInput.value.length) bodyInput.scrollTop = bodyInput.scrollHeight;
  }
  function select(index) {
    current = index;
    groups.forEach((_,i) => tabs.children[i].setAttribute('aria-pressed',String(index === i)));
    grid.classList.toggle('et-text-faces', index === 1);
    grid.replaceChildren(...groups[index][1].map(value =>
      button(value, value.length > 4 ? 'et-wide-face' : '', () => insert(value))));
    grid.scrollTop = 0;
  }
  groups.forEach(([label],i) => tabs.append(button(label, '', () => select(i))));
  const exit = button('×','et-expression-close',dismiss);
  exit.setAttribute('aria-label',text.close);
  tabs.append(exit);
  panel.append(tabs,grid);
  select(0);
  tools.append(toggle,notice,discard);
  bodyError.after(tools,panel);
  document.addEventListener('keydown', e => {
    if (panel.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); dismiss(); return; }
    if (!grid.contains(e.target) || !['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    const cells = [...grid.children];
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      cells[cells.indexOf(e.target) + (e.key === 'ArrowLeft' ? -1 : 1)]?.focus();
      return;
    }
    const rows = [...new Set(cells.map(cell => cell.offsetTop))];
    const y = rows[rows.indexOf(e.target.offsetTop) + (e.key === 'ArrowUp' ? -1 : 1)];
    const center = cell => cell.offsetLeft + cell.offsetWidth / 2;
    const distance = cell => Math.abs(center(cell) - center(e.target));
    cells.filter(cell => cell.offsetTop === y).sort((a,b) => distance(a) - distance(b))[0]?.focus();
  });
  function outside(e) {
    if (!panel.hidden && !panel.contains(e.target) && !toggle.contains(e.target)) close();
  }
  document.addEventListener('click', outside);
  document.addEventListener('keyup', e => { if (e.key === 'Tab') outside(e); });
  function lock(value) {
    toggle.disabled = discard.disabled = bodyInput.readOnly = value;
    if (value) close();
  }
  return {describe, restore, save, forget, close, lock};
};
