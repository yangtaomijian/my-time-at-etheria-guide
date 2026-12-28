// Loaded only in Etheria community builds. The edition is fixed by the route.
(() => {
  'use strict';
  const en = document.documentElement.lang === 'en';
  const t = (zh, english) => en ? english : zh;
  const categories = en
    ? { help:'Help', tip:'Tips', story:'Story discussion', other:'Other' }
    : { help:'求助', tip:'技巧', story:'剧情讨论', other:'其他' };
  const spoilers = en ? {story:'Story spoilers', ending:'Ending spoilers'} : {story:'后续剧情', ending:'结局剧透'};
  const uuid = id => typeof id === 'string' && /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id);
  const secret = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
  const actionWindow = 15 * 60 * 1000;

  function credentials(endpoint) {
    // Participant IDs are per root. Only the private control endpoint receives receipts.
    const prefix = 'etheria:community:v1:' + location.pathname + ':';
    const memory = new Map();
    function save(key, value) {
      try {
        if (value === null) localStorage.removeItem(prefix + key);
        else localStorage.setItem(prefix + key, JSON.stringify(value));
        memory.delete(key);
      } catch { memory.set(key, value); }
    }
    function read(key) {
      if (memory.has(key)) return memory.get(key);
      try { return JSON.parse(localStorage.getItem(prefix + key)); } catch { return null; }
    }
    function fields(input) {
      const root = input.parentCommentId;
      let participant = root && read('thread:' + root);
      if (!secret(participant)) {
        participant = Array.from(crypto.getRandomValues(new Uint8Array(32)), b => b.toString(16).padStart(2,'0')).join('');
        if (root) save('thread:' + root, participant);
      }
      return {participant, ...(!root && Object.hasOwn(categories, input.category) ? {category:input.category} : {}),
        ...(Object.hasOwn(spoilers, input.spoiler) ? {spoiler:input.spoiler} : {})};
    }
    function remember(result, payload) {
      if (!uuid(result?.commentId)) return;
      if (!payload.parentCommentId) save('thread:' + result.commentId, payload.community.participant);
      if (!secret(result.receipt) || !Number.isFinite(result.until)) return;
      const created = Date.parse(result.createdAt);
      const until = Math.min(result.until, (Number.isFinite(created) ? created : Date.now()) + actionWindow);
      save('own:' + result.commentId, {receipt:result.receipt, until});
    }
    function control(id) {
      const own = read('own:' + id);
      return secret(own?.receipt) && Number.isFinite(own.until) ? {until:own.until} : null;
    }
    async function change(commentId, action, resolved) {
      const own = read('own:' + commentId);
      if (!uuid(commentId) || !secret(own?.receipt) ||
          !(action === 'resolve' ? typeof resolved === 'boolean' : action === 'withdraw' && own.until > Date.now()))
        throw Error('CONTROL_UNAVAILABLE');
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 15_000);
      try {
        const response = await fetch(endpoint + '/control', {
          method:'POST', mode:'cors', credentials:'omit', redirect:'error', referrerPolicy:'no-referrer',
          headers:{'content-type':'application/json'}, signal:controller.signal,
          body:JSON.stringify({commentId, receipt:own.receipt, action, ...(action === 'resolve' ? {resolved} : {})})
        });
        if (response.status !== 200 || (await response.json())?.ok !== true) throw Error('CONTROL_UNAVAILABLE');
        if (action === 'withdraw') save('own:' + commentId, null);
      } finally { clearTimeout(timer); }
    }
    return {fields, remember, control, change};
  }

  function author(row, guest) {
    if (row.displayName) return row.displayName;
    if (Number.isSafeInteger(row.guestNumber) && row.guestNumber > 0)
      return guest + ' ' + String(row.guestNumber).padStart(2,'0');
    if (Number.isSafeInteger(row.legacyFloor) && row.legacyFloor > 1)
      return guest + t(' · ' + row.legacyFloor + ' 楼', ' · #' + row.legacyFloor);
    return guest;
  }
  function labels(row) {
    const labels = [];
    if (Object.hasOwn(categories, row.category)) labels.push(categories[row.category]);
    if (row.category === 'help') labels.push(row.resolved ? t('已解决','Solved') : t('待解答','Unanswered'));
    return labels;
  }
  function select(options, empty, id) {
    const field = document.createElement('select');
    field.id = id;
    field.add(new Option(empty, ''));
    for (const [key,value] of Object.entries(options)) field.add(new Option(value, key));
    return field;
  }
  function editor(make, bodyLabel, onChange) {
    const fields = make('div', 'et-community-fields');
    const categoryLabel = make('label', '', t('讨论分类','Topic'));
    const category = select(categories, t('不分类','Uncategorized'), 'et-category');
    const spoilerLabel = make('label', '', t('剧透提示','Spoiler warning'));
    const spoiler = select(spoilers, t('无剧透','No spoilers'), 'et-spoiler');
    const note = make('p','et-spoiler-note');
    categoryLabel.append(category);
    spoilerLabel.append(spoiler);
    fields.append(categoryLabel, spoilerLabel, note);
    bodyLabel.before(fields);
    function inherit(minimum) {
      spoiler.options[0].disabled = !!minimum;
      spoiler.options[1].disabled = minimum === 'ending';
      if (minimum && (!spoiler.value || minimum === 'ending')) spoiler.value = minimum;
      note.hidden = !spoiler.value;
      note.textContent = minimum ? t('回复会沿用原评论的剧透标记。','Replies carry the same spoiler warning.')
        : t('正文会折叠显示，回复也会受到保护。','This comment and its replies will be hidden until opened.');
    }
    category.onchange = onChange;
    spoiler.onchange = () => { inherit(spoiler.options[0].disabled ? (spoiler.options[1].disabled ? 'ending' : 'story') : ''); onChange(); };
    return {
      open(found, draft) {
        categoryLabel.hidden = !!found;
        category.value = found ? '' : draft?.category || '';
        spoiler.value = draft?.spoiler || '';
        inherit(found?.comment.spoiler);
      },
      inherit,
      values() { return {category:category.value, spoiler:spoiler.value}; },
      lock(value) { category.disabled = spoiler.disabled = value; }
    };
  }

  // The server computes inherited warnings even when an ancestor is outside
  // the window. Also propagate known markers when merging different windows.
  function protect(root) {
    const rows = new Map([root, ...root.replies].map(row => [row.id,row]));
    const level = value => !value ? 0 : value === 'story' ? 1 : 2;
    const levels = new Map([[root.id,level(root.spoiler)]]);
    for (const row of root.replies) {
      const path = [];
      let at = row;
      while (at && !levels.has(at.id)) {
        levels.set(at.id,2);
        path.push(at);
        at = rows.get(at.replyToCommentId);
      }
      let rank = levels.get(at?.id) ?? levels.get(root.id);
      for (const child of path.reverse()) {
        rank = Math.max(rank, level(child.spoiler), level(child.replyTo?.spoiler));
        child.spoiler = [null,'story','ending'][rank];
        levels.set(child.id, rank);
      }
    }
    return rows;
  }
  function validRoot(root) {
    if (!uuid(root.id) || !Array.isArray(root.replies) || !Number.isSafeInteger(root.replyCount) ||
        !Number.isSafeInteger(root.publishedReplies) || root.publishedReplies < 0 ||
        root.publishedReplies > root.replyCount || root.replyCount < root.replies.length ||
        (root.nextReply !== null && !root.replies.some(row => row.id === root.nextReply))) return false;
    const seen = new Set([root.id]);
    for (const row of root.replies) {
      if (!uuid(row.id) || seen.has(row.id) || row.parentCommentId !== root.id) return false;
      seen.add(row.id);
    }
    return true;
  }
  function body(article, row, make, disclosure) {
    if (!row.spoiler) return disclosure.render(article, row);
    const toggle = make('button','et-spoiler-toggle');
    toggle.type = 'button';
    const content = make('div','et-spoiler-content');
    content.id = 'et-protected-' + row.id;
    toggle.setAttribute('aria-controls', content.id);
    const warning = spoilers[row.spoiler] || t('含剧透','Spoilers');
    function display(open) {
      toggle.textContent = warning + ' · ' + (open ? t('收起','Hide') : t('展开','Reveal'));
      toggle.setAttribute('aria-expanded', String(open));
      content.hidden = !open;
      if (!content.firstChild && open) disclosure.render(content, row);
      else if (content.firstChild) content.firstChild.textContent = open ? row.body : '';
    }
    toggle.onclick = () => { display(content.hidden); disclosure.refresh(); };
    display(false);
    article.append(toggle,content);
  }
  function quote(host, original, reference, make) {
    if (reference?.status !== 'published' || original?.status !== 'published' || typeof original.body !== 'string') return;
    const chars = original.spoiler || reference.spoiler ? null : Array.from(original.body.replace(/\s+/g,' ').trim());
    host.append(make('span','et-quote', chars ? chars.slice(0,64).join('') + (chars.length > 64 ? '…' : '')
      : t('原文含剧透，已隐藏引用。','This quote is hidden because it contains spoilers.')));
  }

  // A targeted reply can be returned alongside the initial two replies.
  // It must never advance the sequential cursor of this or any other root.
  function merge(root, slice, target) {
    if (slice.id !== root.id) throw Error('WRONG_THREAD');
    const extras = new Set(root.extras);
    const incoming = new Map(slice.replies.map(row => [row.id,row]));
    const previous = root.replies;
    const rows = previous.filter(r => !extras.has(r.id)).map(r => incoming.get(r.id) || r);
    const known = new Set(rows.map(row => row.id));
    if (target) {
      if (target !== root.id && !known.has(target)) extras.add(target);
      slice.nextReply = root.nextReply;
    } else {
      for (const row of slice.replies) {
        if (!known.has(row.id)) rows.push(row);
        extras.delete(row.id);
      }
    }
    for (const id of extras) {
      const row = incoming.get(id) ?? previous.find(r => r.id === id);
      if (row) rows.push(row);
    }
    // A later window may carry a newer warning or a withdrawal for a
    // previously loaded reply. Do not keep showing its old text in quotes.
    const byId = new Map(rows.map(row => [row.id, row]));
    for (const row of slice.replies) {
      const ref = row.replyTo;
      if (!ref || ref.id !== row.replyToCommentId) continue;
      const original = byId.get(ref.id);
      if (!original || incoming.has(ref.id)) continue;
      if (['withdrawn','hidden','deleted'].includes(ref.status))
        Object.assign(original, {status:ref.status, body:null, displayName:null, canReply:false});
      if (ref.spoiler && original.spoiler !== 'ending') original.spoiler = ref.spoiler;
    }
    Object.assign(root, slice, {replies:rows, extras});
    protect(root);
  }
  window.etheriaCommunity = Object.freeze({t, categories, spoilers, select, credentials, labels, author,
    editor, protect, validRoot, body, quote, merge, uuid});
})();
