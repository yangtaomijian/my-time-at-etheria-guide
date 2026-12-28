(() => {
  'use strict';
  const main = document.getElementById('quarto-document-content');
  if (!main || !/^https?:$/.test(location.protocol)) return;
  const en = document.documentElement.lang === 'en';
  if (en !== location.pathname.startsWith('/en/')) return;
  const labels = en ? {
    page: 'Share this page', section: 'Share this section', paragraph: 'Share this paragraph',
    comment: 'Share this comment', reply: 'Share this reply', share: 'Share', copy: 'Copy link',
    copied: 'Link copied', manual: 'Select and copy the link', close: 'Close', system: 'Share via…',
    preview: 'Local preview', title: 'My Time at Etheria · Official FINAL'
  } : {
    page: '分享本页', section: '分享小节', paragraph: '分享段落',
    comment: '分享评论', reply: '分享回复', share: '分享', copy: '复制链接',
    copied: '链接已复制', manual: '请手动复制链接', close: '关闭', system: '更多分享方式',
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

  const send18=(O=>{const{site:h,game:C,page:p,sections:x,en:_}=O,t=(e,a)=>_?a:e,v={paragraph:t("段落","Paragraph"),section:t("小节","Section"),entry:t("条目","Entry"),hint:t("折叠提示","Hidden hint"),comment:t("评论","Comment"),reply:t("回复","Reply"),page:"",choice:"选项"},M=["127.0.0.1","localhost","[::1]"].includes(location.hostname);function q(e,a,c){const s=h==="jd"&&a.pathname.match(/\/d(\d+)(-lunch)?\.html$/);if(e==="comment"||e==="reply"){const u=s?"D"+s[1]+(s[2]?" 午休":""):a.pathname===location.pathname?p:"";return[C,u,v[e]].filter(Boolean).join(" · ")}const r=a.hash.slice(1),N=c.closest("section[id]")?.id,B=N&&window.guideAddress9?.stable(N),w=u=>u&&Object.hasOwn(x,u)?x[u]:"";let l=w(r)||w(B);if(e==="hint"&&!w(r)&&(l=v.hint),!l&&e!=="page"&&(l=v[e],e==="section")){const k=[...main.querySelectorAll("section[id] > :is(h2,h3,h4,h5,h6)")].findIndex(F=>F.contains(c))+1;k>0&&(l=t("第 "+k+" 节","Section "+k))}return h==="kt"&&l&&p.includes(l)&&(l=""),[C,p,l].filter(Boolean).join(" · ")}const n=document.createElement("aside");n.className=h+"-share-result share18",n.setAttribute("aria-label",t("分享链接","Share link")),n.hidden=!0;const f=document.createElement("div"),L=document.createElement("strong"),y=document.createElement("div");f.className="s18-info",f.setAttribute("role","status"),f.setAttribute("aria-atomic","true"),f.append(L,y);const o=document.createElement("textarea");o.readOnly=!0,o.rows=3,o.hidden=!0,o.setAttribute("aria-label",t("手动复制","Copy manually")),o.addEventListener("click",()=>o.select());let i,m,g=0;function d(){clearTimeout(m),n.contains(document.activeElement)&&i?.button.focus({preventScroll:!0}),i=null,n.hidden=!0,o.value="",y.textContent=""}function S(){clearTimeout(m),!n.hidden&&o.hidden&&!n.matches(":focus-within")&&!(matchMedia("(hover:hover)").matches&&n.matches(":hover"))&&(m=setTimeout(d,7e3))}function b(e,a,c){const s=document.createElement("button");return s.type="button",s.className=e,s.textContent=a,s.addEventListener("click",c),s}const A=b("s18-copy","",()=>E(i,!i.titled)),T=b(h+"-share-close","×",d);T.setAttribute("aria-label",t("关闭","Close")),n.append(f,A),typeof navigator.share=="function"&&n.append(b(h+"-share-system",t("更多分享方式","Share via…"),()=>j(i))),n.append(T,o);for(const e of["mouseenter","focusin"])n.addEventListener(e,()=>clearTimeout(m));for(const e of["mouseleave","focusout"])n.addEventListener(e,()=>queueMicrotask(S));document.addEventListener("keydown",e=>{e.key==="Escape"&&!n.hidden&&d()}),window.addEventListener("pagehide",d),document.body.append(n);async function E(e,a){const c=a?e.title+`
`+e.url:e.url,s=++g;let r=!0;try{await navigator.clipboard.writeText(c)}catch{r=!1}i!==e||s!==g||(e.titled=a,L.textContent=(r?a?t("已复制标题和链接","Title and link copied"):t("已复制链接","Link copied"):t("请手动复制","Select and copy the link"))+(M?t(" · 本地预览"," · Local preview"):""),y.textContent=e.title,A.textContent=a?t("仅复制链接","Copy link only"):t("复制标题和链接","Copy title and link"),o.hidden=r,o.value=r?"":c,n.hidden=!1,r||(o.focus({preventScroll:!0}),o.select()),S())}async function j(e){++g,clearTimeout(m);try{await navigator.share({title:e.title,url:e.url}),e===i&&d()}catch(a){if(e!==i)return;if(a?.name==="AbortError"){d();return}await E(e,!1)}}return(e,a,c)=>{d(),c.origin===location.origin&&(i={button:e,url:c.href,title:q(a,c,e)},typeof navigator.share=="function"&&matchMedia("(pointer: coarse)").matches?j(i):E(i,!1))}})(JSON.parse(document.currentScript.dataset.shareConfig));


  // A language path identifies exactly one edition and one discussion scope.
  // Never propagate query strings, headings, quotations or author names.
  function control(kind, id = '') {
    const comment = kind === 'comment' || kind === 'reply';
    const label = comment ? labels.share : kind === 'page' ? labels.page : '';
    const b = button(label, 'et-share et-share-' + kind, opener => {
      const url = new URL(page);
      url.hash = kind==='section' && window.guideAddress9 ? window.guideAddress9.stable(id) : id;
      send18(opener,kind,url);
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
      for (const ch of (window.guideAddress9?.seed || (id => id))(p.parentElement.id) + '/' + text) hash = (Math.imul(hash, 31) + ch.codePointAt(0)) >>> 0;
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
