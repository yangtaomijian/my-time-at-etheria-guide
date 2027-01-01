(() => {
  'use strict';
  const richText = (()=>{const v=(o,l)=>document.documentElement.lang.startsWith("en")?l:o,C=document.createElement("style");C.textContent=`.fmt-mask{display:inline;cursor:pointer;border-radius:3px;box-decoration-break:clone;-webkit-box-decoration-break:clone;overflow-wrap:anywhere;padding:1px 2px;background:var(--tint);color:inherit}
.fmt-mask[aria-expanded=false]{background:#161616;color:#161616;user-select:none;-webkit-user-select:none;box-shadow:0 0 0 1px #0002}
[data-bs-theme=dark] .fmt-mask, .quarto-dark .fmt-mask[aria-expanded=false]{background:#030303;color:#030303;box-shadow:0 0 0 1px #ffffff42}
.fmt-mask:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
@media (hover:hover){.fmt-mask[aria-expanded=false]:hover{background:#393939}}
@media(forced-colors:active){.fmt-mask[aria-expanded=false]{forced-color-adjust:none;background:CanvasText;color:CanvasText}}

.fmt-row,.fmt-preview{width:100%;grid-column:1/-1;box-sizing:border-box}
.fmt-row{display:flex;align-items:center;gap:4px;flex-wrap:wrap;margin:4px 0}
.fmt-row button{color:inherit;border:1px solid transparent;background:transparent;border-radius:6px;min-height:42px;padding:4px 9px;font:inherit;font-size:14px;cursor:pointer}
.fmt-row button:is(:hover,:focus-visible){border-color:currentColor}
.fmt-row button[aria-pressed=true]{background:color-mix(in srgb,currentColor 14%,transparent);border-color:currentColor}
.fmt-preview{padding:8px 2px 10px;white-space:pre-wrap;line-height:1.65;overflow-wrap:anywhere}
.fmt-preview small{display:block;opacity:.85}
.fmt-preview[hidden]{display:none}
.fmt-mask[aria-expanded=false]{box-shadow:0 0 0 1px #9999}
.fmt-mask[aria-expanded=true]{background:color-mix(in srgb,currentColor 12%,transparent)}
.fmt-mask:focus-visible{outline:2px solid currentColor}
@media(max-width:380px){.fmt-row button{padding:3px 5px;font-size:13px}}
`,document.head.append(C);const S=typeof Intl.Segmenter=="function"?new Intl.Segmenter(void 0,{granularity:"grapheme"}):null;function D(o,{text:l,bits:m}){o.replaceChildren();function d(b,r,p){for(let f=r,c;f<p;f=c){for(c=f+1;c<p&&m[c]===m[f];)c++;let i=document.createTextNode(l.slice(f,c));for(const[w,h]of[[1,"strong"],[2,"s"]])if(m[f]&w){const u=document.createElement(h);u.append(i),i=u}b.append(i)}}for(let b=0,r;b<l.length;b=r){let h=function(u){i.setAttribute("aria-expanded",String(u)),i.replaceChildren(),u?(d(i,f,c),i.title=v("再次隐藏","Hide text"),i.removeAttribute("aria-label")):(i.title=v("点击显示文字","Reveal text"),i.setAttribute("aria-label",i.title),i.textContent=w||" ")};var y=h;const p=m[b]&4;for(r=b+1;r<l.length&&(m[r]&4)===p;)r++;if(!p){d(o,b,r);continue}const f=b,c=r,i=document.createElement("span");i.className="fmt-mask",i.setAttribute("role","button"),i.tabIndex=0;const w=Array.from(S?S.segment(l.slice(f,c)):l.slice(f,c),u=>{const k=u.segment??u;return k===`
`?k:/[\u2e80-\u9fff\uac00-\ud7af\uff01-\uff60\p{Extended_Pictographic}]/u.test(k)?" ":" "}).join("");h(!1),i.onclick=()=>h(i.getAttribute("aria-expanded")!=="true"),i.onkeydown=u=>{(u.key==="Enter"||u.key===" ")&&(u.preventDefault(),u.repeat||i.click())},o.append(i)}}function E(o,l){const m=Array(o.length).fill(0);if(Array.isArray(l))for(const d of l)!Array.isArray(d)||d.length!==3||!d.every(Number.isSafeInteger)||d[0]<0||d[1]>o.length||d[0]>=d[1]||d[2]<1||d[2]>7||m.fill(d[2],d[0],d[1]);return{text:o,bits:m}}function F(o,l){l.format?.text&&Array.isArray(l.format.ranges)&&D(o,E(l.format.text,l.format.ranges))}function j(o){const l=document.createElement("div"),m=document.createElement("div"),d=document.createElement("small"),y=document.createElement("div");l.className="fmt-row",l.setAttribute("role","group"),l.ariaLabel=v("文字格式","Formatting"),m.className="fmt-preview",m.hidden=!0,d.textContent=v("发表效果","Preview"),m.append(d,y);const b=[v("粗体","Bold"),v("删除线","Strike"),v("隐藏文字","Spoiler")].map((e,t)=>{const n=document.createElement("button");n.type="button",n.dataset.bit=1<<t;const a=document.createElement(["strong","s","span"][t]);return a.textContent=["B","S","▰"][t],a.setAttribute("aria-hidden","true"),n.append(a," "+e),l.append(n),n});o.before(l),o.after(m);let r=E("",[]),p=0,f=-1,c=null;function i(){const e=r.bits.some(Boolean);m.hidden=!e,e?D(y,r):y.replaceChildren(),h()}function w(){let e=o.selectionStart,t=o.selectionEnd;return e&&/[\uDC00-\uDFFF]/.test(o.value[e])&&e--,t&&/[\uDC00-\uDFFF]/.test(o.value[t])&&t++,[e,t]}function h(){const[e,t]=w();(e!==f||e!==t)&&(p=0,f=-1);for(const n of b){const a=+n.dataset.bit;n.setAttribute("aria-pressed",String(e===t?!!(p&a):r.bits.slice(e,t).every(g=>g&a)))}}for(const e of b)e.onmousedown=t=>t.preventDefault(),e.onclick=()=>{const[t,n]=w(),a=+e.dataset.bit;if(t===n)p^=a,f=t;else{const g=r.bits.slice(t,n).every(s=>s&a);for(let s=t;s<n;s++)r.bits[s]=g?r.bits[s]&~a:r.bits[s]|a}o.focus({preventScroll:!0}),o.setSelectionRange(t,n),i(),o.dispatchEvent(new Event("input",{bubbles:!0}))};document.addEventListener("selectionchange",()=>{document.activeElement===o&&r.text===o.value&&h()}),o.addEventListener("select",h),o.addEventListener("beforeinput",()=>{c=w()}),o.addEventListener("input",()=>{const e=r.text,t=o.value;if(e===t){c=null;return}let n=0,a=0;const g=c?c[0]:e.length;for(;n<g&&n<t.length&&e[n]===t[n];)n++;for(;a<Math.min(e.length,t.length)-n&&e[e.length-1-a]===t[t.length-1-a]&&(!c||a<e.length-c[1]);)a++;const s=e.length-a,x=t.length-n-a;let A=p;n<s?A=r.bits.slice(n,s).reduce((N,z)=>N|z,p):n>0&&n<e.length&&(A|=r.bits[n-1]&r.bits[n]),r.bits.splice(n,s-n,...Array(x).fill(A)),r.text=t,c=null,f=o.selectionEnd,i()},!0);function u(e=!1){const t=r.text;if(t!==o.value)throw new Error("Draft changed");const n=e?t.length-t.trimStart().length:0,a=e?t.trimEnd().length:t.length,g=[];for(let s=n,x;s<a;s=x){for(x=s+1;x<a&&r.bits[s]===r.bits[x];)x++;r.bits[s]&&g.push([s-n,x-n,r.bits[s]])}return g.length?g:void 0}function k(e){r=E(o.value,e?.ranges),p=0,f=-1,c=null,i()}function L(){const e=u();if(!e?.some(a=>a[2]&4))return{body:r.text,ranges:e};let t="",n=0;for(const[a,g,s]of e)s&4&&(t+=r.text.slice(n,a)+"■■■",n=g);return{body:t+r.text.slice(n),localText:r.text,ranges:e}}o.fx={restore:k,spans:u,pack:L},k()}return{render:F,mount:j}})();
  const runtime = window.__ktDiscussionRuntime;
  const context = runtime?.getContext();
  const mount = document.getElementById('kt-public-discussion');
  if (!mount || !context?.pageKey || runtime.mode !== 'production' || !runtime.transport) return;

  const words = context.locale === 'en' ? {
    title: 'Discussion', explainer: 'Comments and replies are public.',
    empty: 'No comments yet.',
    locked: 'This discussion is locked. Existing comments remain available.', guest: 'Guest',
    maintainer: 'Maintainer', pinned: 'Pinned', hidden: 'This comment was hidden by the maintainer.',
    deleted: 'This comment was deleted.', fragment: 'Referenced section',
    loadMore: 'Load more', loading: 'Loading discussion…', error: 'Couldn’t load the discussion.',
    retry: 'Try again', count: number => `${number} ${number === 1 ? 'comment' : 'comments'}`,
    replyTo: name => `Reply to ${name}`, replyHidden: 'Reply to a hidden comment', replyDeleted: 'Reply to a deleted comment', replyUnavailable: 'Reply to an unavailable comment', targetUnavailable: 'You can’t reply to this post. Your draft is still here. Choose another comment to reply to.',
    replies: 'Replies', all: 'All discussions', missing: 'This comment is unavailable.',
    add: 'Add a comment', reply: 'Reply', report: 'Report', name: 'Nickname (optional)', body: 'Comment',
    identity: 'You don’t need an account. Anyone can use the same nickname.', rootSubmit: 'Post comment',
    replySubmit: 'Post reply', cancel: 'Cancel', posting: 'Posting…',
    rootSuccess: 'Comment posted.', replySuccess: 'Reply posted.',
    emptyBody: 'Enter a comment.', nameLong: 'Use up to 40 characters for your nickname.',
    bodyLong: 'Comment must be 2,000 characters or fewer.',
    badHash: 'This section link is too long.', badName: 'Choose another nickname or leave it blank.', reservedName: 'This nickname is reserved. Choose another or leave it blank.', invalidFormat: 'Check the text formatting and try again.',
    verifyWait: 'Complete verification before posting.',
    verifyLoad: 'Verification couldn’t load. Please try again.',
    verifyFailed: 'Verification failed. Please try again.',
    rateLimited: 'You’re posting too quickly. Please wait and try again.',
    postFailed: 'Couldn’t post your comment. Your draft is still here — please try again.',
    postUnknown: 'Your post may have gone through. Your draft is still here. Refresh and check before posting again.',
    checkedNotPosted: 'I checked. My post isn’t there.', refresh: 'Refresh', refreshed: 'Discussion refreshed.',
    manualRefreshFailed: 'We couldn’t refresh the discussion. You can still read the comments already on screen. Try again.',
    postLocked: 'This discussion is locked. Your draft is still here.',
    refreshFailed: 'Your comment was posted, but the discussion couldn’t refresh. Reload the page to see it.',
    verifyRetry: 'Try verification again',
    subscriptionOptIn: 'Email me when someone directly replies to this comment (optional)', subscriptionEmail: 'Email for reply notifications',
    subscriptionPrivacy: 'Your email stays private. Verify it within 24 hours to get notifications for 365 days. You can’t change the address later, but you can unsubscribe from any notification email.',
    subscriptionSending: 'Comment posted. Requesting email verification…', subscriptionRequest: 'Send verification email',
    subscriptionRetry: 'Retry subscription only', subscriptionCheck: 'Check subscription status',
    subscriptionInvalid: 'Your comment was posted. Enter a valid email below to request verification. You don’t need to post again.',
    subscriptionUnavailable: 'Your comment was posted. Try subscribing again later without reposting.',
    subscriptionRate: 'Your comment was posted. Please wait before trying to subscribe again.',
    subscriptionFixed: 'Your comment was posted. You can’t change the email address. Check your subscription status.',
    subscriptionProofMissing: 'Your comment was posted, but this browser couldn’t set up reply notifications.',
    subscriptionChecking: 'Your comment was posted. Checking your subscription…',
    subscriptionStates: {
      not_requested: 'Your comment was posted. You haven’t requested a verification email yet.',
      verification_pending: 'Your comment was posted. The email service accepted the request, but we can’t confirm delivery. Notifications start once you verify your address.',
      verification_failed: 'Your comment was posted. Please retry the subscription without reposting.',
      verification_unknown: 'Your comment was posted. Check your subscription status before requesting another email.',
      active: 'Your comment was posted and your email is verified. You’ll get notifications for direct replies.',
      cancelled: 'Comment posted. This subscription was cancelled.', expired: 'Comment posted. This subscription expired.',
    },
    reactions: 'Emoji reactions', reactionNames: { like: 'Helpful', heart: 'Thanks', smile: 'Happy', celebrate: 'Celebrate', thinking: 'Thinking', sad: 'Sympathy' },
    reactionAdd: 'Add a reaction', reactionChoose: 'Choose an emoji', reactionSaving: 'Saving reaction…',
    reactionRate: 'Too many reaction changes. Please wait and try again.',
    reactionUnknown: 'Reaction state is uncertain. Reload reactions before making another change.',
    reactionReadFailed: 'Couldn’t load reactions. Comments remain available.', reactionReadRetry: 'Reload reactions',
    reactionStorage: 'Reactions require browser storage. Counts remain available.', reactionUnavailable: 'Reactions are unavailable for this comment.',
  } : {
    title: '讨论', explainer: '评论和回复会公开显示。',
    empty: '还没有评论。',
    locked: '讨论已锁定，仍可查看已有评论。', guest: '访客',
    maintainer: '维护者', pinned: '置顶', hidden: '此评论已由维护者隐藏。',
    deleted: '此评论已删除。', fragment: '对应段落',
    loadMore: '加载更多', loading: '正在加载讨论…', error: '无法加载讨论。',
    retry: '重试', count: number => `${number} 条评论`, replyTo: name => `回复 ${name}`, replyHidden: '回复已隐藏的评论', replyDeleted: '回复已删除的评论', replyUnavailable: '回复当前不可用的评论', targetUnavailable: '已无法回复这条评论，草稿还在。请选择其他评论。', replies: '回复', all: '全站讨论', missing: '此评论当前不可用。',
    add: '发表评论', reply: '回复', report: '举报', name: '昵称（可选）', body: '评论',
    identity: '无需注册，昵称可以重复。', rootSubmit: '发表评论',
    replySubmit: '发布回复', cancel: '取消', posting: '正在发布…',
    rootSuccess: '评论已发布。', replySuccess: '回复已发布。',
    emptyBody: '请输入评论内容。', nameLong: '昵称不能超过 40 个字符。',
    bodyLong: '评论不能超过 2,000 个字符。',
    badHash: '对应段落链接过长。', badName: '请换个昵称或留空。', reservedName: '这个昵称已保留，请换个昵称或留空。', invalidFormat: '文字格式未被接受，请检查格式后重试。',
    verifyWait: '请先完成验证，再发布评论。',
    verifyLoad: '验证组件无法加载，请重试。',
    verifyFailed: '验证失败，请重试。',
    rateLimited: '提交过于频繁，请稍后再试。',
    postFailed: '评论没发出去，草稿还在，请重试。',
    postUnknown: '发布结果不确定，评论可能已发布。草稿仍保留，请先刷新核对讨论，再决定是否重新提交。',
    checkedNotPosted: '已确认没发出去', refresh: '刷新', refreshed: '讨论已刷新。',
    manualRefreshFailed: '刷新失败，现有评论仍保留，请重试。',
    postLocked: '讨论已锁定，你的草稿还在。',
    refreshFailed: '评论已发布，但讨论区未能刷新。重新加载页面即可查看。',
    verifyRetry: '重试验证',
    subscriptionOptIn: '有人直接回复此评论时邮件提醒我（可选）', subscriptionEmail: '回复提醒邮箱',
    subscriptionPrivacy: '邮箱不会公开。请在 24 小时内完成验证，验证后可接收 365 天的回复通知。订阅邮箱不能更换，你可以随时通过邮件退订。',
    subscriptionSending: '评论已发布，正在请求验证邮件…', subscriptionRequest: '发送验证邮件',
    subscriptionRetry: '仅重试订阅', subscriptionCheck: '查看订阅状态',
    subscriptionInvalid: '评论已发布，请在下方填写有效邮箱以接收验证邮件，无需重发评论。',
    subscriptionUnavailable: '评论已发布，但暂时无法订阅。请稍后重试订阅，无需重发评论。',
    subscriptionRate: '评论已发布，请稍后再试一次订阅。',
    subscriptionFixed: '评论已发布，订阅邮箱不能更换。请查看订阅状态。',
    subscriptionProofMissing: '评论已发布，但当前浏览器未能设置回复通知。',
    subscriptionChecking: '评论已发布，正在查询订阅状态…',
    subscriptionStates: {
      not_requested: '评论已发布，还没有请求验证邮件。',
      verification_pending: '评论已发布，邮件服务已收到请求，但暂时无法确认邮件是否送达。验证邮箱后才会收到回复通知。',
      verification_failed: '评论已发布，但验证请求失败。请重试订阅，无需重发评论。',
      verification_unknown: '评论已发布，请先查看订阅状态，再决定是否重试，无需重发评论。',
      active: '评论已发布。邮箱已验证，直接回复提醒已启用。',
      cancelled: '评论已发布。此订阅已取消。', expired: '评论已发布。此订阅已过期。',
    },
    reactions: 'Emoji 反应', reactionNames: { like: '有帮助', heart: '感谢', smile: '开心', celebrate: '庆祝', thinking: '疑惑', sad: '难过、共情' },
    reactionAdd: '添加反应', reactionChoose: '选择表情', reactionSaving: '正在保存反应…',
    reactionRate: '反应操作过于频繁，请稍后重试。',
    reactionUnknown: '反应状态暂不确定。请先重新读取反应，再进行修改。',
    reactionReadFailed: '无法读取反应；现有评论仍可查看。', reactionReadRetry: '重新读取反应',
    reactionStorage: '反应需要浏览器本地存储；仍可查看数量。', reactionUnavailable: '此评论当前不能修改反应。',
  };
  const dateFormat = new Intl.DateTimeFormat(context.locale, {
    year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
  });
  const make = (tag, className, value) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (value !== undefined) element.textContent = value;
    return element;
  };

  const section = make('section', 'kt-discussion');
  section.setAttribute('aria-labelledby', 'kt-discussion-title');
  const heading = make('h2', '', words.title);
  heading.id = 'kt-discussion-title';
  const headingRow = make('div', 'kt-discussion-heading');
  const refreshButton = make('button', 'kt-discussion-action kt-discussion-refresh', words.refresh);
  refreshButton.type = 'button';
  const hubLink = make('a', 'kt-discussion-hub-link', words.all);
  hubLink.href = context.locale === 'en' ? '/en/discussions.html' : '/discussions.html';
  headingRow.append(heading, refreshButton, hubLink);
  const status = make('div', 'kt-discussion-status');
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  const postNotice = make('div', 'kt-discussion-post-notice');
  postNotice.setAttribute('role', 'status');
  postNotice.setAttribute('aria-live', 'polite');
  postNotice.tabIndex = -1;
  const lockedNotice = make('p', 'kt-discussion-locked', words.locked);
  lockedNotice.hidden = true;
  const rootAction = make('button', 'kt-discussion-action kt-discussion-add', words.add);
  rootAction.type = 'button'; rootAction.hidden = true;
  const composerHost = make('div', 'kt-discussion-composer-host');
  composerHost.hidden = true;
  const comments = make('div', 'kt-discussion-comments');
  const more = make('button', 'kt-discussion-action', words.loadMore);
  more.type = 'button'; more.hidden = true;
  section.append(headingRow, status, postNotice, lockedNotice,
    rootAction, composerHost, comments, more);
  mount.append(section);window.route19?.('launch',section);
  mount.hidden = false;

  const community = window.etheriaCommunity;
  const writeEnabled = typeof runtime.transport.postComment === 'function';
  const reportEnabled = false;
  const subscriptionEnabled = false;
  const state = { activeVersion: context.guideVersion, pages: new Map(), pending: false,
    uncertainTargets: new Set(), drafts: new Map(), activeTarget: null, activeReply: null, opener: null, posting: false, threadLocked: false };
  // Reactions are an independent, optional transport capability. No comment state is reused.
  const reactionProtocol = { reactionVersion: runtime.transport.reactionVersion };
  if (community) Object.assign(words.reactionNames, {
    surprised: community.t('惊讶','Surprised'), thanks: community.t('谢谢','Thank you')
  });
  const reactionTypes = ['like', 'heart', 'smile', 'celebrate', 'thinking', ...(reactionProtocol.reactionVersion >= 2 ? ['sad'] : []), ...(community ? ['surprised','thanks'] : [])];
  const reactionEmoji = { like: '👍', heart: '❤️', smile: '😄', celebrate: '🎉', thinking: '🤔', sad: '😢', surprised: '😮', thanks: '🙏' };
  const reactionEnabled = typeof runtime.transport.readReactions === 'function';
  const reactionWriteEnabled = reactionEnabled && typeof runtime.transport.setReaction === 'function';
  const reactionVisitorKey = 'carambi:etheria:emoji-visitor:v1';
  const reactionStates = new Map();
  let reactionViewGeneration = 0, reactionIdentityGeneration = 0, reactionReadScheduled = false;
  let reactionMenuId = null;
  function getReactionVisitor() {
    try {
      const stored = localStorage.getItem(reactionVisitorKey);
      if (typeof stored === 'string' && /^[0-9a-f]{64}$/.test(stored)) return stored;
      const bytes = crypto.getRandomValues(new Uint8Array(32));
      const value = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
      localStorage.setItem(reactionVisitorKey, value);
      return localStorage.getItem(reactionVisitorKey) === value ? value : null;
    } catch { return null; }
  }
  let reactionVisitor = reactionEnabled ? getReactionVisitor() : null;
  function syncReactionIdentity() {
    if (!reactionEnabled) return;
    const visitor = getReactionVisitor();
    if (visitor === reactionVisitor) return;
    reactionVisitor = visitor; reactionIdentityGeneration++;
    for (const [id, item] of reactionStates) {
      if (item.data) item.data = { ...item.data, selected: [] };
      item.dataView = -1; item.uncertain = true; paintReaction(id);
    }
    closeReactionMenu(); scheduleReactionRead();
  }
  const exactReactionKeys = (value, keys) => value && typeof value === 'object' && !Array.isArray(value) &&
    Object.keys(value).length === keys.length && keys.every(key => Object.hasOwn(value, key));
  function validReaction(row, id) {
    return exactReactionKeys(row, ['commentId', 'counts', 'selected', 'canReact']) && row.commentId === id &&
      exactReactionKeys(row.counts, reactionTypes) && reactionTypes.every(type => Number.isSafeInteger(row.counts[type]) && row.counts[type] >= 0) &&
      Array.isArray(row.selected) && new Set(row.selected).size === row.selected.length &&
      row.selected.every(type => reactionTypes.includes(type) && row.counts[type] > 0) && typeof row.canReact === 'boolean';
  }
  function reactionState(id) {
    if (!reactionStates.has(id)) reactionStates.set(id, {
      data: null, dataView: -1, revision: 0, readSerial: 0, pending: false, uncertain: false, error: '',
    });
    return reactionStates.get(id);
  }
  function reactionPanel(id) {
    return [...section.querySelectorAll('.kt-discussion-reactions')].find(panel => panel.dataset.commentId === id);
  }
  function positionReactionMenu() {
    const panel = reactionPanel(reactionMenuId);
    const menu = panel?.querySelector('.kt-discussion-reaction-menu');
    const add = panel?.querySelector('.kt-discussion-reaction-add');
    if (!menu || !add) return;
    const viewport = window.visualViewport;
    const gap = 6, edge = 8, leftEdge = (viewport?.offsetLeft ?? 0) + edge, topEdge = (viewport?.offsetTop ?? 0) + edge;
    const width = viewport?.width ?? innerWidth, height = viewport?.height ?? innerHeight;
    const rightEdge = leftEdge + width - edge * 2, bottomEdge = topEdge + height - edge * 2;
    menu.style.maxWidth = `${Math.max(0, width - edge * 2)}px`;
    menu.style.maxHeight = `${Math.max(0, height - edge * 2)}px`;
    const anchor = add.getBoundingClientRect(), size = menu.getBoundingClientRect();
    const left = Math.max(leftEdge, Math.min(anchor.left, rightEdge - size.width));
    const toolbar = panel.closest('.kt-discussion-actions')?.getBoundingClientRect() ?? anchor;
    const below = Math.max(anchor.bottom, toolbar.bottom) + gap;
    const above = Math.min(anchor.top, toolbar.top) - gap - size.height;
    const preferredTop = below + size.height > bottomEdge && above >= topEdge ? above : below;
    const top = Math.max(topEdge, Math.min(preferredTop, bottomEdge - size.height));
    menu.style.left = `${left}px`; menu.style.top = `${top}px`;
  }
  function closeReactionMenu(restoreFocus = false) {
    const id = reactionMenuId;
    reactionMenuId = null;
    if (id) {
      paintReaction(id);
      if (restoreFocus) reactionPanel(id)?.querySelector('.kt-discussion-reaction-add')?.focus({ preventScroll: true });
    }
  }
  function paintReaction(id) {
    const panel = reactionPanel(id);
    if (!panel) return;
    const item = reactionState(id), data = item.data;
    const enabled = reactionWriteEnabled && !!reactionVisitor && data?.canReact === true &&
      item.dataView === reactionViewGeneration && !item.pending && !item.uncertain;
    const focused = panel.contains(document.activeElement) ? document.activeElement : null;
    const focusType = focused?.dataset.reactionType ?? (focused ? item.focusType : null);
    const focusMenu = !!focused?.closest('.kt-discussion-reaction-menu');
    const focusedRetry = focused?.classList.contains('kt-discussion-reaction-retry');
    const x = scrollX, y = scrollY;
    // A local notice can change the height above an editor the user is typing in.
    const editor = document.activeElement?.closest('.kt-discussion-composer') ? document.activeElement : null;
    const editorTop = editor?.getBoundingClientRect().top;
    panel.replaceChildren();
    panel.setAttribute('aria-busy', String(item.pending));
    const chips = make('div', 'kt-discussion-reaction-chips');
    for (const type of reactionTypes) {
      if (!data?.counts[type]) continue;
      const selected = data.selected.includes(type);
      const button = make('button', 'kt-discussion-reaction-chip', `${reactionEmoji[type]} ${data.counts[type]}${selected ? ' ✓' : ''}`);
      button.type = 'button'; button.dataset.reactionType = type;
      button.setAttribute('aria-label', `${words.reactionNames[type]} · ${data.counts[type]}`);
      button.setAttribute('aria-pressed', String(selected)); button.disabled = !enabled;
      button.addEventListener('click', () => writeReaction(id, type));
      chips.append(button);
    }
    const add = make('button', 'kt-discussion-reaction-add', '＋');
    add.type = 'button'; add.setAttribute('aria-label', words.reactionAdd);
    add.setAttribute('aria-haspopup', 'menu'); add.setAttribute('aria-expanded', String(reactionMenuId === id));
    add.disabled = !enabled;
    add.addEventListener('click', () => {
      if (reactionMenuId === id) { closeReactionMenu(true); return; }
      closeReactionMenu(); reactionMenuId = id; paintReaction(id);
      reactionPanel(id)?.querySelector('[role="menuitemcheckbox"]')?.focus({ preventScroll: true });
    });
    chips.append(add); panel.append(chips);
    if (reactionMenuId === id && enabled) {
      const menu = make('div', 'kt-discussion-reaction-menu'); menu.setAttribute('role', 'menu');
      menu.setAttribute('aria-label', words.reactionChoose);
      for (const type of reactionTypes) {
        const selected = data.selected.includes(type);
        const button = make('button', 'kt-discussion-reaction-option', `${reactionEmoji[type]}${selected ? ' ✓' : ''}`);
        button.type = 'button'; button.dataset.reactionType = type;
        button.setAttribute('role', 'menuitemcheckbox'); button.setAttribute('aria-checked', String(selected));
        button.setAttribute('aria-label', words.reactionNames[type]);
        button.addEventListener('click', () => writeReaction(id, type));
        menu.append(button);
      }
      menu.addEventListener('keydown', event => {
        const options = [...menu.querySelectorAll('button')], index = options.indexOf(document.activeElement);
        let next;
        if (['ArrowRight', 'ArrowDown'].includes(event.key)) next = (index + 1) % options.length;
        if (['ArrowLeft', 'ArrowUp'].includes(event.key)) next = (index - 1 + options.length) % options.length;
        if (event.key === 'Home') next = 0;
        if (event.key === 'End') next = options.length - 1;
        if (next !== undefined) { event.preventDefault(); options[next].focus({ preventScroll: true }); }
      });
      panel.append(menu);
    } else if (reactionMenuId === id) reactionMenuId = null;
    const notice = make('p', 'kt-discussion-reaction-status'); notice.setAttribute('role', 'status');
    notice.setAttribute('aria-live', 'polite');
    if (item.pending) notice.textContent = words.reactionSaving;
    else if (item.error) notice.textContent = item.error;
    else if (!reactionVisitor) notice.textContent = words.reactionStorage;
    else if (data?.canReact === false) notice.textContent = words.reactionUnavailable;
    if (notice.textContent) panel.append(notice);
    if (item.error && !item.pending) {
      const retry = make('button', 'kt-discussion-reaction-retry', words.reactionReadRetry); retry.type = 'button';
      retry.addEventListener('click', () => readReactionIds([id])); panel.append(retry);
    }
    if (focused) {
      const replacement = focusType ? panel.querySelector(`${focusMenu ? '.kt-discussion-reaction-menu ' : '.kt-discussion-reaction-chips '}[data-reaction-type="${focusType}"]`) :
        focusedRetry ? panel.querySelector('.kt-discussion-reaction-retry') : panel.querySelector('.kt-discussion-reaction-add');
      const fallback = panel.querySelector('.kt-discussion-reaction-add');
      const focusable = replacement && !replacement.disabled ? replacement : fallback && !fallback.disabled ? fallback : null;
      if (focusable) focusable.focus({ preventScroll: true });
      else panel.focus({ preventScroll: true });
    }
    const nextY = editor?.isConnected ? scrollY + editor.getBoundingClientRect().top - editorTop : y;
    scrollTo(x, nextY);
    positionReactionMenu();
  }
  function makeReactionPanel(id) {
    const panel = make('div', 'kt-discussion-reactions'); panel.dataset.commentId = id; panel.tabIndex = -1;
    panel.setAttribute('role', 'group'); panel.setAttribute('aria-label', words.reactions);
    return panel;
  }
  async function readReactionIds(ids) {
    if (!reactionEnabled || !ids.length) return;
    const view = reactionViewGeneration, identity = reactionIdentityGeneration;
    const captures = new Map(ids.map(id => {
      const entry = reactionState(id);
      return [id, { revision: entry.revision, serial: ++entry.readSerial }];
    }));
    const current = id => {
      const item = reactionState(id), capture = captures.get(id);
      return view === reactionViewGeneration && identity === reactionIdentityGeneration &&
        item.revision === capture.revision && item.readSerial === capture.serial && !item.pending;
    };
    const input = { ...reactionProtocol, pageKey: context.pageKey, locale: context.locale, commentIds: ids };
    if (reactionVisitor) input.visitorId = reactionVisitor;
    try {
      const response = await runtime.transport.readReactions(input);
      if (response?.ok !== true || !Array.isArray(response.reactions) || response.reactions.length !== ids.length ||
          new Set(response.reactions.map(row => row?.commentId)).size !== ids.length ||
          !response.reactions.every(row => ids.includes(row?.commentId) && validReaction(row, row.commentId))) throw Error('INVALID_REACTION_RESPONSE');
      for (const data of response.reactions) {
        if (!current(data.commentId)) continue;
        const item = reactionState(data.commentId);
        item.data = { ...data, counts: { ...data.counts }, selected: [...data.selected] }; item.dataView = view; item.error = ''; item.uncertain = false; paintReaction(data.commentId);
      }
    } catch {
      for (const id of ids) if (current(id)) {
        const item = reactionState(id); item.error = item.uncertain ? words.reactionUnknown : words.reactionReadFailed;
        paintReaction(id);
      }
    }
  }
  function scheduleReactionRead() {
    if (!reactionEnabled || reactionReadScheduled) return;
    reactionReadScheduled = true;
    queueMicrotask(async () => {
      reactionReadScheduled = false;
      const ids = [...new Set([...section.querySelectorAll('.kt-discussion-reactions')].map(panel => panel.dataset.commentId))];
      for (let index = 0; index < ids.length; index += 50) await readReactionIds(ids.slice(index, index + 50));
    });
  }
  async function writeReaction(id, type) {
    syncReactionIdentity();
    const item = reactionState(id), data = item.data;
    if (!reactionWriteEnabled || !reactionVisitor || item.pending || item.uncertain || item.dataView !== reactionViewGeneration ||
        data?.canReact !== true || !reactionTypes.includes(type)) return;
    const view = reactionViewGeneration, identity = reactionIdentityGeneration;
    const intent = data.selected.includes(type) ? 'remove' : 'add';
    // The stable panel temporarily owns focus while its disabled children are rebuilt.
    // Completion restores the intended chip/add only if the user still focuses this panel.
    if (reactionPanel(id)?.contains(document.activeElement)) item.focusType = type;
    item.pending = true; item.revision++; item.error = ''; closeReactionMenu(); paintReaction(id);
    let needsRead = false;
    try {
      const response = await runtime.transport.setReaction({ ...reactionProtocol, pageKey: context.pageKey, locale: context.locale,
        commentId: id, type, visitorId: reactionVisitor, intent });
      if (response?.ok !== true || !validReaction(response.reaction, id)) throw Error('INVALID_REACTION_RESPONSE');
      if (view === reactionViewGeneration && identity === reactionIdentityGeneration) {
        item.data = { ...response.reaction, counts: { ...response.reaction.counts }, selected: [...response.reaction.selected] }; item.dataView = view; item.uncertain = false;
      } else { item.uncertain = true; needsRead = true; }
    } catch (error) {
      if (error?.status === 429 && view === reactionViewGeneration && identity === reactionIdentityGeneration) {
        item.error = words.reactionRate;
      } else {
        item.uncertain = true; needsRead = true; item.error = words.reactionUnknown;
      }
    } finally {
      item.pending = false; item.revision++; paintReaction(id);
      if (needsRead) await readReactionIds([id]);
    }
  }
  if (reactionEnabled) {
    window.addEventListener('resize', positionReactionMenu);
    window.addEventListener('scroll', positionReactionMenu, { passive: true });
    window.visualViewport?.addEventListener('resize', positionReactionMenu);
    window.visualViewport?.addEventListener('scroll', positionReactionMenu, { passive: true });
    document.addEventListener('click', event => {
      if (reactionMenuId && !event.composedPath().includes(reactionPanel(reactionMenuId))) closeReactionMenu();
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && reactionMenuId) { event.preventDefault(); closeReactionMenu(true); }
    });
    window.addEventListener('storage', event => {
      if (event.key !== reactionVisitorKey && event.key !== null) return;
      syncReactionIdentity();
      closeReactionMenu(); scheduleReactionRead();
    });
  }
  const requestFor = (guideVersion, cursor = null, section = 'current') => ({
    site: context.site, locale: context.locale, pageKey: context.pageKey, guideVersion, cursor, section,
  });
  // Older records can omit edition metadata. Never render a response
  // explicitly belonging to the other game edition.
  const wrongEdition = row => (row.pageKey != null && row.pageKey !== context.pageKey) ||
    (row.publicationLocale != null && row.publicationLocale !== context.locale) ||
    (row.locale != null && row.locale !== context.locale) ||
    (row.guideVersion != null && row.guideVersion !== context.guideVersion) ||
    (row.discussionScope != null && row.discussionScope !== 'versioned');
  const read = async (guideVersion, cursor, target = null, afterReply = null) => {
    const response = await runtime.transport.readDiscussion({...requestFor(guideVersion, cursor), target, afterReply});
    if (response?.ok !== true || !response.thread || !Array.isArray(response.currentVersion?.comments) ||
        response.currentVersion.guideVersion !== guideVersion || !Array.isArray(response.earlierVersions) ||
        wrongEdition(response.thread) || response.currentVersion.comments.some(root =>
          wrongEdition(root) || (community && !community.validRoot(root)) || root.replies?.some(wrongEdition))) {
      throw Error('INVALID_DISCUSSION_RESPONSE');
    }
    return response;
  };
  function message(kind, retry, anchor = postNotice) {
    status.replaceChildren();
    if (!kind) return;
    // Keep a pagination retry beside the button that initiated the read.
    anchor.before(status);
    status.append(make('span', '', kind === 'loading' ? words.loading : words.error));
    if (kind === 'error') {
      const button = make('button', 'kt-discussion-action', words.retry);
      button.type = 'button';
      button.addEventListener('click', retry);
      status.append(button);
    }
  }
  function busy(value) {
    state.pending = value;
    refreshButton.disabled = value || state.posting;
    updateSubmit();
    comments.setAttribute('aria-busy', String(value));
    more.disabled = value;
    rootAction.disabled = value;
    section.querySelectorAll('.kt-discussion-reply-action').forEach(button => { button.disabled = value; });
    if (!value) replayLocation();
  }
  function dateTime(value) {
    const time = make('time', 'kt-discussion-time');
    time.dateTime = value;
    const date = new Date(value);
    time.textContent = Number.isNaN(date.getTime()) ? value : dateFormat.format(date);
    return time;
  }
  // Keep raw pages/seen IDs/cursors intact; project only the public display tree.
  function projectRoots(roots) {
    return roots.flatMap(root => {
      // A paged thread can have visible replies beyond its initial window.
      if (community) return root.status === 'published' || root.publishedReplies > 0 ? [root] : [];
      // Legacy root pagination returns the complete flat reply list.
      // Keep anonymous context only when this tree still has published content.
      if (root.status !== 'published' && !(root.replies ?? []).some(reply => reply.status === 'published')) return [];
      const referenced = new Set((root.replies ?? []).filter(reply => reply.status === 'published').map(reply => reply.replyToCommentId).filter(Boolean));
      const replies = (root.replies ?? []).filter(reply => reply.status !== 'deleted' || referenced.has(reply.id));
      return [{ ...root, replies }];
    });
  }
  function visibleCount(page) {
    return projectRoots(page.comments).reduce((count, root) => count + 1 + root.replies.length, 0);
  }
  function findReply(id) {
    const pages = [[state.pages.get(state.activeVersion), 'current']];
    for (const [page, section] of pages) for (const root of page?.comments ?? []) {
      const comment = root.id === id ? root : (root.replies ?? []).find(reply => reply.id === id);
      if (comment) return { comment, root, section };
    }
    return null;
  }
  function replyAllowed(found) {
    return !!found && !state.threadLocked && found.root.status === 'published' &&
      found.root.canReply === true && found.comment.status === 'published' && found.comment.canReply === true;
  }
  function author(comment) {
    return community ? community.author(comment, words.guest) : comment.displayName || words.guest;
  }
  function replyLabel(comment) {
    if (community && comment?.status === 'withdrawn') return community.t('回复已撤回的留言','Reply to a withdrawn comment');
    if (comment?.status === 'published') return words.replyTo(author(comment));
    if (comment?.status === 'hidden') return words.replyHidden;
    if (comment?.status === 'deleted') return words.replyDeleted;
    return words.replyUnavailable;
  }
  function replyUrl(id) {
    const url = new URL(location.href);
    if (community) url.search = '';
    url.searchParams.delete('discussionVersion'); url.searchParams.delete('discussionScope');
    url.hash = `etheria-comment-${id}`;
    return url.href;
  }
  // BEGIN SHARED COMMENT BODY DISCLOSURE (generated)
  /* Shared comment disclosure; vendored into each guide's existing discussion UI. */
  function createCommentBodyDisclosure({ make, prefix, locale }) {
    const labels = locale === 'en'
      ? { expand: 'Show more', collapse: 'Show less' }
      : { expand: '展开全文', collapse: '收起全文' };
    // Keep choices across pagination and refresh; measure actual wrapped lines, not characters.
    const expandedIds = new Set();
    const controls = new Map();
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(entries => {
      // Defer layout-affecting updates outside ResizeObserver delivery.
      requestAnimationFrame(() => {
        for (const { target } of entries) controls.get(target)?.update();
      });
    }) : null;
    const collapsedClass = `${prefix}-discussion-body-collapsed`;
    function render(article, comment) {
      const body = make('p', `${prefix}-discussion-body`, comment.body ?? '');
      richText.render(body,comment);
      body.id = `${prefix}-body-${comment.id}`;
      const toggle = make('button', `${prefix}-discussion-body-toggle`);
      toggle.type = 'button'; toggle.hidden = true;
      toggle.setAttribute('aria-controls', body.id);
      const update = () => {
        const expanded = expandedIds.has(comment.id);
        body.classList.toggle(collapsedClass, !expanded);
        const lineHeight = parseFloat(getComputedStyle(body).lineHeight);
        const hidden = !Number.isFinite(lineHeight) || body.scrollHeight <= lineHeight * 5 + 1;
        if (toggle.hidden !== hidden) toggle.hidden = hidden;
        const label = expanded ? labels.collapse : labels.expand;
        if (toggle.textContent !== label) toggle.textContent = label;
        if (toggle.getAttribute('aria-expanded') !== String(expanded)) toggle.setAttribute('aria-expanded', String(expanded));
      };
      toggle.addEventListener('click', () => {
        if (expandedIds.has(comment.id)) {
          expandedIds.delete(comment.id);
          update();
          if (!toggle.hidden) toggle.scrollIntoView({ block: 'nearest' });
        } else {
          expandedIds.add(comment.id);
          update();
        }
      });
      controls.set(body, { update, id: comment.id });
      // Avoid a full-text flash before measuring the mounted content.
      body.classList.toggle(collapsedClass, !expandedIds.has(comment.id));
      article.append(body, toggle);
    }
    function reset() {
      observer?.disconnect();
      controls.clear();
    }
    function refresh() {
      for (const [body, control] of controls) {
        control.update();
        observer?.observe(body);
      }
    }
    function revealTarget(target) {
      const body = target.querySelector(`:scope > .${prefix}-discussion-body`);
      const control = controls.get(body);
      if (control) {
        expandedIds.add(control.id);
        control.update();
      }
    }
    if (!observer) window.addEventListener('resize', refresh);
    return Object.freeze({ render, reset, refresh, revealTarget });
  }
  // END SHARED COMMENT BODY DISCLOSURE
  const bodyDisclosure = createCommentBodyDisclosure({ make, prefix: 'kt', locale: context.locale });
  const pendingReplies = new WeakSet();
  function renderComment(comment, isRoot, root = comment, byId = null) {
    if (community && isRoot) byId = community.protect(root);
    const article = make('article', isRoot ? 'kt-discussion-comment' : 'kt-discussion-reply');
    article.dataset.commentId = comment.id;
    article.id = `etheria-comment-${comment.id}`;
    article.tabIndex = -1;
    const published = comment.status === 'published';
    if (published) {
      const meta = make('div', 'kt-discussion-meta');
      if (community && isRoot) {
        for (const label of community.labels(comment)) meta.append(make('span','et-topic',label));
      }
      meta.append(make('strong', 'kt-discussion-author', author(comment)));
      if (community) window.characterBadges?.append(meta,comment.badge);
      if (community && (isRoot || (root.status === 'published' && comment.isStarter)))
        meta.append(make('span','kt-discussion-tag et-starter',community.t('楼主','OP')));
      if (comment.authorKind === 'maintainer') meta.append(make('span', 'kt-discussion-tag', words.maintainer));
      if (isRoot && comment.authorKind === 'maintainer' && comment.pinnedAt)
        meta.append(make('span', 'kt-discussion-tag', words.pinned));
      meta.append(dateTime(comment.createdAt));
      article.append(meta);
      if (!isRoot && comment.replyToCommentId) {
        const target = community && (!community.uuid(comment.replyToCommentId) || comment.replyTo?.id !== comment.replyToCommentId)
          ? null : comment.replyTo;
        const original = target && byId?.get(target.id);
        const knownTarget = ['published', 'hidden', 'deleted', 'withdrawn'].includes(target?.status);
        const label = replyLabel(target?.status === 'published' && original ? original : target);
        const reference = make(knownTarget ? 'a' : 'span', 'kt-discussion-reply-reference', label);
        community?.quote(reference, original, target, make);
        reference.dataset.replyToCommentId = comment.replyToCommentId;
        if (knownTarget) {
          reference.href = replyUrl(comment.replyToCommentId);
          reference.addEventListener('click', event => {
            if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            event.preventDefault(); history.pushState(null, '', reference.href); followLocation();
          });
        }
        article.append(reference);
      }
      if (community) community.body(article, comment, make, bodyDisclosure);
      else bodyDisclosure.render(article, comment);
      const actions = make('div', 'kt-discussion-actions');
      if (reactionEnabled && root.status === 'published') actions.append(makeReactionPanel(comment.id));
      if (isRoot && typeof comment.pageHash === 'string' && /^#[^?#]{1,255}$/.test(comment.pageHash)) {
        const anchor = make('a', 'kt-discussion-fragment', words.fragment);
        anchor.href = context.pagePath + comment.pageHash;
        actions.append(anchor);
      }
      if (window.etheriaShareComment) actions.append(window.etheriaShareComment(comment.id, isRoot));window.route19?.('row',actions,comment,root);
      if (writeEnabled && replyAllowed({ comment, root })) {
        const replyAction = make('button', 'kt-discussion-action kt-discussion-reply-action', words.reply);
        replyAction.type = 'button'; replyAction.disabled = state.pending;
        writing?.describe(replyAction, `reply:${comment.id}`);
        replyAction.addEventListener('click', () => openComposer(`reply:${comment.id}`, replyAction));
        actions.append(replyAction);
      }
      if (community) ownerActions(actions, comment, isRoot);
      if (reportEnabled) {
        const reportAction = make('button', 'kt-discussion-action kt-discussion-report-action', words.report);
        reportAction.type = 'button';
        reportAction.addEventListener('click', () => window.__ktFeedbackDialog?.openReport(comment.id, reportAction));
        actions.append(reportAction);
      }
      if (actions.childElementCount) article.append(actions);
    } else {
      article.append(make('p', 'kt-discussion-tombstone',
        community && comment.status === 'withdrawn' ? community.t('这条留言已由作者撤回。','Withdrawn by the author.')
          : comment.status === 'hidden' ? words.hidden : words.deleted));
      article.append(dateTime(comment.createdAt));
    }
    if (isRoot && Array.isArray(comment.replies) && comment.replies.length) {
      const replies = make('div', 'kt-discussion-replies');
      replies.setAttribute('aria-label', words.replies);
      for (const reply of comment.replies) {
        if (root.extras?.has(reply.id)) replies.append(make('p','et-reply-gap',community.t('链接指向的回复','Linked reply')));
        replies.append(renderComment(reply, false, root, byId));
      }
      article.append(replies);
    }
    if (community && isRoot && root.nextReply) {
      const next = make('button', 'kt-discussion-action et-reply-more',
        community.t('加载更多回复', 'Load more replies') + ' · ' + root.replies.length + '/' + root.replyCount);
      next.type = 'button';
      if (pendingReplies.has(root)) {
        next.disabled = true;
        next.textContent = words.loading;
      }
      next.onclick = () => moreReplies(root, next);
      article.append(next);
    }
    return article;
  }
  async function addTarget(page, id) {
    if (page.comments.some(root => root.id === id || root.replies.some(row => row.id === id))) return true;
    const response = await read(context.guideVersion, null, id);
    const [slice] = response.currentVersion.comments;
    if (!slice || (slice.id !== id && !slice.replies.some(row => row.id === id))) return false;
    const root = page.comments.find(row => row.id === slice.id);
    if (root) community.merge(root, slice, id);
    else {
      if (slice.replies.findIndex(row => row.id === id) >= 2) slice.extras = new Set([id]);
      slice.linked = true;
      page.comments.unshift(slice);
      page.seen.add(slice.id);
    }
    page.status = response.thread.status;
    return true;
  }
  async function appendWindow(root, current = () => true) {
    const cursor = root.nextReply;
    const response = await read(context.guideVersion, null, root.id, cursor);
    const [slice] = response.currentVersion.comments;
    if (!slice || slice.id !== root.id || !slice.replies.length || slice.nextReply === cursor ||
        (slice.nextReply && root.replies.some(r => r.id === slice.nextReply && !root.extras?.has(r.id))))
      throw Error('INVALID_REPLY_WINDOW');
    if (root.nextReply !== cursor || !current()) return;
    community.merge(root, slice);
    return response.thread.status;
  }
  async function moreReplies(root, button) {
    if (state.pending || state.posting || pendingReplies.has(root) || !root.nextReply) return;
    const page = state.pages.get(state.activeVersion);
    const start = root.replies.length - (root.extras?.size || 0);
    pendingReplies.add(root);
    button.disabled = true;
    button.textContent = words.loading;
    // Other roots can load independently. A full refresh replaces their objects.
    const current = () => page === state.pages.get(state.activeVersion) && page.comments.includes(root);
    const mounted = () => document.getElementById('etheria-comment-' + root.id)?.querySelector('.et-reply-more');
    let retry = true;
    try {
      const status = await appendWindow(root, () => current() && !state.pending && !state.posting);
      if (!status) return;
      page.status = status;
      const top = mounted()?.getBoundingClientRect().top;
      const focused = document.activeElement === button;
      pendingReplies.delete(root);
      retry = false;
      renderPage();
      const first = document.getElementById('etheria-comment-' + root.replies[start]?.id);
      if (first && top >= 0 && top < innerHeight) {
        if (focused) first.focus({preventScroll:true});
        scrollBy({top:first.getBoundingClientRect().top - top, behavior:'instant'});
      }
    } catch {
      retry = true;
    } finally {
      pendingReplies.delete(root);
      const next = retry && current() && mounted();
      if (next) {
        next.disabled = false;
        next.textContent = community.t('回复加载失败，重试','Could not load replies. Retry');
      }
    }
  }

  const expiryTimers = new Set();
  function ownerActions(actions, comment, isRoot) {
    const own = runtime.transport.control(comment.id);
    if (!own || comment.authorKind !== 'guest') return;
    const {t} = community;
    function action(kind, label) {
      const button = make('button','kt-discussion-action et-owner',label);
      button.type = 'button';
      button.dataset.action = kind;
      button.onclick = async () => {
        if (state.pending || state.posting) return;
        const withdraw = kind === 'withdraw';
        if (withdraw && !confirm(t('撤回这条留言？撤回后无法恢复，其他人的回复会保留。',
            'Withdraw this comment? This cannot be undone. Replies will remain.'))) return;
        const found = findReply(comment.id);
        if (!found) return;
        busy(true); button.disabled = true;
        try {
          await runtime.transport.change(comment.id, kind, !comment.resolved);
          if (withdraw) {
            Object.assign(found.comment, {status:'withdrawn', body:null, displayName:null, canReply:false, pageHash:null});window.route19?.('remove',found.comment.id);
            if (!isRoot) found.root.publishedReplies = Math.max(0, found.root.publishedReplies - 1);
            for (const row of found.root.replies) {
              if (row.replyToCommentId === comment.id) row.replyTo = {id:comment.id, status:'withdrawn'};
            }
          } else found.root.resolved = !comment.resolved;
          renderPage();
          postNotice.textContent = withdraw ? t('留言已撤回。','Comment withdrawn.') :
            found.root.resolved ? t('已标记为已解决。','Marked as solved.') : t('已恢复为待解答。','Marked as unresolved.');
          const target = document.getElementById('etheria-comment-' + comment.id) || postNotice;
          target.focus({preventScroll:true});
          target.scrollIntoView({block:'nearest'});
        } catch {
          button.disabled = false;
          let note = actions.querySelector('.et-control-error');
          if (!note) {
            note = make('span','et-control-error');
            note.setAttribute('role','alert');
            actions.append(note);
          }
          note.textContent = t('无法确认操作结果，请先刷新核对。','Could not confirm this change. Refresh to check.');
        } finally { busy(false); }
      };
      actions.append(button);
      return button;
    }
    if (isRoot && comment.category === 'help')
      action('resolve', comment.resolved ? t('改为待解答','Reopen question') : t('标记已解决','Mark as solved'));
    const left = own.until - Date.now();
    if (left > 0) {
      const button = action('withdraw', t('撤回','Withdraw'));
      button.title = t('发表后 15 分钟内可撤回','You can withdraw this post within 15 minutes.');
      expiryTimers.add(setTimeout(() => button.remove(), left));
    }
  }

  function renderPage() {
    const page = state.pages.get(state.activeVersion);
    if (!page) return;
    for (const timer of expiryTimers) clearTimeout(timer);
    expiryTimers.clear();
    reactionViewGeneration++;
    state.threadLocked = page.status === 'locked';
    lockedNotice.hidden = page.status !== 'locked';
    rootAction.hidden = !writeEnabled || state.threadLocked || state.activeVersion !== context.guideVersion;
    rootAction.disabled = state.pending || state.posting;
    writing?.describe(rootAction, 'root');
    bodyDisclosure.reset();
    comments.replaceChildren();
    const visibleRoots = projectRoots(page.comments);
    if (visibleRoots.length) visibleRoots.forEach(comment => comments.append(renderComment(comment, true)));
    else if (!page.nextCursor) comments.append(make('p', 'kt-discussion-empty', words.empty));
    more.hidden = !page.nextCursor;
    more.disabled = state.pending;
    bodyDisclosure.refresh();
    if (state.activeTarget === 'root' && (state.threadLocked || state.activeVersion !== context.guideVersion))
      closeComposer(false);
    else placeComposer();
    section.querySelectorAll('.kt-discussion-reactions').forEach(panel => paintReaction(panel.dataset.commentId));
    scheduleReactionRead();
    paintSubscription();
  }

  const form = make('form', 'kt-discussion-composer');
  form.noValidate = true;
  const identity = make('p', 'kt-discussion-identity', words.explainer + (context.locale === 'en' ? ' ' : '') + words.identity);
  const composerTarget = make('p', 'kt-discussion-composer-target'); composerTarget.hidden = true;
  const nameLabel = make('label', '', words.name);
  nameLabel.htmlFor = 'kt-discussion-name';
  const nameInput = make('input', 'kt-discussion-input');
  nameInput.id = 'kt-discussion-name'; nameInput.type = 'text'; nameInput.autocomplete = 'off';
  const nameError = make('p', 'kt-discussion-field-error');
  nameError.id = 'kt-discussion-name-error'; nameInput.setAttribute('aria-describedby', nameError.id);
  // This preference belongs to the browser, never to a comment or visitor ID.
  const nickname = (() => {
    const english = context.locale === 'en';
    const key = 'guide:remembered-name:v1:et:' + context.locale;
    const row = make('div','comment-name-choice');
    row.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;gap:.2rem .8rem;font-size:.9em;grid-column:1/-1';
    const label = make('label');
    label.style.cssText = 'display:flex;align-items:center;gap:.45rem;min-height:2.4rem;cursor:pointer;font-weight:400;margin:0';
    const check = make('input');
    check.type = 'checkbox'; check.autocomplete = 'off';
    check.style.cssText = 'width:1.1rem;height:1.1rem;margin:0;flex:none';
    label.append(check, english ? 'Remember my nickname on this device' : '在此设备记住昵称');
    const clear = make('button','',english ? 'Forget nickname' : '清除已存昵称');
    clear.type = 'button';
    clear.style.cssText = 'background:none;color:inherit;border:0;text-decoration:underline;font:inherit;cursor:pointer;min-height:2.4rem;padding:0';
    const note = make('small'); note.setAttribute('role','status');
    row.append(label,clear,note);
    let saved = '', edited = false;
    function unavailable() {
      check.checked = false; check.disabled = true;
      note.textContent = english ? 'Nickname storage is unavailable. You can still post.' : '浏览器无法保存昵称，仍可正常发言。';
    }
    function read() {
      try {
        const value = localStorage.getItem(key) || '';
        return value.length <= 80 && points(value) <= 40 ? value : '';
      } catch { unavailable(); return ''; }
    }
    function sync(draftName) {
      check.disabled = false; note.textContent = '';
      saved = read(); check.checked = !!saved; clear.hidden = !saved;
      edited = draftName != null;
      nameInput.value = draftName ?? saved;
    }
    function forget() {
      try { localStorage.removeItem(key); }
      catch {
        check.checked = !!saved;
        note.textContent = english ? 'Could not remove your saved nickname.' : '未能清除已存昵称。';
        return false;
      }
      clear.hidden = true; saved = ''; check.checked = false; note.textContent = '';
      return true;
    }
    check.onchange = () => {
      if (!check.checked && saved) forget();
      else note.textContent = check.checked ? (english ? 'Saved after you post.' : '发表成功后保存。') : '';
    };
    clear.onclick = () => {
      const wasSaved = nameInput.value === saved;
      if (!forget()) return;
      if (wasSaved) {
        nameInput.value = '';
        nameInput.dispatchEvent(new Event('input',{bubbles:true}));
      }
      nameInput.focus();
    };
    nameInput.addEventListener('input', () => { edited = true; });
    function refresh() {
      if (read() === saved) return;
      sync(edited ? nameInput.value : undefined);
    }
    window.addEventListener('storage', event => { if (!event.key || event.key === key) refresh(); });
    window.addEventListener('pageshow', event => { if (event.persisted) refresh(); });
    return {row, sync, draft: () => edited ? nameInput.value : undefined,
      commit(value) {
        if (!check.checked || !value.trim() || read() !== saved) return;
        try { localStorage.setItem(key,value.trim()); } catch { unavailable(); }
      }
    };
  })();

  const bodyLabel = make('label', '', words.body);
  bodyLabel.htmlFor = 'kt-discussion-new-body';
  const bodyInput = make('textarea', 'kt-discussion-input');
  bodyInput.id = 'kt-discussion-new-body'; bodyInput.rows = 5;
  const bodyError = make('p', 'kt-discussion-field-error');
  bodyError.id = 'kt-discussion-body-error'; bodyInput.setAttribute('aria-describedby', bodyError.id);
  const subscriptionOptions = make('div', 'kt-discussion-subscription-options');
  subscriptionOptions.hidden = !subscriptionEnabled;
  const optInLabel = make('label', 'kt-discussion-subscription-optin-label');
  const optIn = make('input', 'kt-discussion-subscription-optin'); optIn.type = 'checkbox'; optIn.checked = false;
  optInLabel.append(optIn, make('span', '', words.subscriptionOptIn));
  const draftEmailWrap = make('div', 'kt-discussion-subscription-email-wrap'); draftEmailWrap.hidden = true;
  const draftEmailLabel = make('label', '', words.subscriptionEmail); draftEmailLabel.htmlFor = 'kt-discussion-subscription-email';
  const draftEmail = make('input', 'kt-discussion-input kt-discussion-subscription-email');
  draftEmail.id = 'kt-discussion-subscription-email'; draftEmail.type = 'email'; draftEmail.autocomplete = 'off'; draftEmail.maxLength = 254;
  const subscriptionPrivacy = make('p', 'kt-discussion-subscription-note', words.subscriptionPrivacy);
  draftEmailWrap.append(draftEmailLabel, draftEmail, subscriptionPrivacy); subscriptionOptions.append(optInLabel, draftEmailWrap);
  const honeypot = make('input', 'kt-discussion-honeypot');
  honeypot.type = 'text'; honeypot.name = 'website'; honeypot.autocomplete = 'off';
  honeypot.tabIndex = -1; honeypot.setAttribute('aria-hidden', 'true');
  const verifySlot = make('div', 'kt-discussion-turnstile');
  const formStatus = make('p', 'kt-discussion-form-status');
  formStatus.setAttribute('role', 'status'); formStatus.setAttribute('aria-live', 'polite');
  const verifyRetry = make('button', 'kt-discussion-action', words.verifyRetry);
  verifyRetry.type = 'button'; verifyRetry.hidden = true;
  const actions = make('div', 'kt-discussion-composer-actions');
  const submit = make('button', 'kt-discussion-action kt-discussion-submit', words.rootSubmit);
  submit.type = 'submit'; submit.disabled = true;
  const cancel = make('button', 'kt-discussion-action', words.cancel);
  cancel.type = 'button';
  const checkedNotPosted = make('button', 'kt-discussion-action kt-discussion-confirm-unposted', words.checkedNotPosted);
  checkedNotPosted.type = 'button'; checkedNotPosted.hidden = true;
  actions.append(submit, checkedNotPosted, cancel);
  form.append(composerTarget, identity, nameLabel, nameInput, nameError, nickname.row, bodyLabel, bodyInput, bodyError,
    subscriptionOptions, honeypot, verifySlot, formStatus, verifyRetry, actions);
  richText.mount(bodyInput);
  const badges = community && writeEnabled ? window.characterBadges?.create(nameInput,saveDraft) : null;
  if (writeEnabled) composerHost.append(form);
  const fields = community?.editor(make, bodyLabel, saveDraft);
  const writing = writeEnabled ? window.createEtheriaComposer?.({
    context, edition: runtime.getFeedbackContext()?.guideVersion, state, words, make, bodyInput, bodyError, fieldError
  }) : null;

  const privatePanel = make('section', 'kt-discussion-subscription-panel'); privatePanel.hidden = true;
  const privateStatus = make('p', 'kt-discussion-subscription-status'); privateStatus.setAttribute('role', 'status'); privateStatus.setAttribute('aria-live', 'polite');
  const privateEmailWrap = make('div', 'kt-discussion-subscription-private-email');
  const privateEmailLabel = make('label', '', words.subscriptionEmail); privateEmailLabel.htmlFor = 'kt-discussion-subscription-retry-email';
  const privateEmail = make('input', 'kt-discussion-input'); privateEmail.type = 'email'; privateEmail.autocomplete = 'off'; privateEmail.maxLength = 254;
  privateEmail.id = 'kt-discussion-subscription-retry-email'; privateEmailWrap.append(privateEmailLabel, privateEmail);
  const privateActions = make('div', 'kt-discussion-subscription-actions');
  const privateRetry = make('button', 'kt-discussion-action kt-discussion-subscription-retry', words.subscriptionRequest); privateRetry.type = 'button';
  const privateCheck = make('button', 'kt-discussion-action kt-discussion-subscription-check', words.subscriptionCheck); privateCheck.type = 'button';
  privateActions.append(privateRetry, privateCheck); privatePanel.append(privateStatus, privateEmailWrap, privateActions); postNotice.after(privatePanel);
  let subscriptionGeneration = 0, subscriptionJob = null;
  const subscriptionStates = ['not_requested', 'verification_pending', 'verification_failed', 'verification_unknown', 'active', 'cancelled', 'expired'];
  const subscriptionEmailValid = value => typeof value === 'string' && value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  function subscriptionProof() {
    try { const bytes = new Uint8Array(32); crypto.getRandomValues(bytes); return [...bytes].map(byte => byte.toString(16).padStart(2, '0')).join(''); }
    catch { return null; }
  }
  function currentSubscription(job) {
    const latest = runtime.getContext();
    return job === subscriptionJob && job.generation === subscriptionGeneration && mount.isConnected &&
      latest?.pageKey === job.pageKey && latest?.locale === job.locale && state.activeVersion === job.viewVersion;
  }
  function paintSubscription() {
    const editor = document.activeElement?.closest('.kt-discussion-composer') ? document.activeElement : null;
    const top = editor?.getBoundingClientRect().top, x = scrollX;
    const job = subscriptionJob; privatePanel.hidden = !job || !currentSubscription(job);
    if (!privatePanel.hidden) {
      privateStatus.textContent = job.pending ? (job.checking ? words.subscriptionChecking : words.subscriptionSending) : job.message || words.subscriptionStates[job.state];
      privateEmailWrap.hidden = job.emailFixed || !job.proof || ['active', 'cancelled', 'expired'].includes(job.state);
      privateEmail.disabled = job.pending; privateRetry.disabled = privateCheck.disabled = job.pending;
      privateRetry.hidden = !job.proof || !job.mayRetry || !['not_requested', 'verification_failed'].includes(job.state);
      privateRetry.textContent = job.emailFixed ? words.subscriptionRetry : words.subscriptionRequest;
      privateCheck.hidden = !job.proof || ['active', 'cancelled', 'expired'].includes(job.state);
    }
    if (editor?.isConnected) scrollTo(x, scrollY + editor.getBoundingClientRect().top - top);
  }
  async function subscriptionAction(job, checking = false) {
    if (!currentSubscription(job) || job.pending || !job.proof || (!checking && (!job.mayRetry || !['not_requested', 'verification_failed'].includes(job.state)))) return;
    if (!checking && !job.emailFixed) {
      job.email = privateEmail.value.trim();
      if (!subscriptionEmailValid(job.email)) { job.message = words.subscriptionInvalid; privateEmail.setAttribute('aria-invalid', 'true'); paintSubscription(); return; }
      privateEmail.removeAttribute('aria-invalid');
    }
    job.pending = true; job.checking = checking; job.message = ''; if (!checking) job.emailFixed = true; paintSubscription();
    const input = { commentId: job.commentId, pageKey: job.pageKey, locale: job.locale, subscriptionProof: job.proof };
    if (!checking) input.email = job.email;
    try {
      const response = await runtime.transport[checking ? 'readSubscriptionStatus' : 'enrollSubscription'](input);
      const row = response?.subscription;
      if (response?.ok !== true || !row || !subscriptionStates.includes(row.state) || typeof row.mayRetry !== 'boolean' ||
          !Object.keys(row).every(key => ['state', 'mayRetry', 'expiresAt'].includes(key)) ||
          (row.expiresAt !== undefined && (typeof row.expiresAt !== 'string' || !Number.isFinite(Date.parse(row.expiresAt)) || new Date(row.expiresAt).toISOString() !== row.expiresAt))) throw Error('SUBSCRIPTION_UNKNOWN');
      job.state = row.state; job.mayRetry = row.mayRetry;
    } catch (error) {
      if (error?.code === 'SUBSCRIPTION_EMAIL_INVALID' && !checking) {
        job.state = 'not_requested'; job.emailFixed = false; job.mayRetry = true; job.message = words.subscriptionInvalid;
      } else if (['SUBSCRIPTION_UNAVAILABLE', 'SUBSCRIPTION_RATE_LIMITED'].includes(error?.code)) {
        job.state = 'verification_failed'; job.mayRetry = !checking; job.message = error.code === 'SUBSCRIPTION_RATE_LIMITED' ? words.subscriptionRate : words.subscriptionUnavailable;
      } else if (error?.code === 'SUBSCRIPTION_EMAIL_FIXED') {
        job.state = 'verification_unknown'; job.mayRetry = false; job.message = words.subscriptionFixed;
      } else {
        job.state = 'verification_unknown'; job.mayRetry = false;
      }
    } finally { job.pending = false; if (currentSubscription(job)) paintSubscription(); }
  }
  function beginSubscription(snapshot, commentId) {
    if (!snapshot.optIn || snapshot.generation !== subscriptionGeneration || !subscriptionEnabled) return;
    const job = { ...snapshot, commentId, emailFixed: false, pending: false, state: 'not_requested', mayRetry: true, message: '' };
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(commentId ?? '') || !job.proof) { job.proof = null; job.message = words.subscriptionProofMissing; job.mayRetry = false; }
    subscriptionJob = job; privateEmail.value = job.email; privateEmail.removeAttribute('aria-invalid'); paintSubscription();
    if (job.proof && subscriptionEmailValid(job.email)) void subscriptionAction(job);
    else if (job.proof) { job.message = words.subscriptionInvalid; paintSubscription(); }
  }
  privateRetry.addEventListener('click', () => { if (subscriptionJob) void subscriptionAction(subscriptionJob); });
  privateCheck.addEventListener('click', () => { if (subscriptionJob) void subscriptionAction(subscriptionJob, true); });

  let widgetId = null;
  let token = null;
  let widgetGeneration = 0;
  const points = value => Array.from(value).length;
  function saveDraft() {
    if (state.activeTarget) state.drafts.set(state.activeTarget,
      { name: nickname.draft(), badgeChoice: badges?.draft(), body: bodyInput.value, ranges:bodyInput.fx.spans(), sourceHash:state.sourceHash, ...fields?.values(), optIn: subscriptionEnabled && optIn.checked, email: draftEmail.value });
  }
  function fieldError(input, messageNode, messageText) {
    messageNode.textContent = messageText || '';
    if (messageText) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  }
  for (const [field, note] of [[nameInput, nameError], [bodyInput, bodyError]]) {
    field.addEventListener('input', () => {
      if (!note.textContent) return;
      if (formStatus.textContent === note.textContent) formStatus.textContent = '';
      fieldError(field, note, '');
    });
  }
  function clearFieldErrors() {
    fieldError(nameInput, nameError, '');
    fieldError(bodyInput, bodyError, '');
  }
  // A URL fragment can outlive the section that the reader is discussing.
  // Only an explicit choice or a validated draft can attach a section.
  const sourceRow = make('div', 'discussion-source');
  const sourceLabel = make('label', '', context.locale === 'en' ? 'Section' : '关联');
  const sourceSelect = make('select', 'kt-discussion-input');
  sourceSelect.id = sourceLabel.htmlFor = 'kt-discussion-source';
  const sourceClear = make('button', '', context.locale === 'en' ? 'Remove' : '取消关联');
  sourceClear.type = 'button';
  const sourceField = make('div', 'discussion-source-field');
  const sourceText = make('span', 'kt-discussion-input');
  sourceText.setAttribute('aria-hidden', 'true');
  sourceField.append(sourceText, sourceSelect);
  sourceRow.append(sourceLabel, sourceField, sourceClear);
  sourceRow.hidden = true;
  form.prepend(sourceRow);
  function showSource(target, draft) {
    sourceRow.hidden = true;
    sourceSelect.replaceChildren();
    state.sourceHash = '';
    if (target !== 'root') return;
    const english = context.locale === 'en';
    sourceSelect.add(new Option(english ? 'This page' : '本页', ''));
    const labels = new Map(), options = [];
    for (const h of document.querySelectorAll('main#quarto-document-content section[id] > :is(h2,h3,h4,h5,h6)')) {
      const section = h.parentElement;
      if (!/^[\p{L}\p{N}_.:-]+$/u.test(section.id)) continue;
      const hash = '#' + encodeURIComponent(section.id);
      if (hash.length > 256 || runtime.getContentHash(hash, true) !== hash) continue;
      if (h.closest('details:not([open]),[hidden],[aria-hidden=true],.collapse:not(.show),[inert]') || !h.getClientRects().length) {
        // A saved stage may be folded again. Never print its hidden heading.
        if (hash === draft?.sourceHash)
          sourceSelect.add(new Option(english ? 'Saved section (collapsed)' : '草稿关联的小节（已折叠）', hash));
        continue;
      }
      const copy = h.cloneNode(true);
      copy.querySelectorAll('button,script,style,svg,[aria-hidden=true],.visually-hidden,.gr-control,.anchorjs-link,.header-anchor,[hidden],.anchor-section,details').forEach(n => n.remove());
      const title = copy.textContent.replace(/\s+/g, ' ').trim().slice(0,110);
      if (!title) continue;
      const parent = section.parentElement.closest('section[id]');
      const group = labels.get(parent);
      labels.set(section, title);
      options.push({title, hash, group});
    }
    const seen = new Set(), repeated = new Set();
    for (const {title} of options) {
      if (seen.has(title)) repeated.add(title);
      seen.add(title);
    }
    for (const {title, hash, group} of options) {
      sourceSelect.add(new Option(group && repeated.has(title) ? group + ' · ' + title : title, hash));
    }
    if (typeof draft?.sourceHash === 'string') sourceSelect.value = draft.sourceHash;
    if (sourceSelect.selectedIndex < 0) sourceSelect.selectedIndex = 0;
    sourceRow.hidden = sourceSelect.length < 2;
    syncSource();
  }
  function syncSource() {
    state.sourceHash = sourceSelect.value;
    sourceClear.hidden = !state.sourceHash;
    sourceText.textContent = sourceSelect.selectedOptions[0]?.textContent || '';
  }
  sourceSelect.onchange = () => {
    if (state.posting || state.activeTarget !== 'root') return;
    syncSource();
    saveDraft(); writing?.save();
  };
  sourceClear.onclick = () => {
    sourceSelect.value = '';
    sourceSelect.dispatchEvent(new Event('change'));
    sourceSelect.focus({preventScroll:true});
  };

  function updateSubmit() {
    sourceClear.disabled = sourceSelect.disabled = state.posting;
    badges?.lock(state.posting || state.uncertainTargets.has(state.activeTarget));
    fields?.lock(state.posting);
    const uncertain = state.uncertainTargets.has(state.activeTarget);
    submit.disabled = state.posting || state.pending || uncertain || !token || !state.activeTarget ||
      (state.activeTarget.startsWith('reply:') && !replyAllowed(findReply(state.activeTarget.slice(6))));
    checkedNotPosted.hidden = !uncertain;
    checkedNotPosted.disabled = state.posting || state.pending ||
      (state.activeTarget?.startsWith('reply:') && !replyAllowed(findReply(state.activeTarget.slice(6))));
  }
  function clearWidget() {
    widgetGeneration++;
    token = null;
    if (widgetId !== null && window.turnstile) {
      try { window.turnstile.remove(widgetId); } catch { /* A failed widget is already unusable. */ }
    }
    widgetId = null;
    verifySlot.replaceChildren();
    updateSubmit();
  }
  async function renderChallenge(messageText = words.verifyWait) {
    clearWidget();
    if (!state.activeTarget || !writeEnabled) return;
    if (state.activeTarget.startsWith('reply:') && !replyAllowed(findReply(state.activeTarget.slice(6)))) {
      formStatus.textContent = state.threadLocked ? words.postLocked : words.targetUnavailable; verifyRetry.hidden = true; return;
    }
    const generation = widgetGeneration;
    formStatus.textContent = messageText;
    verifyRetry.hidden = true;
    try {
      const turnstile = await runtime.ensureTurnstile();
      if (generation !== widgetGeneration || !state.activeTarget) return;
      const compactTurnstile = verifySlot.getBoundingClientRect().width < 300;
      widgetId = turnstile.render(verifySlot, {
        sitekey: runtime.transport.turnstileSitekey, action: 'discussion_post',
        theme: 'auto', size: compactTurnstile ? 'compact' : 'flexible',
        'response-field': false,
        callback(value) {
          if (generation !== widgetGeneration || state.posting) return;
          token = value; updateSubmit(); verifyRetry.hidden = true;
          if (formStatus.textContent === words.verifyWait || formStatus.textContent === words.verifyLoad)
            formStatus.textContent = '';
        },
        'error-callback'() {
          if (generation !== widgetGeneration) return true;
          token = null; updateSubmit(); formStatus.textContent = words.verifyLoad;
          verifyRetry.hidden = false; return true;
        },
        'expired-callback'() {
          if (generation === widgetGeneration) renderChallenge(words.verifyWait);
        },
        'timeout-callback'() {
          if (generation === widgetGeneration) renderChallenge(words.verifyWait);
        },
      });
    } catch {
      if (generation !== widgetGeneration) return;
      token = null; updateSubmit(); formStatus.textContent = words.verifyLoad;
      verifyRetry.hidden = false;
    }
  }
  function closeComposer(restoreFocus = true) {
    if (!state.activeTarget) return;
    saveDraft();
    writing?.close();
    const opener = state.opener;
    state.activeTarget = null; state.activeReply = null; state.opener = null;
    clearWidget();
    composerHost.hidden = true;
    comments.before(composerHost);
    if (restoreFocus && opener?.isConnected && !opener.hidden) opener.focus({ preventScroll: true });
  }
  function placeComposer() {
    if (!state.activeTarget) return;
    if (state.activeTarget === 'root') {
      if (rootAction.hidden) { closeComposer(false); return; }
      headingRow.after(composerHost); composerTarget.hidden = true; delete composerTarget.dataset.replyToCommentId;
    } else {
      const targetId = state.activeTarget.slice(6);
      const found = findReply(targetId);
      const article = document.getElementById(`etheria-comment-${targetId}`);
      const action = article?.querySelector(':scope > .kt-discussion-actions > .kt-discussion-reply-action');
      composerTarget.hidden = false;
      composerTarget.dataset.replyToCommentId = targetId;
      const allowed = replyAllowed(found);
      fields?.inherit(found?.comment.spoiler);
      composerTarget.textContent = found?.comment.status === 'published' && !allowed ? words.replyUnavailable : replyLabel(found?.comment);
      if (!found && state.activeReply?.section === 'current' && state.activeReply.guideVersion !== state.activeVersion) { closeComposer(false); return; }
      if (action && allowed) {
        const wasUnavailable = state.activeReply?.unavailable === true;
        state.activeReply = { rootId: found.root.id, guideVersion: found.root.guideVersion, section: found.section, unavailable: false };
        state.opener = action;
        action.parentElement.after(composerHost);
        if (wasUnavailable && !state.uncertainTargets.has(state.activeTarget)) renderChallenge();
      } else {
        if (state.activeReply) state.activeReply.unavailable = true;
        comments.before(composerHost);
        clearWidget(); formStatus.textContent = state.threadLocked ? words.postLocked : words.targetUnavailable; verifyRetry.hidden = true;
      }
    }
    composerHost.hidden = false; updateSubmit();
  }
  function openComposer(target, opener) {
    if (!writeEnabled || state.threadLocked || state.posting || state.pending) return;
    const found = target.startsWith('reply:') ? findReply(target.slice(6)) : null;
    if (target.startsWith('reply:') && !replyAllowed(found)) return;
    if (state.activeTarget === target) { nameInput.focus(); return; }
    if (state.activeTarget) closeComposer(false);
    state.activeTarget = target; state.activeReply = found ? { rootId: found.root.id, guideVersion: found.root.guideVersion, section: found.section } : null; state.opener = opener;
    const draft = writing?.restore(target) ?? state.drafts.get(target);
    showSource(target, draft);
    nickname.sync(draft?.name); badges?.restore(draft?.badgeChoice); bodyInput.value = draft?.body ?? ''; bodyInput.fx.restore(draft);
    fields?.open(found, draft);
    optIn.checked = draft?.optIn === true; draftEmail.value = draft?.email ?? ''; draftEmailWrap.hidden = !optIn.checked;
    honeypot.value = '';
    clearFieldErrors(); postNotice.textContent = '';
    submit.textContent = target === 'root' ? words.rootSubmit : words.replySubmit;
    placeComposer();
    nameInput.focus({ preventScroll: true });
    if (state.uncertainTargets.has(target)) {
      clearWidget(); formStatus.textContent = words.postUnknown; verifyRetry.hidden = true; updateSubmit();
    } else renderChallenge();
  }
  function validateDraft(target) {
    clearFieldErrors();
    const name = nameInput.value.trim();
    const body = bodyInput.value.trim();
    if((bodyInput.fx.spans(true)?.length||0)>128) {
      fieldError(bodyInput, bodyError, document.documentElement.lang.startsWith('en')?'Too many formatting changes. Remove a few and try again.':'格式过多，请减少几处后再发表。'); return false;
    }
    let valid = true;
    if (points(name) > 40) { fieldError(nameInput, nameError, words.nameLong); valid = false; }
    if (!body) { fieldError(bodyInput, bodyError, words.emptyBody); valid = false; }
    else if (points(body) > 2000) { fieldError(bodyInput, bodyError, words.bodyLong); valid = false; }
    const hash = target === 'root' ? runtime.getContentHash() : '';
    if (target === 'root' && (points(hash) > 256 || (hash && !hash.startsWith('#')))) {
      formStatus.textContent = words.badHash; valid = false;
    }
    if (!valid) (nameInput.hasAttribute('aria-invalid') ? nameInput : bodyInput).focus();
    return valid;
  }
  async function refreshDiscussion(postedId = null) {
    saveDraft();
    const selectedVersion = state.activeVersion;
    const activeReplyId = state.activeTarget?.startsWith('reply:') ? state.activeTarget.slice(6) : null;
    const activeRootId = activeReplyId ? state.activeReply?.rootId : null;
    const previous = state.pages.get(selectedVersion)?.comments ?? [];
    const expected = previous.filter(row => !row.linked).length;
    const response = await read(selectedVersion, null);
    const {comments: roots, nextCursor} = response.currentVersion;
    const page = {status: response.thread.status, comments: [...roots], seen: new Set(roots.map(root => root.id)), nextCursor};
    const cursors = new Set();
    while (page.nextCursor && (page.comments.length < expected || (!community && activeRootId && !page.seen.has(activeRootId)))) {
      if (cursors.has(page.nextCursor)) throw Error('REPEATED_DISCUSSION_CURSOR');
      cursors.add(page.nextCursor);
      const {currentVersion: data} = await read(selectedVersion, page.nextCursor);
      for (const root of data.comments) if (!page.seen.has(root.id)) { page.comments.push(root); page.seen.add(root.id); }
      page.nextCursor = data.nextCursor;
    }
    if (community) {
      // Rebuild already opened windows from fresh data so moderated text and
      // quotes are never copied from the previous snapshot.
      for (const root of page.comments) {
        const old = previous.find(row => row.id === root.id);
        const length = old ? old.replies.length - (old.extras?.size || 0) : 0;
        while (root.nextReply && root.replies.length < length) await appendWindow(root);
      }
      const linked = commentLink.test(location.hash) ? location.hash.slice('#etheria-comment-'.length) : null;
      for (const id of new Set([activeReplyId, postedId, linked])) if (id) await addTarget(page, id);
    }
    state.pages.set(selectedVersion, page);
    renderPage();
  }
  async function manualRefresh() {
    if (state.pending || state.posting) return;
    if (!state.pages.has(state.activeVersion)) return startDiscussion();
    syncReactionIdentity();
    const focused = document.activeElement;
    const focusedId = focused?.id;
    const selection = focused === nameInput || focused === bodyInput ? [focused.selectionStart, focused.selectionEnd] : null;
    const focusedRoot = focused?.closest('[data-comment-id]')?.dataset.commentId;
    const y = window.scrollY, x = window.scrollX;
    busy(true); message('loading');
    try { await refreshDiscussion(); status.textContent = words.refreshed; }
    catch {
      status.replaceChildren(make('span', '', words.manualRefreshFailed));
      const retry = make('button', 'kt-discussion-action', words.retry); retry.type = 'button';
      retry.addEventListener('click', manualRefresh); status.append(retry); scheduleReactionRead();
    } finally {
      busy(false);
      const replacement = focused?.isConnected ? focused : focusedId ? document.getElementById(focusedId) :
        focusedRoot ? document.getElementById('etheria-comment-' + focusedRoot)?.querySelector('.kt-discussion-reply-action') : null;
      (replacement || refreshButton).focus({ preventScroll: true });
      if (selection && replacement === focused) focused.setSelectionRange(...selection);
      window.scrollTo(x, y);
    }
  }
  refreshButton.addEventListener('click', manualRefresh);
  function postError(error) {
    if (error?.code === 'RATE_LIMITED') return words.rateLimited;
    if (error?.code === 'VERIFICATION_FAILED') return words.verifyFailed;
    if (error?.code === 'THREAD_LOCKED') return words.postLocked;
    if (error?.fieldErrors?.replyToCommentId || error?.fieldErrors?.parentCommentId) return words.targetUnavailable;
    const fields = error?.fieldErrors;
    if (fields?.displayName) {
      const reason = fields.displayName === 'RESERVED_NAME' ? words.reservedName :
        fields.displayName === 'LENGTH' ? words.nameLong : words.badName;
      fieldError(nameInput, nameError, reason);
      return reason;
    }
    if (fields?.body || fields?.format) {
      const reason = fields.format ? words.invalidFormat : bodyInput.value.trim() ? words.bodyLong : words.emptyBody;
      fieldError(bodyInput, bodyError, reason);
      return reason;
    }
    if (fields?.pageHash === 'LENGTH') return words.badHash;
    return words.postFailed;
  }
  async function submitDraft(event) {
    event.preventDefault();
    const target = state.activeTarget;
    if (!target || state.posting || state.pending || state.uncertainTargets.has(target) || !validateDraft(target)) return;
    const found = target.startsWith('reply:') ? findReply(target.slice(6)) : null;
    if (target.startsWith('reply:') && !replyAllowed(found)) { saveDraft(); formStatus.textContent = words.targetUnavailable; updateSubmit(); return; }
    if (!token) { formStatus.textContent = words.verifyWait; return; }
    const usedToken = token;
    const subscriptionSnapshot = { optIn: subscriptionEnabled && optIn.checked, email: draftEmail.value.trim(),
      proof: subscriptionEnabled && optIn.checked ? subscriptionProof() : null, generation: ++subscriptionGeneration,
      pageKey: context.pageKey, locale: context.locale, viewVersion: state.activeVersion };
    subscriptionJob = null; privateEmail.value = ''; privatePanel.hidden = true;
    token = null;
    state.posting = true; refreshButton.disabled = true;
    updateSubmit();
    writing?.lock(true);
    rootAction.disabled = true;
    more.disabled = true;
    section.querySelectorAll('.kt-discussion-reply-action').forEach(button => { button.disabled = true; });
    formStatus.textContent = words.posting;
    const payload = {
      pageKey: context.pageKey, locale: context.locale, guideVersion: context.guideVersion,
      ...fields?.values(),
      displayName: nameInput.value, body: bodyInput.value, format:bodyInput.fx.spans(true),
      pageHash: target === 'root' ? state.sourceHash : '',
      parentCommentId: target === 'root' ? null : found.root.id,
      replyToCommentId: target === 'root' ? null : found.comment.id,
      turnstileToken: usedToken, honeypot: honeypot.value,
    };
    if (subscriptionSnapshot.proof) payload.subscriptionProof = subscriptionSnapshot.proof;
    try {
      if (badges?.value()) payload.badge = badges.value();
      const posted = await runtime.transport.postComment(payload);
      if (posted?.httpStatus !== 201) throw Error('DISCUSSION_POST_FAILED');
      nickname.commit(payload.displayName);
      badges?.commit();
      window.route19?.('posted',posted.commentId,payload.parentCommentId,payload.guideVersion,found?.root);
      if (writing) writing.forget(target);
      else state.drafts.delete(target);
      state.uncertainTargets.delete(target);
      bodyInput.value = ''; bodyInput.fx.restore();
      state.activeTarget = null; state.activeReply = null; state.opener = null;
      clearWidget(); composerHost.hidden = true; comments.before(composerHost);
      postNotice.textContent = target === 'root' ? words.rootSuccess : words.replySuccess;
      postNotice.dataset.state = 'success';
      queueMicrotask(() => beginSubscription(subscriptionSnapshot, posted.commentId));
      try {
        await refreshDiscussion(posted.commentId);
        const rendered = posted.commentId && document.getElementById(`etheria-comment-${posted.commentId}`);
        (rendered || postNotice).focus({ preventScroll: true });
        if (community) (rendered || postNotice).scrollIntoView({block:'center'});
      } catch {
        postNotice.textContent = words.refreshFailed;
        postNotice.focus({ preventScroll: true });
      }
    } catch (error) {
      saveDraft();
      const knownCodes = ['RATE_LIMITED', 'VERIFICATION_FAILED', 'THREAD_LOCKED', 'VALIDATION_FAILED', 'PAYLOAD_TOO_LARGE', 'ORIGIN_NOT_ALLOWED', 'UNAUTHORIZED', 'NOT_FOUND', 'METHOD_NOT_ALLOWED'];
      const uncertain = error?.outcomeUnknown === true || (error?.outcomeUnknown !== false && !knownCodes.includes(error?.code) && !error?.fieldErrors);
      const messageText = uncertain ? words.postUnknown : postError(error);
      if (uncertain) {
        state.uncertainTargets.add(target); clearWidget(); formStatus.textContent = messageText;
        verifyRetry.hidden = true;
      } else if (error?.code === 'THREAD_LOCKED') {
        for (const page of state.pages.values()) page.status = 'locked';
        state.threadLocked = true;
        postNotice.textContent = messageText;
        try { await refreshDiscussion(); } catch { renderPage(); }
      } else if (error?.fieldErrors?.replyToCommentId || error?.fieldErrors?.parentCommentId) {
        const found = target.startsWith('reply:') ? findReply(target.slice(6)) : null;
        if (found) {
          if (error?.fieldErrors?.parentCommentId) found.root.canReply = false;
          else found.comment.canReply = false;
        }
        renderPage();
        formStatus.textContent = messageText;
      } else {
        state.posting = false;
        renderChallenge(messageText);
        if (nameError.textContent || bodyError.textContent) {
          const field = nameError.textContent ? nameInput : bodyInput;
          // The submit handler unlocks the form in finally.
          queueMicrotask(() => {
            if (!field.isConnected || !field.hasAttribute('aria-invalid')) return;
            field.focus({preventScroll:true});
            field.scrollIntoView({block:'center',behavior:'instant'});
          });
        }
      }
    } finally {
      state.posting = false; cancel.disabled = false; refreshButton.disabled = state.pending;
      writing?.lock(false);
      replayLocation();
      updateSubmit();
      rootAction.disabled = state.pending;
      more.disabled = state.pending;
      section.querySelectorAll('.kt-discussion-reply-action').forEach(button => { button.disabled = state.pending; });
    }
  }
  if (writeEnabled) {
    rootAction.addEventListener('click', () => openComposer('root', rootAction));
    cancel.addEventListener('click', () => closeComposer());
    verifyRetry.addEventListener('click', () => { if (!state.pending && !state.posting && !state.uncertainTargets.has(state.activeTarget)) renderChallenge(); });
    checkedNotPosted.addEventListener('click', () => {
      if (state.pending || state.posting || !state.activeTarget ||
          (state.activeTarget.startsWith('reply:') && !replyAllowed(findReply(state.activeTarget.slice(6))))) return;
      state.uncertainTargets.delete(state.activeTarget); updateSubmit(); renderChallenge();
    });
    nameInput.addEventListener('input', saveDraft);
    bodyInput.addEventListener('input', () => { saveDraft(); writing?.save(); });
    optIn.addEventListener('change', () => { draftEmailWrap.hidden = !optIn.checked; saveDraft(); });
    draftEmail.addEventListener('input', saveDraft);
    form.addEventListener('submit', submitDraft);
  }
  let proximityObserver;
  let started = false;
  const commentLink = /^#etheria-comment-[0-9a-f]{8}-[0-9a-f-]{27}$/i;
  function discussionLink() {
    const params = new URLSearchParams(location.search);
    return commentLink.test(location.hash) || location.hash === '#' + mount.id ||
      location.hash === '#' + heading.id || params.has('discussionVersion') || params.has('discussionScope');
  }
  function showReadError(retry, anchor) {
    message('error', retry, anchor);
    // A failed read cannot establish that a linked comment is missing.
    pendingLocation = false;
    if (commentLink.test(location.hash)) {
      requestAnimationFrame(() => {
        if (commentLink.test(location.hash) && status.querySelector('button'))
          status.scrollIntoView({ block: 'center', behavior: 'instant' });
      });
    }
  }
  async function startDiscussion() {
    const guideVersion = context.guideVersion;
    if (state.pending || state.posting || state.pages.has(guideVersion)) return;
    started = true;
    proximityObserver?.disconnect();
    mount.removeEventListener('click', startDiscussion);
    pendingLocation = commentLink.test(location.hash);
    busy(true); message('loading');
    try {
      const response = await read(guideVersion, null);
      saveDraft();
      const roots = response.currentVersion.comments;
      state.pages.set(guideVersion, {
        status: response.thread.status, comments: roots, seen: new Set(roots.map(root => root.id)),
        nextCursor: response.currentVersion.nextCursor,
      });
      state.activeVersion = guideVersion;
      message();
    } catch {
      showReadError(startDiscussion);
    } finally {
      busy(false); renderPage();
    }
  }
  async function loadMore() {
    const page = state.pages.get(state.activeVersion);
    if (state.pending || state.posting || !page?.nextCursor) return;
    saveDraft();
    const guideVersion = state.activeVersion;
    const cursor = page.nextCursor;
    const anchor = followingLocation ? postNotice : more;
    busy(true); message('loading', null, anchor);
    try {
      const response = await read(guideVersion, cursor);
      for (const root of response.currentVersion.comments) {
        if (!page.seen.has(root.id)) { page.comments.push(root); page.seen.add(root.id); }
        else if (community) page.comments.find(row => row.id === root.id).linked = false;
      }
      page.nextCursor = response.currentVersion.nextCursor;
      message();
    } catch {
      showReadError(() => commentLink.test(location.hash) && !document.getElementById(location.hash.slice(1))
        ? followLocation() : loadMore(), anchor);
      return false;
    } finally {
      busy(false); renderPage();
    }
  }
  let locationGeneration = 0;
  let pendingLocation = false;
  let followingLocation = false;
  let followingHash = '';
  let locationReplayScheduled = false;
  function replayLocation() {
    if (!pendingLocation || state.pending || state.posting || followingLocation || locationReplayScheduled) return;
    locationReplayScheduled = true;
    queueMicrotask(() => {
      locationReplayScheduled = false;
      if (pendingLocation && !state.pending && !state.posting && !followingLocation)
        followLocation();
    });
  }
  async function locateComment() {
    const run = ++locationGeneration;
    const id = location.hash.slice(1);
    if (postNotice.textContent === words.missing) postNotice.textContent = '';
    if (!commentLink.test(location.hash)) return;
    const visited = new Set();
    while (run === locationGeneration) {
      const target = document.getElementById(id);
      if (target) {
        bodyDisclosure.revealTarget(target);
        target.focus({ preventScroll: true }); target.scrollIntoView({ block: 'center', behavior: 'instant' }); return;
      }
      const page = state.pages.get(state.activeVersion);
      if (community) {
        if (visited.has(id)) break;
        visited.add(id);
        busy(true); message('loading');
        try {
          const found = await addTarget(page, id.slice('etheria-comment-'.length));
          message();
          if (!found) break;
          renderPage();
        } catch {
          showReadError(followLocation);
          return;
        } finally { busy(false); }
        continue;
      }
      if (!page?.nextCursor || visited.has(page.nextCursor)) break;
      visited.add(page.nextCursor);
      if (await loadMore() === false) return;
      if (state.pending || state.posting) return;
    }
    if (run === locationGeneration) {
      postNotice.textContent = words.missing;
      postNotice.scrollIntoView({ block: 'center' });
    }
  }
  async function followLocation() {
    if (!started) {
      if (discussionLink()) startDiscussion();
      return;
    }
    // Browser history can move while controls are disabled. Keep the latest URL
    // pending and replay it after the active read/post finishes, without overlap.
    if (followingLocation && !pendingLocation && followingHash === location.hash) return;
    pendingLocation = true;
    locationGeneration++;
    if (state.pending || state.posting || followingLocation || !state.pages.has(state.activeVersion)) return;
    followingLocation = true;
    followingHash = location.hash;
    pendingLocation = false;
    try {
      if (!pendingLocation && !state.pending && !state.posting) await locateComment();
    } finally {
      followingLocation = false;
      replayLocation();
    }
  }
  window.addEventListener('hashchange', followLocation); window.addEventListener('popstate', followLocation);
  more.addEventListener('click', loadMore);
  if (document.currentScript?.dataset?.requested || discussionLink() || typeof IntersectionObserver !== 'function') {
    startDiscussion();
  } else {
    // Observe the live mount: opening a journey stage moves it without a scroll.
    proximityObserver = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) startDiscussion();
    }, { rootMargin: '0px 0px 320px 0px' });
    proximityObserver.observe(mount);
    mount.addEventListener('click', startDiscussion);
  }
})();
