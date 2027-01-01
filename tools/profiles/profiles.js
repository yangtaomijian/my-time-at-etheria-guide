;(() => {
'use strict'
const {sources,notes,bios,rel,groups}=window.etheriaCast
const cast=Object.keys(bios), pageTitle=document.title
const root=document.documentElement, en=root.lang.startsWith('en')
const system=matchMedia('(prefers-color-scheme: dark)')
const progressKey='etheria.profiles.v1.'+(en?'official-final':'zh')
const $=s=>document.querySelector(s), main=$('main'), popup=$('#regions')
const ico=id=>'<svg aria-hidden="true" class="ico"><use href="#'+id+'"/></svg>'
const face=id=>'<svg aria-hidden="true" class="sprite" viewBox="0 0 64 64"><use href="#face-'+id+'" width="64" height="64"/></svg>'
function art(id){
 const ticks=Array.from({length:40},(_,i)=>'<path transform="rotate('+9*i+' 140 119)" d="M140 20v'+(i%5?4:11)+'"/>').join('')
 return '<div class="art"><svg aria-hidden="true" class="sky" viewBox="0 0 280 238" preserveAspectRatio="xMidYMid slice"><g fill="none" stroke="currentColor" opacity=".55"><circle cx="140" cy="119" r="91"/><circle cx="140" cy="119" r="83" opacity=".42"/>'+ticks+'<path d="M140 6l8 14-8 14-8-14zM140 204l8 14-8 14-8-14zM29 119l13 6 14-6-14-6zM251 119l-13 6-14-6 14-6z"/></g><g fill="#130214" opacity=".19"><path d="M0 238V98l19 16 14 52 22-16 28 84 85-9 67-52 6-28 14 15 25-70v148Z"/><path d="M0 238v-87l26 34 3-17 41 52 61 12 87-24 25-41 4 24 33-50v97Z"/></g></svg>'+face(id)+'</div>'
}
const levels=[0,1,2,3,4,5,6,7,11,12,13,14,15,16,17]
const extras={chat:[7,'新家 · 加雷特','Home · Garet'],ball:[7,'新家 · 莱克斯','Home · Lex'],clean:[7,'新家 · 小水','Home · Su'],red:[11,'Q56 · 接下《寻找史莱姆》','Q56 · Accepted Finding Slibs'],cold:[15,'雪铃村 · 莱克斯','Snowbell · Lex'],big:[15,'雪铃村 · 小水','Snowbell · Su'],ring:[16,'Q64 · 仪式结束','Q64 · After the ceremony'],snow:[16,'雪铃村 · 第三段回忆','Snowbell · Third memory'],end:[17,'后日谈','Epilogue']}
let peer='',group='family'
let who='drey',mode=false,idx=0,progress,more,requested=null
const t=(zh,english)=>en?english:zh
const name=id=>({drey:'Drey',garet:t('加雷特','Garet'),lex:t('莱克斯','Lex'),su:t('小水','Su')})[id]
const edition=()=>t('全汉化版','Official FINAL')
const eligible=(gate,q=progress,x=more)=>typeof gate==='number'?q>=gate:q>=extras[gate][0]&&x.includes(gate)
const label=n=>n===0?t('开篇','Start'):typeof n==='number'?'Q'+n:extras[n][en?2:1]
const stat=()=>progress===17&&Object.keys(extras).every(x=>eligible(x))?t('全部剧透','All spoilers'):progress===0?t('剧透保护','Spoilers off'):t('已完成 ','Through ')+label(progress)
function source(key){
 return '<details class="source"><summary>'+t('出处','Sources')+ico('down')+'</summary>'+key.split(' ').map(k=>'<div>'+sources[k]+(notes[k]?'<br>'+notes[k]:'')+'</div>').join('')+'</details>'
}
function gate(n){
 const min=typeof n==='number'?n:extras[n][0]
 const hint=typeof n==='number'?t('完成 Q'+min+' 后','After Q'+min)
  :progress<min?t('完成 Q'+min+' 后另行展开','After Q'+min+' · Extra scene'):label(n)
 return '<button class="gate" data-settings="'+n+'" aria-haspopup="dialog">'+ico('lock')+t('后续资料','More entries')+'<small>'+ hint+'</small>'+ico('down')+'</button>'
}
function rows(list,fn){
 const visible=list.filter(r=>eligible(r[0])),next=list.filter(r=>!eligible(r[0])&&typeof r[0]==='number').sort((a,b)=>a[0]-b[0])[0]
 return visible.map(fn).join('')+(next?gate(next[0]):'')+list.filter(r=>typeof r[0]==='string'&&!eligible(r[0])&&progress>=extras[r[0]][0]).map(r=>gate(r[0])).join('')
}
const full=id=>id==='drey'?t('德雷','Drey'):name(id)
const idsFor=k=>k==='family'?cast:Array.from(k,c=>cast.find(id=>id[0]===c))
const pairKey=(a,b)=>cast.filter(id=>id===a||id===b).map(s=>s[0]).join('')
const groupName=k=>k==='family'?(progress>=5?t('家庭对读','Family'):t('四人对读','All four')):idsFor(k).map(full).join(t('与',' & '))
const compareLink=k=>'<a class="more" href="#compare-'+k+'-0">'+ico('pair')+(k==='family'?groupName('family'):t('两人对读','Read together'))+ico('arrow')+'</a>'
const link=(id,to)=>'<a class="name" href="#'+id+(to?'-'+to:'')+'">'+face(id)+name(id)+ico('arrow')+'</a>'
const story=r=>'<div class="entry"><h3>'+r[1]+'<small>'+label(r[0])+'</small></h3><p>'+r[3]+'</p>'+source(r[2])+'</div>'
function perspective(a,b){
 return rows(rel[a][b],r=>'<div class="branch">'+(r[0]?'<div class="stage">'+label(r[0])+'</div>':'')+'<p>'+r[2]+'</p>'+source(r[1])+'</div>')
}
function profile(){
 const d=who==='drey',base=bios[who], titles=[t('人物关系','Relationships'),t('日常生活','Daily life'),t('个人经历','Background')]
 const start=base.slice(0,2).filter(r=>eligible(r[0]))
 const daily=base.slice(2,{drey:5,garet:5,lex:7,su:7}[who]),history=base.slice(2+daily.length)
 const facts={
 drey:[[t('默认名','Default name'),'Drey'],[t('登场','First seen'),t('未知的森林','Forest')],[t('特长','Skill'),t('合成','Synthesis')]],
 garet:[[t('种族','People'),t('费拉迪安','Feraldian')],[t('登场','First seen'),t('榆树村','Elm Village')],[t('同行者','Companion'),'Drey']],
 lex:[[t('种族','Species'),t('龙狼','Drakewolf')],[t('相遇','First meeting'),t('达利姆镇','Dhalium')],[t('特长','Skill'),t('狩猎','Hunting')]],
 su:[[t('种族','Species'),t('史莱姆','Slib')],[t('取名人','Named by'),t('德雷','Drey')],[t('法术','Magic'),t('屏障','Barrier')]]}[who]
 if(progress>=1&&(d||who==='garet'))facts.splice(1,0,[t('阶级','Class'),d?t('阿尔法','Alpha'):t('欧米伽','Omega')])
 if(progress>=6&&who==='lex')facts.push([t('父亲','Father'),t('特瑞','Terry')])

 const meta='<div class="meta"><b>My Time at Etheria</b> '+edition()+'</div>'
 const nav='<nav class="nav" aria-label="'+t('人物','Characters')+'">'+cast.map(id=>'<a href="#'+id+'" data-c="'+id+'" '+(id===who?'aria-current="page"':'')+'>'+face(id)+name(id)+(en?'':'<small>'+({drey:'主角',garet:'Garet',lex:'Lex',su:'Su'}[id])+'</small>')+'</a>').join('')+'</nav>'
 const title='<h1>'+name(who)+(en?'':' <small>'+({drey:'德雷',garet:'Garet',lex:'Lex',su:'Su'}[who])+'</small>')+'</h1>'
 if(!start.length){
  main.innerHTML=nav+'<div class="sealed" data-c="'+who+'"><div class="card">'+art(who)+'</div><article>'+meta+title+gate(base[0][0])+'</article></div>'
  return
 }
 const opts=cast.filter(id=>id!==who)
 const other=peer||(who==='su'?'lex':who==='lex'&&progress>=5?'su':opts[0])
 const picks=opts.map(id=>'<a href="#'+who+'-'+id+'" '+(id===other?'aria-current="true"':'')+'>'+face(id)+name(id)+'</a>').join('')
 const flip=rel[other][who].some(r=>eligible(r[0]))?'<details class="flip"><summary class="turn">'+ico('down')+t('从'+full(other)+'这边看',name(other)+'’s view')+'</summary><div class="other" data-c="'+other+'">'+perspective(other,who)+'</div></details>':''
 main.innerHTML=nav+
 '<div class="layout" data-c="'+who+'"><aside><div class="card">'+art(who)+'<dl>'+facts.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join('')+'</dl></div><div class="links">'+titles.map((s,i)=>'<button class="jump" data-jump="'+i+'">'+s+ico('down')+'</button>').join('')+'</div></aside><article>'+
 '<div class="article"><div class="introbar">'+meta+source(start.map(r=>r[2]).join(' '))+'</div>'+title+start.map(r=>'<p>'+r[3]+'</p>').join('')+'</div>'+
 '<section class="article" id="part0"><h2>'+titles[0]+'</h2><nav class="relpick" aria-label="'+titles[0]+'">'+picks+'</nav><div class="box"><div class="row">'+link(other,who)+'<span class="tag">'+t(full(who)+'的视角',name(who)+'’s view')+'</span></div>'+perspective(who,other)+flip+'</div>'+
 '<div class="duets">'+compareLink(pairKey(who,other))+compareLink('family')+'</div></section>'+
 '<section class="article" id="part1"><h2>'+titles[1]+'</h2>'+rows(daily,story)+'</section><section class="article" id="part2"><h2>'+titles[2]+'</h2>'+rows(history,story)+'</section></article></div>'
}
function lockedLabel(list,gate,i){
 const optional=typeof gate==='string'
 const base=!optional||progress>=extras[gate][0]?label(gate):gate==='end'?label('end'):gate==='ring'?'Q64':t('额外剧情','Extra scene')
 const count=list.filter(x=>x[0]===gate).length
 return count>1?base+' · '+list.slice(0,i+1).filter(x=>x[0]===gate).length:base
}
function compare(){
 const bundle=groups[group],r=bundle[idx],visible=eligible(r[0])
 const select='<nav class="groups" aria-label="'+t('对读人物','Compare characters')+'">'+Object.keys(groups).map(k=>'<a href="#compare-'+k+'-0" '+(k===group?'aria-current="page"':'')+'>'+groupName(k)+'</a>').join('')+'</nav>'
 const topics=bundle.map((x,i)=>eligible(x[0])?'<a class="topic" href="#compare-'+group+'-'+i+'" '+(idx===i?'aria-current="page"':'')+'>'+x[1]+'</a>':'<button class="topic" '+(idx===i?'aria-current="page" ':'')+'aria-haspopup="dialog" data-settings="'+x[0]+'" data-index="'+i+'">'+ico('lock')+lockedLabel(bundle,x[0],i)+'</button>').join('')
 main.innerHTML='<article class="compare"><div class="meta">My Time at Etheria　·　'+edition()+'</div><h1>'+t('人物对读','Compare')+'</h1>'+select+
 (bundle.some(row=>eligible(row[0]))?'<nav class="topics" aria-label="'+t('对读主题','Topics')+'">'+topics+'</nav>':'')+
 (visible?'<section class="read"><h2>'+r[2]+'</h2><div class="band"><small>'+label(r[0])+'</small>'+source(r[3])+'</div><div class="cards">'+idsFor(group).map((id,i)=>'<section data-c="'+id+'">'+link(id)+'<p>'+r[4+i]+'</p></section>').join('')+'</div></section>':'<div class="read">'+gate(r[0])+'</div>')+'</article>'
}
function selectTopic(i){
 const list=groups[group]
 idx=Number.isInteger(i)&&list[i]?i:0
}
function render(top=false){
 document.title=location.hash
  ? (mode?t('人物对读','Compare'):name(who))+t(' · Etheria 人物志',' · Etheria Character Profiles')
  : pageTitle
 $('#picker').innerHTML=(mode?t('人物对读','Compare'):name(who))+ico('down')
 $('#modes').ariaLabel=t('阅读方式','View')
 $('#modes').innerHTML='<a href="#'+who+(peer?'-'+peer:'')+'" '+(!mode?'aria-current="page"':'')+'>'+ico('book')+t('人物资料','Profiles')+'</a><a href="#compare-'+group+'-'+Math.max(0,idx)+'" '+(mode?'aria-current="page"':'')+'>'+ico('pair')+t('人物对读','Compare')+'</a>'
 $('#region').innerHTML=ico('lock')+'<span>'+stat()+'</span><small>'+(progress===0?'':stat()===t('全部剧透','All spoilers')?t('全部','All'):label(progress))+'</small>'+ico('down')
 $('#region').ariaLabel=t('剧透设置，','Spoiler settings, ')+stat()
 $('footer span').textContent=edition()
 $('#reset').textContent=t('恢复剧透保护','Hide spoilers')
 if(mode)compare();else profile()
 if(top)window.scrollTo(0,0)
 if(!mode&&peer&&top)$('#part0')?.scrollIntoView()
 meter()
}
function load(){
 let pref
 try{pref=JSON.parse(read(progressKey))}catch{}
 if(!pref||!Array.isArray(pref.x))pref={q:0,x:[]}
 progress=levels.includes(pref.q)?pref.q:0
 more=Object.keys(extras).filter(x=>pref.x.includes(x)&&progress>=extras[x][0])
}
function route(){
 const sameGroup=mode&&location.hash.startsWith('#compare-'+group+'-')
 load()
 const [a,b,c]=location.hash.slice(1).split('-')
 mode=a==='compare'
 if(mode){
  group=Object.hasOwn(groups,b)?b:'family'
  selectTopic(Number(c))
 }else{
  who=cast.includes(a)?a:'drey'
  peer=cast.includes(b)&&b!==who?b:''
 }
 render(true)
 if(sameGroup)showResult()
}
function showResult(){
 if(matchMedia('(max-width:780px)').matches)$('.read').scrollIntoView()
}
// Keep the same passage in view when earlier entries appear or disappear.
function readingPosition(){
 const y=scrollY,top=$('header').getBoundingClientRect().bottom
 const items=()=>Array.from(main.querySelectorAll('.entry,.branch,.article h2,.read h2'))
 const detailKey=d=>d.classList.contains('flip')?'flip':d.textContent
 const open=new Set(Array.from(main.querySelectorAll('details[open]'),detailKey))
 const anchors=items().filter(el=>el.getClientRects().length).map(el=>({text:el.textContent,rect:el.getBoundingClientRect()}))
 const distance=({rect})=>Math.max(top-rect.bottom,rect.top-top,0)
 anchors.sort((a,b)=>distance(a)-distance(b))
 return ()=>{
  for(const d of main.querySelectorAll('details'))if(open.has(detailKey(d)))d.open=true
  const current=items().filter(el=>el.getClientRects().length)
  if(y>0)for(const anchor of anchors){
   const el=current.find(row=>row.textContent===anchor.text)
   if(el){window.scrollBy(0,el.getBoundingClientRect().top-anchor.rect.top);return}
  }
  window.scrollTo(0,y)
 }
}
function save(q,x){
 const restore=readingPosition()
 const showTopic=mode&&(requested!==null||!eligible(groups[group][idx][0]))
 progress=q;more=x.filter(id=>q>=extras[id][0]);store(progressKey,q?JSON.stringify({q:progress,x:more}):null)
 selectTopic(requested??idx)
 if(mode)history.replaceState(null,'','#compare-'+group+'-'+Math.max(idx,0))
 render()
 if(showTopic&&eligible(groups[group][idx][0]))$('.read').scrollIntoView()
 else restore()
 meter()
}
function settings(target='',wish=null){
 requested=wish
 let q=progress,x=more.slice()
 popup.innerHTML='<div class="inside"><div class="ds"><h2 id="dialogtitle">'+t('剧透保护','Spoiler settings')+'</h2><button id="close" aria-label="'+t('关闭','Close')+'">'+ico('cross')+'</button></div><p>'+edition()+t(' · 本浏览器分别保存两版的进度',' · Each edition has its own progress in this browser.')+'</p><h3>'+t('已完成的主线任务','Last completed main quest')+'</h3><div class="qgrid">'+levels.map(n=>'<button data-q="'+n+'">'+(n===7?'Q7–10':label(n))+'</button>').join('')+'</div><p>'+t('Q8 至 Q10 顺序不限，完成 Q7 后即可选「Q7–10」。','Q8–10 can be done in any order. Select Q7–10 once Q7 itself is complete.')+'</p><label class="all"><input type="checkbox" id="all">'+t('显示全部剧透（含结局）','Show all spoilers, including the ending')+'</label><h3>'+t('另行展开','Other scenes')+'</h3><div id="extras"></div></div><div class="acts"><button id="cancel">'+t('取消','Cancel')+'</button><button class="yes" id="apply">'+t('应用','Apply')+'</button></div>'
 function update(){
  popup.querySelectorAll('[data-q]').forEach(b=>{b.setAttribute('aria-pressed',Number(b.dataset.q)===q);b.classList.toggle('past',Number(b.dataset.q)<q);b.classList.toggle('hint',b.dataset.q===(extras[target]?String(extras[target][0]):target))})
  $('#extras').previousElementSibling.hidden=q<7;$('#extras').innerHTML=Object.entries(extras).filter(([,v])=>q>=v[0]).map(([id,[min,zh,eng]])=>'<label class="'+(id===target?'hint':'')+'"><input type="checkbox" data-x="'+id+'" '+(q<min?'disabled':x.includes(id)?'checked':'')+'><span>'+(q<min?(id==='end'?label(id):id==='ring'?'Q64':t('额外对话','Extra scene'))+' · Q'+min:label(id))+'</span></label>').join('')
  $('#all').checked=q===17&&x.length===Object.keys(extras).length
 }
 update()
 popup.onclick=e=>{
  const b=e.target.closest('button')
  if(!b)return
  if(b.dataset.q){q=+b.dataset.q;x=x.filter(id=>extras[id][0]<=q);update();popup.querySelector('#extras .hint')?.scrollIntoView({block:'nearest'})}
  else if(b.id==='apply'){popup.close();save(q,x)}
  else if(['close','cancel'].includes(b.id))popup.close()
 }
 popup.onchange=e=>{
  const b=e.target
  if(b.id==='all'){q=b.checked?17:0;x=b.checked?Object.keys(extras):[];update()}
  else if(b.dataset.x){x=b.checked?[...x,b.dataset.x]:x.filter(i=>i!==b.dataset.x);$('#all').checked=q===17&&x.length===Object.keys(extras).length}
 }
 popup.showModal();$('.inside').scrollTop=0;(popup.querySelector('#extras .hint')||popup.querySelector('.hint'))?.scrollIntoView({block:'nearest'})
}
function meter(){
 document.body.classList.toggle('down',scrollY>145)
 const max=document.documentElement.scrollHeight-innerHeight
 const ratio=Math.max(0,Math.min(1,scrollY/Math.max(1,max)))
 const bar=$('#bar')
 bar.hidden=!$('#showProgress').checked||max<innerHeight*.45
 bar.setAttribute('aria-valuenow',Math.round(100*ratio))
 bar.style.transform='scaleX('+ratio+')'
}
$('#region').onclick=()=>settings()
$('#reset').onclick=()=>{requested=null;save(0,[])}
main.onclick=e=>{
 const topic=e.target.closest('a.topic')
 if(topic&&topic.hash===location.hash)showResult()
 const b=e.target.closest('button')
 if(b?.dataset.jump)$('#part'+b.dataset.jump).scrollIntoView()
 if(b?.dataset.settings)settings(b.dataset.settings,b.dataset.index?+b.dataset.index:null)
}
window.addEventListener('hashchange',route)
window.addEventListener('scroll',meter,{passive:true})
window.addEventListener('resize',meter)
document.addEventListener('toggle',meter,true)
window.addEventListener('pageshow',e=>{if(e.persisted)route()})
const displayKey='carambi.display.v1.et', themeKey='quarto-color-scheme'

const fallback=new Map()
function read(key){
 if(fallback.has(key))return fallback.get(key)
 try{return localStorage.getItem(key)}catch{return null}
}
function store(key,value){
 try{
  if(value===null)localStorage.removeItem(key)
  else localStorage.setItem(key,value)
  fallback.delete(key)
 }catch{
  fallback.set(key,value)
  $('#status').textContent=t('设置仅在本页生效','Settings apply to this page only')
  setTimeout(()=>$('#status').textContent='',2500)
 }
}
function display(){
 try{
  const d=JSON.parse(read(displayKey))
  if(d && typeof d==='object' && !Array.isArray(d))return d
 }catch{}
 return {}
}
function saveSetting(key,value){
 if(key==='theme')store(themeKey,value==='auto'?null:value)
 else store(displayKey,JSON.stringify({...display(),[key]:value}))
}
function appearance(){
 const pref={...display(),theme:read(themeKey)}
 const light=pref.theme==='default'||(pref.theme!=='alternate'&&!system.matches)
 root.classList.toggle('light',light)
 for(const field of document.querySelectorAll('[data-setting]')){
  const key=field.dataset.setting
  const value=pref[key]||(key==='theme'?'auto':'default')
  for(const b of field.querySelectorAll('button'))b.setAttribute('aria-pressed',b.value===value)
  if(key!=='theme'){
   if(value==='default')delete root.dataset[key]
   else root.dataset[key]=value
  }
 }
 $('#showProgress').checked=pref.progress!==false
 meter()
}
$('#settings').onclick=()=>{
 $('#sample').textContent=bios.drey[0][3]
 $('#options').showModal()
}
$('#options').onclick=e=>{
 const field=e.target.closest('fieldset')
 if(!field||!e.target.matches('button'))return
 saveSetting(field.dataset.setting,e.target.value)
 appearance()
}
$('#showProgress').onchange=e=>{saveSetting('progress',e.target.checked);meter()}

system.addEventListener('change',appearance)
window.addEventListener('storage',e=>{if(!e.key||[displayKey,themeKey].includes(e.key))appearance()})
for(const d of document.querySelectorAll('dialog:not(#regions)')){
 d.addEventListener('click',e=>{
  if(e.target.closest('.dismiss'))d.close()
  if(e.target!==d)return
  const r=d.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()
 })
}
$('#picker').onclick=()=>{
 $('#entries').innerHTML=cast.map(k=>'<a '+(!mode&&k===who?'aria-current="page"':'')+' href="#'+k+'">'+face(k)+name(k)+'</a>').join('')+
 '<a href="#compare-'+group+'-'+Math.max(0,idx)+'">'+ico('pair')+t('人物对读','Compare')+'</a>'
 $('#directory').showModal()
}
$('#entries').onclick=e=>{
 const a=e.target.closest('a')
 if(!a)return
 $('#directory').close()
 if(a.hash===location.hash){e.preventDefault();scrollTo(0,0)}
}
window.addEventListener('storage',event=>{
 if(event.key===null||event.key===progressKey){
  if(popup.open)popup.close()
  const restore=readingPosition()
  load();render();restore();meter()
 }
})
appearance()
route()
// Once the reader owns fragment navigation, keep native scrolling out of the index.
const index=$('#cast-index')
index.querySelectorAll('section[id]').forEach(section=>section.removeAttribute('id'))
index.open=false
index.onclick=e=>{
 const a=e.target.closest('a')
 if(a&&a.hash===location.hash){e.preventDefault();scrollTo(0,0)}
}
new ResizeObserver(meter).observe(document.body)
})();
