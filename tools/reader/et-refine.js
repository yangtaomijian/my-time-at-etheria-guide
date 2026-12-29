(() => {
  'use strict';
  function mount() {
    const anchor = document.querySelector('section#equipment-route');
    if (!anchor || document.getElementById('et-refine')) return;
    const en = location.pathname.includes('/en/') || document.documentElement.lang.startsWith('en');
    const t = (zh, eng) => en ? eng : zh;
    const orePerBar = en ? 4 : 10, barsPerCrystal = en ? 2 : 5;
    const names = t(['秘银', '钻石'], ['Mythril', 'Diamond']);
    const units = t(['水晶', '锭', '矿'], ['Crystals', 'Bars', 'Ore']);
    const root = document.createElement('details');
    root.id = 'et-refine';
    root.innerHTML = '<summary>' + t('装备备料 · 秘银矿与钻石矿', 'Crafting · Mythril and Diamond Ore') + '</summary>';
    anchor.after(root);
    function openLink() {
      if (location.hash !== '#et-refine') return;
      root.open = true;
      build();
      requestAnimationFrame(() => root.scrollIntoView({block:'start'}));
    }
    root.addEventListener('toggle', () => { if (root.open) build(); });
    window.addEventListener('hashchange', openLink);
    openLink();

    function build() {
      if (root.querySelector('form')) return;
      // Read only the seven equipment tables. The other tables repeat some recipes.
      const gear = [];
      const sections = ['swords','greatswords','claws','jewels','body-armor','head-boots','accessories-shields'];
      const pattern = en ? /(Mythril|Diamond) (Crystal|Bar|Ore)\s*×\s*(\d+)/gi : /(秘银|钻石)(水晶|锭|矿石?)\s*×\s*(\d+)/g;
      sections.forEach((id, index) => {
        for (const row of document.querySelectorAll('#'+id+' table tbody tr')) {
          const parts = Array.from((row.cells[2]?.textContent || '').matchAll(pattern));
          if (!parts.length) continue;
          const needs = [0,0,0,0,0,0];
          for (const [,metal,unit,count] of parts) {
            const base = /^(Mythril|秘银)$/i.test(metal) ? 0 : 3;
            const kind = /^(Crystal|水晶)$/i.test(unit) ? 0 : /^(Bar|锭)$/i.test(unit) ? 1 : 2;
            needs[base+kind] += Number(count);
          }
          const cell = row.cells[0].cloneNode(true);
          cell.querySelector('.kt-record-label')?.remove();
          const name = cell.textContent.trim();
          gear.push({name, needs, section:index, recipe:parts.map(p => p[0]).join(t('、', ', ')), ultimate:index < 4 && needs[0] === 1});
        }
      });
      const form = document.createElement('form');
      root.append(form);
      form.addEventListener('submit', e => e.preventDefault());
      if (gear.length !== 18 || gear.filter(g => g.ultimate).length !== 4) {
        form.textContent = t('暂时无法计算用量，配方见下方装备表。','The recipes have changed. Please use the equipment tables below.');
        return;
      }
      const groups = t(['终极武器','其他武器','防具','饰品与盾'],['Ultimate weapons','Other weapons','Armor','Accessories & shields']);
      const el = (host,tag,cls,text) => {
        const node=document.createElement(tag);
        if(cls) node.className=cls;
        if(text!==undefined) node.textContent=text;
        host.append(node);
        return node;
      };
      function button(host,cls,text,action) {
        const btn=el(host,'button',cls,text);
        btn.type='button'; btn.onclick=action; return btn;
      }
      function count(host,label,min,max) {
        const input=el(host,'input');
        Object.assign(input,{type:'number',min,max,step:1,inputMode:'numeric',placeholder:'0'});
        input.setAttribute('aria-label',label);
        return input;
      }
      const top=el(form,'div','er-top');
      const total=el(top,'strong');
      button(top,'er-reset',t('全部重置','Reset all'),()=>{
        for(const item of gear){ item.check.checked=false;item.qty.value=1; }
        stock.forEach(input=>input.value='');
        active=0; update();
      });
      const layout=el(form,'div','er-layout');
      const select=el(layout,'div','er-pick');
      const tabs=el(select,'div','er-tabs');
      tabs.setAttribute('role','group');
      tabs.setAttribute('aria-label',t('装备分类','Equipment'));
      let active=0;
      const filters=groups.map((name,i)=>button(tabs,'',name,()=>{active=i;update()}));
      const bar=el(select,'div','er-bar');
      const mark=el(bar,'label');
      const batch=el(mark,'input');
      batch.type='checkbox';
      const caption=el(mark,'span');
      el(bar,'small','',t('制作数量','Qty'));
      const items=el(select,'div','er-items');
      for(const item of gear){
        item.group=item.ultimate?0:item.section<4?1:item.section<6?2:3;
        item.row=el(items,'div','er-row');
        const label=el(item.row,'label');
        item.check=el(label,'input'); item.check.type='checkbox';
        const info=el(label,'span');
        el(info,'span','',item.name);
        el(info,'small','',item.recipe);
        if(item.name==='古代盔甲') el(info,'small','er-legacy','仅限已取得配方的旧档');
        item.qty=count(item.row,item.name+t('制作数量',' quantity'),1,999);
        item.qty.value=1;
      }
      batch.onchange=()=>{
        for(const item of gear) if(item.group===active) item.check.checked=batch.checked;
        update();
      };
      const aside=el(layout,'div','er-plan');
      const result=el(aside,'div','er-results');
      result.setAttribute('role','status');
      result.setAttribute('aria-atomic','true');
      const bag=el(aside,'div','er-bag');
      el(bag,'strong','',t('背包里已有','In your inventory'));
      button(bag,'er-empty',t('清空库存','Clear'),()=>{stock.forEach(n=>n.value='');update()});
      const stock=[];
      for(const name of names){
        const group=el(aside,'div','er-stock');
        for(const unit of units){
          const label=el(group,'label');
          const full=name+t('',' ')+unit;
          el(label,'span','',full);
          stock.push(count(label,full,0,999999));
        }
      }
      const note=el(aside,'div','er-note');
      el(note,'small','',t('全汉化版 · 10 份矿 → 1 锭，5 锭 → 1 颗水晶','Official FINAL · 4 ore → 1 bar, 2 bars → 1 crystal'));
      el(note,'small','',t('水晶和锭不能拆回原料，其他材料见装备表。','Refining is irreversible. The equipment tables list the other materials.'));
      const links=el(note,'div','er-links');
      el(links,'a','',t('秘银矿点','Mythril deposits')).href='#mythril-refining';
      el(links,'a','',t('精炼配方','Refining recipes')).href='#ordinary-materials';
      function update(){
        const chosen=gear.filter(g=>g.check.checked);
        const current=gear.filter(g=>g.group===active);
        const checked=current.filter(g=>g.check.checked).length;
        filters.forEach((btn,i)=>{
          const num=chosen.filter(g=>g.group===i).length;
          btn.setAttribute('aria-pressed',String(i===active));
          btn.textContent=groups[i]+(num?' · '+num:'');
        });
        batch.checked=checked===current.length;
        batch.indeterminate=checked>0&&!batch.checked;
        caption.textContent=t('全选本组','All')+' ('+checked+'/'+current.length+')';
        for(const item of gear){
          item.row.hidden=item.group!==active;
          item.qty.disabled=!item.check.checked;
        }
        total.textContent=t('已选 '+chosen.length+' 种装备',chosen.length+' selected');
        result.replaceChildren();
        const bad=chosen.find(g=>!g.qty.validity.valid||!g.qty.value);
        if(bad){
          result.textContent=bad.name+t('的制作数量须为 1 到 999 的整数。',' needs a whole quantity from 1 to 999.');return;
        }
        const invalid=stock.find(s=>!s.validity.valid);
        if(invalid){
          result.textContent=invalid.getAttribute('aria-label')+t('的库存须为 0 到 999999 的整数。',' must be a whole number from 0 to 999999.');return;
        }
        const need=[0,0,0,0,0,0];
        for(const item of chosen)item.needs.forEach((n,i)=>need[i]+=n*Number(item.qty.value));
        const have=stock.map(input=>Number(input.value));
        for(const [i,name] of names.entries()){
          const j=i*3;
          const crystals=Math.max(0,need[j]-have[j]);
          const bars=Math.max(0,need[j+1]+crystals*barsPerCrystal-have[j+1]);
          const ore=Math.max(0,need[j+2]+bars*orePerBar-have[j+2]);
          const entry=el(result,'div','er-result');
          const title=el(entry,'strong');
          el(title,'span','',name+t('矿',' Ore'));
          const amounts=need.slice(j,j+3);
          const used=amounts.some(Boolean);
          el(title,'span','',!used?(chosen.length?t('不需要','Not needed'):'—'):ore?t('还缺 '+ore+' 份',ore+' more'):t('无需补矿','Enough ore'));
          if(!used)continue;
          const recipe=amounts.map((n,k)=>n?units[k]+' × '+n:'').filter(Boolean).join(t('、',', '));
          el(entry,'small','',t('配方合计 · ','Recipes · ')+recipe);
          const steps=[];
          if(bars)steps.push(t('炼 '+bars+' 锭','Bars × '+bars));
          if(crystals)steps.push(t('合成 '+crystals+' 颗水晶','Crystals × '+crystals));
          if(steps.length)el(entry,'small','',t('','To refine · ')+steps.join(' → '));
        }
      }
      form.addEventListener('input',e=>{ if(e.target!==batch) update(); });
      update();
    }
    // On direct entry the mobile header and text can reflow after initial fragment navigation.
    if (location.hash === '#' + root.id) {
      const stop = new AbortController();
      const cancel = () => stop.abort();
      for (const event of ['touchstart', 'pointerdown', 'wheel', 'keydown', 'pagehide'])
        window.addEventListener(event, cancel, { passive: true, signal: stop.signal });
      function settle() {
        document.fonts.ready.then(() => {
          let last, stable = 0, frames = 0;
          function align() {
            if (stop.signal.aborted || location.hash !== '#' + root.id) return cancel();
            const top = root.getBoundingClientRect().top;
            stable = top === last ? stable + 1 : 0;
            last = top;
            if (++frames < 18 && stable < 4) return requestAnimationFrame(align);
            const margin = parseFloat(getComputedStyle(root).scrollMarginTop);
            if (top < margin - 2 || top > margin + 80)
              root.scrollIntoView({block: 'start', behavior: 'instant'});
            cancel();
          }
          requestAnimationFrame(align);
        });
      }
      if (document.readyState === 'complete') settle();
      else window.addEventListener('load', settle, {once:true, signal:stop.signal});
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, {once:true});
  else mount();
})();
