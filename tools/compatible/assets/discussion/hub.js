(() => {
  'use strict';
  if (location.origin !== 'https://etheria.carambi.com' || !window.__etheriaDiscussionTransport) return;
  const homepage = document.querySelector('[data-etheria-hub-link]');
  if (homepage) { homepage.hidden = false; return; }
  const root = document.querySelector('[data-etheria-hub]');
  if (!root) return;
  const chinese = document.documentElement.lang === 'zh-Hans';
  const locale = chinese ? 'zh-CN' : 'en';
  const prefix = chinese ? 'zh.' : 'en.';
  const known = new Set(['journey','quests','exploration','equipment','memories',...(chinese ? ['gm-differences'] : [])]);
  const status = root.querySelector('[role=status]');
  const list = root.querySelector('ol');
  const more = root.querySelector(':scope > button');
  const community = window.etheriaCommunity;
  let category, unresolved;
  if (community) {
    const {select, categories, t} = community;
    const filters = element('div','');
    filters.className = 'et-hub-filters';
    category = select(categories, t('全部分类','All categories'), 'et-hub-category');
    category.add(new Option(t('未分类','Uncategorized'), 'none'));
    category.setAttribute('aria-label',t('讨论分类','Category'));
    const label = element('label','');
    unresolved = document.createElement('input');
    unresolved.type = 'checkbox';
    unresolved.id = 'et-unresolved';
    label.append(unresolved, t('只看待解答','Unresolved questions only'));
    category.onchange = () => {
      if (category.value !== 'help') unresolved.checked = false;
      load(true);
    };
    unresolved.onchange = () => {
      category.value = unresolved.checked ? 'help' : '';
      load(true);
    };
    filters.append(category, label);
    status.before(filters);
  }
  let cursor = '', rendered = 0, generation = 0;
  const seen = new Set();
  const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  function element(tag, value) {
    const node = document.createElement(tag);
    node.textContent = value;
    return node;
  }
  function add(row) {
    const key = row.pageKey;
    if (row.locale !== locale || typeof key !== 'string' || !key.startsWith(prefix) ||
        !known.has(key.slice(prefix.length)) || !uuid.test(row.latestCommentId) ||
        (row.site != null && row.site !== 'etheria') ||
        (row.guideVersion != null && row.guideVersion !== 'discussion') ||
        (row.discussionScope != null && row.discussionScope !== 'versioned')) return;
    const id = uuid.test(row.rootCommentId) ? row.rootCommentId : row.latestCommentId;
    if (seen.has(id)) return;
    seen.add(id);
    const item = document.createElement('li');
    const title = element('a', row.pageTitle);
    const target = new URL('./' + key.slice(prefix.length) + '.html', location.href);
    target.hash = 'etheria-comment-' + row.latestCommentId;
    title.href = target.href;
    const excerpt = element('p', row.spoiler || row.replySpoiler
      ? (chinese ? '含剧透，摘要已隐藏。' : 'Spoilers hidden. Open the discussion to read.')
      : row.summary);
    const count = Number.isSafeInteger(row.replyCount) && row.replyCount >= 0 ? row.replyCount : 0;
    const info = document.createElement('div');
    info.className = 'discussion-info';
    if (community) for (const label of community.labels(row)) info.append(element('span', label));
    info.append(element('span', chinese ? count + ' 条回复' : count + (count === 1 ? ' reply' : ' replies')));
    const time = new Date(row.lastActivityAt);
    if (Number.isFinite(time.valueOf())) {
      const timestamp = element('time', new Intl.DateTimeFormat(locale,{dateStyle:'medium',timeStyle:'short'}).format(time));
      timestamp.dateTime = time.toISOString();
      info.append(timestamp);
    }
    item.append(title, excerpt, info);
    list.append(item);
    rendered++;
  }
  async function load(reset = false) {
    const run = ++generation;
    if (reset) {
      cursor = ''; rendered = 0; seen.clear();
      list.replaceChildren(); more.hidden = true;
    }
    more.disabled = true;
    status.textContent = chinese ? '正在加载讨论…' : 'Loading discussions…';
    try {
      const query = new URLSearchParams({locale,limit:'12'});
      if (category?.value) query.set('category',category.value);
      if (unresolved?.checked) query.set('unresolved','1');
      if (cursor) query.set('cursor',cursor);
      const data = await window.__etheriaDiscussionTransport.readSummary(Object.fromEntries(query));
      if (run !== generation) return;
      if (!Array.isArray(data.discussions)) throw Error('Unavailable');
      data.discussions.forEach(add);
      cursor = typeof data.nextCursor === 'string' ? data.nextCursor : '';
      status.textContent = rendered ? '' : chinese ? '还没有讨论。' : 'No discussions yet.';
      more.hidden = !cursor;
      more.textContent = chinese ? '加载更多' : 'Load more';
    } catch {
      if (run !== generation) return;
      status.textContent = chinese ? '讨论暂时加载失败。' : 'Could not load discussions.';
      more.hidden = false;
      more.textContent = chinese ? '重试' : 'Retry';
    } finally {
      if (run === generation) more.disabled = false;
    }
  }
  more.addEventListener('click', () => load());
  load();
})();
