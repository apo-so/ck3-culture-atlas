(async function unpackAtlas(){
 'use strict';
 const loading=document.getElementById("opening");
 function bin(s){
  if(Uint8Array.fromBase64)return Uint8Array.fromBase64(s);
  const a=atob(s),v=new Uint8Array(a.length);
  for(let i=0;i<a.length;i++)v[i]=a.charCodeAt(i);
  return v
 }
 try{
  if(typeof DecompressionStream!=="function")throw Error('此浏览器不支持本地解压，请用新版 Edge 或 Chrome 打开。');
  const dataNode=document.getElementById('reader-data');
  const packet=new Blob([bin(dataNode.textContent)]).stream().pipeThrough(new DecompressionStream('gzip'));
  const {data,images,extra,tips}=await new Response(packet).json();
  const raw=JSON.parse(document.getElementById('reader-art').textContent);
  dataNode.remove();document.getElementById('reader-art').remove();
  const urls=[],icons=Object.create(null);
  function url(i){
   if(urls[i])return urls[i];
   return urls[i]=URL.createObjectURL(new Blob([bin(raw[i])],{type:'image/webp'}))
  }
  for(const [k,i]of Object.entries(images)){
   Object.defineProperty(icons,k,{enumerable:true,get:()=>url(i)})
  }
  function originalPanel(){return extra.replace(/@art-(\d+)@/g,(_,i)=>'data:image/webp;base64,'+raw[+i])}
  startAtlas(data,icons,originalPanel,tips);
  document.documentElement.dataset.opened="yes";
  performance.mark('atlas-readable');loading.remove()
 }catch(e){
  loading.hidden=false;loading.style.animation='none';
  loading.textContent='图鉴打开失败。'+(e.message||'请重新获取完整的 HTML 文件。');
  console.error(e)
 }
})();
function startAtlas(db,art,readLegacy,tipTable){
'use strict';


'use strict';
const $=id=>document.getElementById(id),keys=Object.keys,entries=Object.entries,unique=a=>[...new Set(a)],D=db,{C,P,T,I,E,H,M,dl,dates}=D,A=art,all={...C,...T,...P,...I,...E},eras=keys(E),types={C:'文化',P:'文化支柱',T:'传统',I:'革新'},cats={ethos:'民族精神',heritage:'传承',language:'语言',martial_custom:'军事惯例',head_determination:'文化领袖',combat:'战争',regional:'区域',realm:'领地',societal:'社会',ritual:'礼仪'},scopes={character_modifier:'角色',province_modifier:'地产',county_modifier:'伯爵领',culture_modifier:'文化',faith_character_modifier:'信仰限定'},q=$('q'),tip=$('tip'),sheet=$('sheet');
const name=k=>all[k]?.n||'',seq=a=>a.map(name).join('、'),esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'),kind=k=>C[k]?'C':T[k]?'T':P[k]?'P':I[k]?'I':'E',ncat=k=>cats[all[k]?.cat]||all[k]?.cat||'',byName=(a,b)=>name(a).localeCompare(name(b),'zh-CN'),idx=keys(C).sort(byName);
let S={c:'italian',k:'italian',tab:'C',page:'overview',di:1,off:[],rem:[],add:[],tech:{},pv:{},price:{},compare:'french',era:'',show:'all',cat:'',activeOnly:false,scope:'',repl:''},undoStack=[],timer,toastTimer,lastKey;
const cur=()=>C[S.c],hist=k=>H[C[k].h]?.[S.di],base=k=>unique([...C[k].t,...C[k].dl.map(([d,a,b])=>S.off.includes(d)?b:a).filter(Boolean)]),ts=(k=S.c)=>k===S.c?unique([...base(k).filter(t=>!S.rem.includes(t)),...S.add]):base(k),ps=(k=S.c)=>C[k].p.map(p=>k===S.c&&S.pv[P[p].cat]||p),ins=(k=S.c)=>keys(I).filter(i=>k===S.c&&i in S.tech?S.tech[i]:!!hist(k)?.i[i]),owned=k=>T[k]?ts().includes(k):P[k]?ps().includes(k):I[k]?ins().includes(k):k===S.c;
const eKeys=k=>eras.slice(0,eras.indexOf(hist(k)?.e)+1),capacity=k=>hist(k)?D.slots+[...eKeys(k),...ts(k),...ps(k),...ins(k)].flatMap(t=>all[t].fx).reduce((a,[,m,v])=>a+(m==='culture_tradition_max_add'?v:0),0):null;
const cls=(ok,cl='on')=>ok?cl:'',img=(k,cl='icon')=>A[k]?`<img class="${cl}" alt="" src="${A[k]}">`:'',symbol=k=>C[k]?C[k].p[0]:A[k]?k:P[k]?.cat==='head_determination'?'heritage':P[k]?.cat,btn=(a,b,cl='',extra='')=>`<button class="${cl}" data-act="${a}" ${extra}>${b}</button>`,goto=(k,b=name(k),cl='link')=>btn('go:'+k,b,cl,`data-tip="${k}"`),head=(a,b='')=>`<div class="line"><h2>${a}</h2>${b}</div>`,small=x=>`<small>${x}</small>`,opt=(v,n,t)=>`<option value="${esc(v)}" ${v===t?'selected':''}>${esc(n)}</option>`,select=(a,b,c,lab)=>`<select data-sel="${a}" aria-label="${lab}">${b.map(([v,n])=>opt(v,n,c)).join('')}</select>`;
const fxval=(m,v)=>`<b class="${v===0?'':(v>0)!==M[m].rev?'pos':'neg'}">${M[m].yes?'启用':(v>0?'+':'')+(+v.toFixed(5))+M[m].u}</b>`,fxname=m=>btn('reverse:'+m,esc(M[m].n)+' <i>↗</i>','link','data-effect="'+m+'"'),fxline=([a,m,v,d])=>`<div class="stat"><span>${small(d||scopes[a])}${fxname(m)}</span>${fxval(m,v)}</div>`;
const visible=k=>all[k].fx.filter(([,m])=>!M[m].ai&&!M[m].hidden),total=k=>[...ps(k),...ts(k),...ins(k),...eKeys(k)],histText=k=>!C[k].h?'无历史文件':C[k].h===k?'独立历史':'沿用'+name(C[k].h)+'传承历史',short=k=>C[k]?name(C[k].p[1])+' · '+name(C[k].p[0]):I[k]?name(I[k].era)+' · '+I[k].cat:ncat(k),actions=k=>btn('toggle:'+k,owned(k)?(P[k]?'试选其他支柱':'− 移出试算'):T[k]?'＋ 试用传统':I[k]?'＋ 模拟发现':'切换支柱',owned(k)?'':'gold');
/* 在文化与信条两套模板内共用。按实际建筑、等级、需求条件分别试算。 */
function makeProvisions(book) {
 const store=new Map(), only=x=>[...new Set(x)], clean=s=>esc(s),
   has=(arr,set)=>arr.some(q=>set.includes(q)), rn=['单级','I','II','III','IV','V','VI','VII','VIII','IX','X'],
   fmt=n=>Number(n.toFixed(6)), sign=n=>n>0?'+'+fmt(n):n<0?'−'+fmt(-n):'0',
   effect=(row,count)=>row.e.map(([n,val,u])=>'<span>'+clean(n)+' <b>'+sign(val*count)+clean(u)+'</b></span>').join(''),
   opt=(xs,x)=>xs.map(v=>'<option value="'+clean(v)+'"'+(x===v?' selected':'')+'>'+clean(v)+'</option>').join(''),
   act=(a,v,t,selected=false,disabled=false,aria='')=>'<button type="button" data-pro="'+a+'" value="'+clean(v)+'"'+(aria?' aria-label="'+clean(aria)+'"':'')+(disabled?' disabled':'')+(selected!==null?' aria-pressed="'+String(selected)+'"':'')+'>'+t+'</button>',
   rowSet=k=>book.rows.filter(x=>has(x.yes.concat(x.no),book.by[k]));
 function stateFor(k){
  if(!store.has(k)){
   const self=book.by[k],arr=rowSet(k),first=arr.find(x=>self.includes('communion_wine')&&x.b==='宗教区'&&x.l==='I'&&has(x.yes,self))||arr.find(x=>has(x.yes,self))||arr[0];
   store.set(k,{arr,self,subject:book.names[k],name:first.b,level:first.l,qty:{},flags:{},used:true,size:null,show:false})
  }
  return store.get(k)
 }
 function summary(k){
  if(!book.by[k])return '';
  const rows=stateFor(k).arr, names=only(rows.map(q=>q.b)), goods=only(rows.map(q=>q.g));
  return '<p class="supply-brief">建筑供货 · '+names.length+' 类建筑　'+clean(goods.slice(0,5).join('、'))+(goods.length>5?'等':'')+'</p>'
 }
 function limit(row){return row.m==null?'按 1 份试算':'上限 '+row.m+' 份 · '+(row.m*row.q)+' 单位'}
 function depends(r,st,all=false){
  const self=st.self,other=[],checks=[];
  for(const [qs,yes] of [[r.yes,true],[r.no,false]]){
   for(const q of qs){
    if(self.includes(q)){
     checks.push({q,yes,own:true,text:(yes?'采用':'未采用')+'「'+st.subject+'」'+(q==='communion_wine'?'的圣餐用酒规则':'的关联规则')});
     continue
    }
    other.push(q);checks.push({q,yes,own:false,text:q==='alcohol_forbidden'&&!yes?'允许饮酒':(yes?'需要':'未采用')+'「'+book.labels[q]+'」'})
   }
  }
  for(const v of r.andAlso)checks.push({q:v,yes:true,own:false,text:v,geo:true});
  return checks
 }
 function matches(st,o){
  if(o.own)return st.used===o.yes;
  if(o.geo&&o.q.startsWith('聚落规模'))return st.size===o.q;
  return Boolean(st.flags[o.q])===o.yes
 }
 function card(k,st,row){
  const max=row.m||1, n=st.qty[row.id]??max, total=row.q*n, steps=Array.from({length:max+1},(_,i)=>i),
   data=depends(row,st), missing=data.filter(o=>!matches(st,o)), allowed=missing.length===0,
   who=clean(row.g+' · '+row.b+' '+row.l), btn=(a,v,t,sel,ds,aria)=>act(a+':'+row.id,v,t,sel,ds,aria),
   plus=(str,amount,off,label)=>btn('qty',amount,str,null,off,who+label),
   unitButtons=steps.filter(i=>max<=6||[0,1,n,n-1,n+1,max].includes(i));
  let html='<div class="stock-line'+(allowed?'':' inactive')+'" data-branch="'+row.id+'"><div class="arow"><strong>'+clean(row.g)+'</strong><span class="limit">'+limit(row)+'</span></div>';
  html+='<div class="muted-rule">生效条件 · '+data.map(o=>clean(o.text)).join(' · ')+'</div>';
  html+='<div class="stock-val"><strong>每份 '+row.q+' 单位</strong>'+effect(row,1)+'</div>';
  if(!allowed)return html+'<div class="no-hit">未生效 · '+missing.map(o=>o.own?(o.yes?'当前未采用此规则':'当前已采用此规则'):(o.geo?'当前不符合「'+clean(o.q)+'」':(o.yes?'当前缺少':'当前已启用')+'「'+clean(book.labels[o.q])+'」')).join('、')+'。不计用货与收益。</div></div>';
  html+='<div class="stock-steps"><div class="units"><span>单位</span>'+unitButtons.map(i=>btn('qty',i,String(i*row.q),n===i,false,who+'投入 '+(i*row.q)+' 单位')).join('')+'</div>';
  html+='<div class="steppers">'+plus('−',n-1,!n,'减一份')+'<select aria-label="'+who+'供货份数" data-pro="qty:'+row.id+'">'+steps.map(i=>'<option value="'+i+'"'+(i===n?' selected':'')+'>'+i+' 份</option>').join('')+'</select>'+plus('＋',n+1,n===max,'加一份')+'</div></div>';
  html+='<div class="stock-val total"><strong>'+(st.qty[row.id]==null?(row.m?'默认满配':'默认试算'):'当前投入')+' '+total+' 单位 · '+n+' 份</strong>'+effect(row,n)+'</div>';
  if(row.m && n<max)html+='<div class="stock-val"><span>满配 '+row.m+' 份</span>'+effect(row,row.m)+'</div>';
  if(!row.m)html+='<div class="muted-rule">此级未写明重复次数。这里可选 0 或 1 份，游戏上限不能由此推定。</div>';
  return html+'</div>'
 }
 function main(k){
  const st=stateFor(k), {arr,self}=st, buildings=only(arr.map(r=>r.b)), filter=arr.filter(r=>r.b===st.name),
   levels=only(filter.map(r=>r.l)).sort((a,b)=>rn.indexOf(a)-rn.indexOf(b));
  if(!levels.includes(st.level))st.level=levels[0];
  const rows=filter.filter(r=>r.l===st.level);
  const all=rows.flatMap(r=>depends(r,st)),
   sizes=only(all.filter(o=>o.geo&&o.q.startsWith('聚落规模')).map(o=>o.q)).sort((a,b)=>parseInt(a.slice(5))-parseInt(b.slice(5))),
   extra=only(all.filter(o=>!o.own&&!sizes.includes(o.q)).map(o=>o.q));
  if(sizes.length&&!sizes.includes(st.size))st.size=sizes[0];
  const visible=rows.filter(r=>r.andAlso.every(t=>!sizes.includes(t)||t===st.size)),
   good=visible.filter(r=>depends(r,st).every(o=>matches(st,o))), blocked=visible.filter(r=>!good.includes(r)),
   negative=arr.some(r=>has(r.no,self)), negativeOnly=negative&&!visible.some(r=>has(r.yes,self));
  let html='<div class="arow stock-h"><strong>建筑供货</strong><small>'+buildings.length+' 类建筑</small></div>';
  html+='<div class="stock-pick"><label>建筑 <select data-pro="building" aria-label="供货建筑">'+opt(buildings,st.name)+'</select></label><div class="units" role="group" aria-label="供货建筑等级">'+levels.map(v=>act('level',v,v,v===st.level,false,'供货建筑 '+v)).join('')+'</div></div>';
  html+='<div class="stock-pick toggles">';
  if(negative) html+='<label><input type="checkbox" data-pro="used"'+(st.used?' checked':'')+'>'+(self.includes('communion_wine')?'圣餐用酒':'采用本条规则')+'</label>';
  if(sizes.length)html+='<select aria-label="供货聚落规模" data-pro="size">'+opt(sizes,st.size)+'</select>';
  for(const q of extra)html+='<label><input type="checkbox" data-pro="flag" value="'+clean(q)+'"'+(st.flags[q]?' checked':'')+'>'+clean(book.labels[q]||q)+'</label>';
  html+='</div>';
  if(!good.length)html+='<p class="no-hit">'+(st.used&&self.includes('communion_wine')&&st.flags.alcohol_forbidden?'当前已禁酒，葡萄酒需求停用。'+(visible.some(r=>r.no.includes('communion_wine'))?'圣餐用酒规则仍在，熏香需求也不会恢复。':''):negativeOnly&&st.used?'采用后移除了下列需求。取消勾选可对照原有效果。':'当前条件下，此建筑没有匹配的关联需求。')+'</p>';
  html+=good.map(r=>card(k,st,r)).join('');
  if(blocked.length)html+='<details class="stock-inactive"'+(!good.length||st.show?' open':'')+'><summary>其他条件下的需求 · '+blocked.length+' 条，未计入</summary>'+blocked.map(r=>card(k,st,r)).join('')+'</details>';
  html+='<div class="stock-foot"><small>单项试算 · 只列本条关联的供货，彼此不累加。'+(good.length?'未调整的需求按满配或单份显示。':'')+'</small>'+act('reset','','恢复默认',null)+'</div>';
  html+='<details class="stock-list"><summary>按建筑查看全部需求 · '+arr.length+' 条</summary>';
  html+=arr.map(row=>'<div class="stock-entry" data-rid="'+row.id+'">'+act('jump',row.id,clean(row.b+' '+row.l),null)+'<div><b>'+clean(row.g)+' · 每份 '+row.q+' 单位</b>　'+limit(row)+'<div class="stock-val">'+effect(row,1)+'</div><small>'+depends(row,st).map(x=>clean(x.text)).join(' · ')+'</small></div></div>').join('')+'</details>';
  return html
 }
 function update(e){
  const el=e.target.closest('[data-pro]');if(!el || (e.type==='click')!==(el.tagName==='BUTTON'))return;
  const host=el.closest('[data-prov]');if(!host)return;
  const k=host.dataset.prov,st=stateFor(k),v=el.value,[act,id]=el.dataset.pro.split(':'),top=host.getBoundingClientRect().top;
  const prev=el.getBoundingClientRect().top;
  st.show=host.querySelector('.stock-inactive')?.open;
  if(act==='used')st.used=el.checked;
  if(act==='flag')st.flags[v]=el.checked;
  if(act==='size')st.size=v;
  if(act==='building')st.name=v;
  if(act==='qty')st.qty[id]=Math.min(st.arr.find(r=>r.id==id).m||1,Math.max(0,Number(v)||0));
  if(act==='level'||act==='building'){
   const old=st.arr.filter(r=>r.b===st.name&&r.l===st.level);
   if(act==='level'){
    st.level=v;
    for(const rr of st.arr.filter(r=>r.b===st.name&&r.l===v)){
     const before=old.find(x=>x.g===rr.g && String(x.yes)===String(rr.yes) && String(x.no)===String(rr.no) && String(x.andAlso)===String(rr.andAlso));
     if(before&&st.qty[before.id]!=null)st.qty[rr.id]=Math.min(rr.m||1,st.qty[before.id])
    }
   }
  }
  if(act==='jump'){
   const r=st.arr.find(x=>x.id==v);st.name=r.b;st.level=r.l;
   st.size=r.andAlso.find(t=>t.startsWith('聚落规模'))||st.size;
   st.show=true
  }
  if(act==='reset')store.delete(k);
  host.innerHTML=main(k);
  if(act==='jump'){host.scrollIntoView({block:'start'});return}
  const after=Array.from(host.querySelectorAll('[data-pro]')).find(t=>t.dataset.pro===el.dataset.pro&&t.tagName===el.tagName&&(t.tagName!=='BUTTON'||t.value===el.value||t.getAttribute('aria-label')===el.getAttribute('aria-label')));
  if(after&&!after.disabled)after.focus({preventScroll:true});
  if(top<0&&after&&Math.abs(after.getBoundingClientRect().top-prev)>3)after.scrollIntoView({block:'nearest'})
 }
 document.addEventListener('change',update);document.addEventListener('click',update);
 return {html:k=>book.by[k]?'<section class="r1 stock" data-prov="'+clean(k)+'">'+main(k)+'</section>':'',summary,clear:()=>store.clear()}
}


const provision=makeProvisions(D.provision);
function tacticLines(list){
 const seen=new Map();
 for(const k of list)for(const [p,unit,items] of all[k].tactics||[]){
  if(!seen.has(p))seen.set(p,{unit,items,origins:[]});
  seen.get(p).origins.push(k);
 }
 return Array.from(seen.values())
}
function tacticSummary(x){
 return x.unit+' '+x.items.map(([attr,v])=>attr+' +'+v+'%').join('、')
}
function tacticPane(list,combo=false){
 const rows=tacticLines(list);
 if(!rows.length)return '';
 const on=!!S.tactician;
 return '<section class="r1 tactics">'+head('战术大师',small('军事生活方式'))+
 '<label><input type="checkbox" data-reading="tactician"'+(on?' checked':'')+'>角色已解锁「战术大师」</label>'+
 '<p class="muted-rule">'+(combo?'按当前采用的传统。相同的兵种加成只触发一次。':'假设角色文化采用「'+esc(name(list[0]))+'」，还须角色本人解锁该技能。')+'</p>'+
 rows.map(x=>'<div class="litrow"><div class="descline"><strong>'+esc(tacticSummary(x))+'</strong><span>'+(on?'满足条件':'未触发')+'</span></div>'+(combo?x.origins.map(k=>goto(k)).join('、'):'')+'</div>').join('')+
 (on?'<div class="result">本次技能增益 · '+rows.map(x=>'<b>'+esc(tacticSummary(x))+'</b>').join('，')+'</div>':'')+
 '<small>这是技能带来的额外增益，单独列出，不重复加入文化的直接修正。</small></section>'
}
function campHelp(x){
 const [where,trait]=({winter:['严冬','冬将军'],desert:['沙漠','沙漠战士'],mountain:['山地','崎岖地形专家']})[x];
 return '冒险者营地处于'+where+'时，角色本人或军需官的文化有此传统，或任一人有「'+trait+'」，可通过该项补给匮乏抗性检查。'+(x==='winter'?'':'沙漠山地要求同一人的文化同时有沙漠和山地抗性，或同一人同时有「沙漠战士」和「崎岖地形专家」。两条路径不能混用。')+'所有适用环境的检查通过后，相关补给事件才会进入 3 个月冷却。'
}
function expandedReading(k){
 const v=all[k];let h='';
 if(v.head){
  h+='<section class="r1">'+head('谁会成为文化领袖')+'<p><strong>'+esc(v.head[0])+'</strong></p><p>'+esc(v.head[1])+'</p><p class="muted-rule">启用「草原可汗」时适用游牧规则。'+esc(v.head[2])+'</p></section>'
 }
 if(v.village)h+='<section class="r1 village">'+head('丘陵上的村庄区',small('各级总加成'))+
 '<table class="pilltable"><thead><tr><th>等级</th><th>附属槽</th><th>防御方优势</th><th>驻扎兵士控制力</th></tr></thead><tbody>'+
 v.village.map((vals,i)=>'<tr><th>'+['I','II','III','IV'][i]+'</th>'+vals.map(x=>'<td>+'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table><p class="muted-rule">仅在丘陵地形生效。按村庄区当前等级读取，各行不累加。</p></section>';
 if(v.hunt)h+='<section class="r1 hunt">'+head('狩猎成功率',small('主办者的文化'))+'<p>活动地点为<strong>'+esc(v.hunt)+'</strong>时，狩猎成功率的文化加值 <strong>+5</strong>。</p><p class="muted-rule">加值在最终倍率及上下限之前计算，最终成功率限制在 10% 至 80% 之间。相同的文化条件仅计一次。</p></section>';
 if(v.camp)h+='<section class="r1 camp">'+head('营地补给事件')+'<p>'+campHelp(v.camp)+'</p></section>';
 return h+tacticPane([k])
}
function readingTerms(k){
 const v=all[k];
 return [v.products,...(v.head||[]),v.hunt?'狩猎成功率 '+v.hunt:'',v.camp?campHelp(v.camp):'',v.tactics?'战术大师 '+tacticLines([k]).map(tacticSummary).join(' '):'',...(v.rules||[]).map(x=>x[1])].join(' ')
}
function readingTips(k){
 const v=all[k];let h='';
 if(v.head)h+='<p>'+esc(v.head[0])+'</p>';
 if(v.tactics)h+='<p>解锁战术大师时 · '+tacticLines([k]).map(tacticSummary).join('，')+'</p>';
 if(v.hunt)h+='<p>在'+v.hunt+'狩猎 · 成功率的文化加值 +5</p>';
 if(v.camp)h+='<p>'+esc(campHelp(v.camp))+'</p>';
 if(v.village)h+='<p>丘陵村庄区 I 至 IV 级 · 附属槽 +1，防御方优势 +2 / +4 / +6 / +8，驻扎兵士控制力 +1</p>';
 h+=provision.summary(k);
 const show=(v.rules||[]).filter(x=>v.area||v.expandedGates||/一个本文化|沿海伯爵领|领地法/.test(x[1]));
 return h+show.slice(0,3).map(x=>'<p class="legend">'+esc(x.join(' · '))+'</p>').join('')+(show.length>3?'<p>另有 '+(show.length-3)+' 条条件，可点开查看。</p>':'')
}
function areaPanel(k){
 const v=I[k], [a,b]=v.area;
 const current=S.areas?.[v.reg]||{};
 const f=(id,n)=>'<label>'+n+'<input type="number" inputmode="numeric" min="0" step="1" placeholder="填数量" data-county="'+id+'" value="'+(current[id]??'')+'"></label>';
 return '<section class="r1 area" data-area="'+k+'">'+head('地域限制 · '+esc(v.reg),goto(v.era))+
 '<p>符合任意一项即可通过地域门槛。'+(v.rules.some(([stage])=>stage!=='地域门槛')?'还须符合下方的其他研究要求。':'')+'</p>'+
 '<p><strong>地区占比 ≥ '+a+'%</strong>　当地有多少伯爵领属于本文化</p><p><strong>文化占比 ≥ '+b+'%</strong>　本文化有多少伯爵领在当地</p>'+
 '<div class="rinputs stacked">'+f('both','当地本文化数')+f('region','该地区总数')+f('culture','本文化总数')+'</div>'+
 '<div class="result" data-area-output aria-live="polite">'+areaAnswer(k,current)+'</div>'+
 '<small>数量按伯爵领填写。这里按比例直接比较，不读取存档。游戏若列出整数量门槛，以本局提示为准。</small></section>'
}
function areaAnswer(k,obj){
 const n=obj.both, r=obj.region, c=obj.culture, [x,y]=I[k].area;
 if([n,r,c].some(z=>z!=null&&(!Number.isInteger(z)||z<0))||r===0||c===0||n>r||n>c)return '请检查数量。总数须大于零，当地本文化数不能大于任一总数。';
 if(n==null||(!r&&!c))return '填入当地本文化伯爵领数和任一总数，即可试算。';
 const pct=t=>Number((n*100/t).toFixed(2))+'%';
 const hit=(r&&n*100>=r*x)||(c&&n*100>=c*y), ratio=(name,t,u)=>!t?name+'待填':name+' '+n+'/'+t+' = '+pct(t)+'（'+(n*100>=t*u?'达到':'低于')+' '+u+'%）';
 return '<b>'+(hit?'已达到地域门槛':r&&c?'两项均未达到':'已填一项未达到，另一项待填')+'</b><br>'+ratio('地区',r,x)+'<br>'+ratio('文化',c,y)
}
function discountBox(k){
 if(!T[k].explore?.some(Boolean))return '';
 const cap=D.reading.cap;
 return '<div class="r1 explore"><div class="rinputs"><label>探索文化折扣 <input type="number" min="0" max="'+cap+'" step="any" inputmode="decimal" aria-label="探索文化折扣百分比" data-reading="explore" value="'+(S.discount||0)+'"> %</label>'+
 [0,10,20,30,40,50].map(n=>'<button type="button" data-disc="'+n+'" aria-pressed="'+((S.discount||0)===n)+'">'+n+'%</button>').join('')+'</div>'+
 '<div class="muted-rule">文化领袖有「探索文化」进度时，填入已积累的折扣。上限为议员学识 × '+D.reading.learning+'%，最高 '+cap+'%。按基础费计算的项目随之调整，固定减免保持原额。</div></div>'
}
document.addEventListener('input',e=>{
 const key=e.target.dataset.county;if(!key)return;
 const el=e.target.closest('[data-area]'),k=el.dataset.area, v=I[k], o=((S.areas??={})[v.reg]??={});
 if(e.target.value==='')delete o[key];else o[key]=Number(e.target.value);
 el.querySelector('[data-area-output]').innerHTML=areaAnswer(k,o)
});
function newDiscount(n,focus){
 n=+Math.min(D.reading.cap,Math.max(0,Number(n)||0)).toFixed(4);
 if(n!==(S.discount||0))saveStep();
 S.discount=n;render(false,true);
 if(focus)document.querySelector(focus)?.focus({preventScroll:true})
}
document.addEventListener('change',e=>{
 const field=e.target.dataset.reading;
 if(field==='explore')newDiscount(e.target.value,'[data-reading="explore"]');
 if(field==='tactician'){saveStep();S.tactician=e.target.checked;render(false,true);document.querySelector('[data-reading="tactician"]')?.focus({preventScroll:true})}
});
document.addEventListener('click',e=>{
 const n=e.target.dataset.disc;if(n!=null)newDiscount(n,'[data-disc="'+n+'"]')
});


const terms={},items=keys(all);
for(const k of items){const a=all[k];terms[k]=[k,a.n,ncat(k),a.d,...(a.fx||[]).map(([,m])=>M[m].n),...(a.traits||[]).map(t=>t.n),...(a.notes||[]),a.reg,readingTerms(k)].join(' ').toLowerCase()}
function paintIndex(){
 const xs=keys(D[S.tab]),kw=q.value.trim().toLowerCase().split(/\s+/).filter(Boolean),cat=k=>S.tab==='C'?C[k].p[1]:S.tab==='I'?I[k].era:all[k].cat;
 let filtered=xs.filter(k=>(!S.cat||cat(k)===S.cat)&&(!S.activeOnly||owned(k))&&kw.every(w=>terms[k].includes(w)||C[k]&&[...ps(k),...ts(k),...ins(k)].some(t=>terms[t].includes(w))));
 const rank=k=>name(k)===q.value?0:kw.length?name(k).includes(kw[0])?1:terms[k].includes(kw[0])?2:3:owned(k)?0:1;
 filtered.sort((a,b)=>rank(a)-rank(b)||byName(a,b));
 $('library').innerHTML=types[S.tab]+'目录 '+small(filtered.length+' / '+xs.length);
 $('index').innerHTML=filtered.map(k=>`<button class="entry ${cls(S.k===k)}" data-act="go:${k}" data-tip="${k}">${img(symbol(k),T[k]?'mini':(C[k]||P[k]?.cat==='ethos')?'portrait':P[k]?'mask icon':'icon')}<span><strong>${name(k)}</strong>${small(short(k))}</span>${owned(k)?'<em>◆</em>':''}</button>`).join('')||'<p>没有匹配条目。试试去掉分类或缩短关键词。</p>';
}
function nav(){
 $('bar').innerHTML=btn('home',img('heritage')+'文化图鉴','brand')+'<nav>'+entries(types).map(([k,n])=>btn('tab:'+k,n+small(keys(D[k]).length),cls(S.tab===k))).join('')+'</nav><div class="utils">'+btn('drawer','目录','mob')+btn('panel','条件','mob')+btn('compare','文化对照',cls(S.page==='compare'))+btn('about','依据','wide')+'</div>';
 const f=S.tab==='I'?eras:S.tab==='C'?unique(idx.map(k=>C[k].p[1])).sort(byName):unique(Object.values(D[S.tab]).map(a=>a.cat));
 $('filters').innerHTML=select('cat',[['',S.tab==='C'?'全部传承':S.tab==='I'?'全部时代':'全部类别'],...f.map(t=>[t,cats[t]||name(t)])],S.cat,'筛选分类')+(S.tab==='C'?'':btn('active',S.activeOnly?'已选 ✓':'仅已选',cls(S.activeOnly)));
 paintIndex();
}
const dateLabel=()=>dates[S.di].split('.')[0],tipData=D.examples,align=k=>S.k===k,plainState=()=>!S.add.length&&!S.rem.length&&!keys(S.tech).length&&!keys(S.pv).length;
const years=(k=S.c)=>C[k].year?+C[k].year.split('.')[0]:null,unborn=k=>C[k].year&&(+years(k)>+dateLabel()||(+years(k)===+dateLabel()&&C[k].year.localeCompare(dates[S.di],'en',{numeric:true})>0)),eraNow=(k=S.c)=>hist(k)?.e||'';
const modified=()=>!plainState()||S.off.length>0;

const extra=k=>all[k]?.conditional_notes||[],notes=k=>unique([...all[k].notes,...extra(k).map(([d,a,b])=>S.off.includes(d)?b:a).filter(Boolean)]);
function pills(a,limit=14){
 const rows=a.map(k=>goto(k,name(k),'pill'));
 return rows.slice(0,limit).join('')+(rows.length>limit?`<details class="more"><summary>其余 ${rows.length-limit} 项</summary>${rows.slice(limit).join('')}</details>`:'')
}
function historyLine(k){
 const c=C[k],year=years(k),a=year?'于 '+year+' 年':'';
 return (c.parents.length?a+(c.parents.length===1?'分离自':'融合自')+c.parents.map(y=>goto(y,name(y),'link shine')).join(' 与 ')+(c.parents.length===1?'文化':''):year?a+'形成':name(c.p[1])+'传承')+(unborn(k)?' · 当前开局早于形成时间':'')
}
function exampleLink(id){
 if(!tipData[id])return '';
 return btn('sample:'+id,'1066 年示例','link goldText')
}
const states={overview:'传统与支柱',inno:'革新',effect:'效果与特质',compare:'文化对照'};
function hero(){
 const k=S.c,e=eraNow(),title=name(k)+(name(k).endsWith('文化')?'':'文化');
 return `<div class="hero" style="--scene:url('${A[e||eras[0]]}')"><div><span class="kicker">${dateLabel()} 年　/　${modified()?'条件试算':'原版配置'}</span><h1>${title}</h1><div class="sub">${historyLine(k)}</div></div><div class="eraFlag">${name(e)||'无开局记录'}${small(hist(k)?'革新记录 '+keys(hist(k).i).length+' 项':histText(k))}</div></div>
 <div class="tabs">${entries(states).map(([p,n])=>btn('view:'+p,n+(p==='inno'&&(hist(k)||ins().length)?small(ins().length):''),cls(p===S.page))).join('')}</div>`
}
function countText(k=S.c){
 const m=capacity(k),t=ts(k).length;
 return `<span class="${m&&t>m?'neg':'goldText'}">${m===null?t+' 项':t+' / '+m+' 格'}</span>`
}
function cardT(t){
 const a=T[t],h=cur().dl.find(([d,k,f])=>k===t||f===t),tag=h?(h[2]===t?'替代':dl[h[0]]):S.add.includes(t)?'试选':ncat(t);
 return `<article class="card"><button class="art" data-tip="${t}" data-act="go:${t}">${img(t,'picture')}<strong>${name(t)}</strong><small>${tag}</small></button>${btn('toggle:'+t,'−','remove','aria-label="移出'+name(t)+'" title="移出试算"')}</article>`
}
function overview(){
 const k=S.c,c=cur(),p=ps(),eth=p[0],t=ts(),mx=capacity(k),kids=idx.filter(key=>C[key].parents.includes(k)),missing=c.dl.filter(([d,a,b])=>S.off.includes(d)&&!t.includes(a));
 return `<section class="intro"><button class="ethos" data-act="go:${eth}" data-tip="${eth}">${img(eth,'land')}<span>民族精神　<b>${name(eth)}</b></span></button>
 <div class="pillarGrid">${p.slice(1,4).map(v=>goto(v,img(symbol(v))+`<span>${small(ncat(v))}<strong>${name(v)}</strong></span>`,'pillar')).join('')}
 ${btn('aesthetics',img('aesthetics')+`<span>${small('美学')}<strong>${name(k)}式美学</strong></span>`,'pillar','data-tip="aesthetics"')}</div>
 <div class="leader">${goto(p[4],'<span>文化领袖</span>　'+name(p[4])+'　›')}</div></section>
 <section>${head('文化传统',`<div class="tools"><span data-tip="slots">${countText()}</span>${btn('add','＋ 试选','smallbtn')}</div>`)}
 ${mx&&t.length>mx?'<p class="warn">试选数高于该时代的传统槽位，请移出一项再对照。</p>':''}
 <div class="tradGrid">${t.map(cardT).join('')}${mx===null||t.length<mx?btn('add','<b>＋</b>试选传统'+small(mx===null?'未记录槽位':'剩余 '+(mx-t.length)+' 格'),'newtrad'):''}</div>
 ${missing.map(([d,a,b])=>`<p class="asideNote">未启用${dl[d]}，${goto(a)}${b?'替换为 '+goto(b):'不再出现'}。${btn('dl:'+d,'启用','link')}</p>`).join('')}
 </section>${kids.length?`<section>${head('后继文化',small(kids.length+' 种'))}${pills(kids,12)}</section>`:''}
 ${source(k)}`
}
function source(k){
 let a=all[k],h=C[k]?.h;
 return `<details class="source"><summary>游戏文件与读数依据</summary><div>${name(k)} · <code>${k}</code><br><code>${a.src[0]} · 第 ${a.src[1]} 行</code>
 ${C[k]?`<p>${histText(k)}　${h?'<code>history/cultures/'+h+'.txt</code>':'该文化及其传承均无历史文件。'}</p>`:''}
 ${a.params?.length?'<p>关联游戏参数</p><code>'+a.params.join(' · ')+'</code>':''}
 <p>本地游戏 Build ${D.build} · ${btn('about','查看数据范围','link')}</p></div></details>`
}
function looks(){
 return (S.c==='italian'?' <div class="stat"><span>取名惯例</span><strong>意大利</strong></div>':'')+cur().art.map((s,i)=>`<div class="stat"><span>${['建筑风格','军事装备','纹章','服装'][i]}</span><strong>${esc(s.split('、')[0]||'未列独立样式')}${s.includes('、')?small('备用 · '+s.split('、').slice(1).join('、')):''}</strong></div>`).join('')
}
function innovationPage(){
 const k=S.c,h=hist(k),current=eraNow(),picked=ins(),era=S.era||current||eras[0],a=E[era],eraItems=keys(I).filter(q=>I[q].era===era),known=eraItems.filter(q=>picked.includes(q)),na=!h;
 const catLabel=val=>({all:'全部',known:'已记录 / 试选',unseen:'未记录',limited:'有附加条件'})[val];
 let shown=eraItems.filter(i=>S.show==='all'||S.show==='known'&&picked.includes(i)||S.show==='unseen'&&!picked.includes(i)||S.show==='limited'&&(I[i].reg||I[i].rules.length))
 return `<div class="times">${eras.map((v,z)=>btn('era:'+v,img(v,'timepic')+`<span>${name(v)}${small((current===v?'当前 · ':'')+(h?picked.filter(i=>I[i].era===v).length+' 项':'无历史'))}</span>`,cls(v===era),'data-tip="'+v+'"')).join('')}</div>
 <section>${head(name(era),btn('go:'+era,'时代详情 ›','link'))}
 <div class="quiet">${a.year?'最早 '+a.year+' 年　':''}${na?'无该文化的原版开局历史':current===era?'当前时代':eKeys(k).includes(era)?'已进入的时代':'尚未进入本时代'}　${histText(k)}</div>
 <p class="hint">${na?'未记载的革新保持未知。':'开局记录只代表历史文件中的发现。'}目录含其他地区与文化专属项，可点开查限制。</p>
 <div class="tools wrap">${['all','known','unseen','limited'].map(x=>btn('filter:'+x,catLabel(x),cls(x===S.show))).join('')}</div></section>
 ${['军事','民政'].map(cat=>{
  const arr=shown.filter(q=>I[q].cat===cat); if(!arr.length)return '';
  return `<section>${head(cat,small(arr.length+' 项'))}<div class="techGrid">${arr.map(i=>`<div class="tech ${cls(picked.includes(i),'found')}">${goto(i,img(i)+`<span>${name(i)}${small((i in S.tech?S.tech[i]?'试选':'已移出':h?.i[i]?'已记载':!h?'未知':'未记载')+(I[i].reg?' · '+I[i].reg:I[i].rules.length?' · 有条件':''))}</span>`,'techbody')}${btn('toggle:'+i,picked.includes(i)?'✓':'＋','check','aria-label="切换'+name(i)+'"')}</div>`).join('')}</div></section>`
 }).join('')}${shown.length?'':'<section>本时代没有符合筛选的革新。</section>'}${source(k)}`
}

const specific=(k,m)=>all[k].fx.filter(r=>r[1]===m),support=k=>idx.filter(c=>P[k]?C[c].p.includes(k):T[k]?base(c).includes(k):I[k]?hist(c)?.i[k]:false);
function grouped(list){
 const ret={};
 for(const v of list)for(const line of visible(v)){
  const [a,m,n,d]=line;if(a==='faith_character_modifier')continue;
  const id=a+'#'+m;ret[id]??={a,m,n:0,parts:[]};
  ret[id].n+=n;ret[id].parts.push([v,n]);
 }
 return ret
}
function valSign(v,u,rev){return `<b class="${v===0?'':v>0!==!!rev?'pos':'neg'}">${v>0?'+':''}${v}${u}</b>`}
function traitFacts(list,edit=true){
 const seen=new Set(),block=[];
 for(const k of list)for(const t of all[k].traits){
  const id=[t.key,t.h,t.at,t.p].join('/');
  if(seen.has(id)||!t.fx.length)continue;seen.add(id);
  block.push([k,t,id])
 }
 if(!block.length)return '';
 const rows=block.map(([k,t,id])=>`<div class="traitrow ${cls(S.traits.includes(id))}"><div class="line">${edit?btn('trait:'+id,(S.traits.includes(id)?'✓ ':'＋ ')+esc(t.n),'traitbtn'):esc(t.n)}<span>${t.at?small(esc(t.h)+'经验 ≥ '+t.at)+' ':''}${goto(k)}</span></div>${t.fx.map(([m,n,u,r])=>`<div class="stat"><span>${esc(m)}</span>${valSign(n,u,r)}</div>`).join('')}</div>`)
 return `<section>${head('特质联动',small(block.length+' 条'))}<p class="hint">人物还需拥有对应特质并达到列出的经验。点选可并排查看，特质修正另列。</p>${rows.slice(0,5).join('')}${rows.length>5?'<details class="more"><summary>再看 '+(rows.length-5)+' 条联动</summary>'+rows.slice(5).join('')+'</details>':''}</section>`
}
function effectsPage(){
 const list=total(S.c),entriesFx=Object.values(grouped(list)),arr=entriesFx.filter(t=>!S.scope||S.scope===t.a),conditions=list.filter(k=>notes(k).length);
 return `<section>${head('已选条件的数值效果',small(entriesFx.length+' 项'))}
 <p class="hint">按作用范围和同一修正相加。展开数字下的来源即可移除条件。百分比为修正值之和，额外解锁与特质单列。</p>
 <div class="tools wrap">${['',...unique(entriesFx.map(a=>a.a))].map(n=>btn('scope:'+n,scopes[n]||'全部',cls(S.scope===n))).join('')}</div>
 ${arr.map(({a,m,n,parts})=>`<div class="sumrow">${fxline([a,m,n])}<div class="parts">${parts.map(([k,v])=>`<span>${goto(k)} ${parts.length>1?fxval(m,v):''} ${P[k]?btn('choose:'+P[k].cat,'改选','bare'):E[k]?'':btn('toggle:'+k,'−','bare','aria-label="从合计移出'+name(k)+'"')}</span>`).join('')}</div></div>`).join('')||'<p>这组选择未列直接数值修正。</p>'}
 </section>${tacticPane(list,true)}${traitFacts(list)}
 ${conditions.length?`<section>${head('解锁和额外规则',small(conditions.length+' 个来源'))}${conditions.map(k=>`<details class="more"><summary>${name(k)} · ${notes(k).length} 条</summary>${notesHTML(k)}</details>`).join('')}</section>`:''}`
}
function comparison(){
 const a=S.c,b=S.compare,efA=grouped(total(a)),efB=grouped(total(b)),ms=unique([...keys(efA),...keys(efB)]).filter(id=>efA[id]?.n!==efB[id]?.n);
 const line=(title,x,y)=>`<div class="comp"><small>${title}</small><div>${x}</div><div>${y}</div></div>`;
 function diff(fn,k,v){return fn(k).filter(t=>!fn(v).includes(t))}
 const only=(fn,k,v)=>pills(diff(fn,k,v),12)||'—';
 return `<section>${head('文化对照',select('compare',idx.filter(q=>q!==a).map(q=>[q,name(q)+' · '+name(C[q].p[1])]),b,'对照文化'))}
 <p class="hint">同一开局和扩展。左列采用当前试算，右列使用原版文化配置。</p>
 ${line('开局 '+dateLabel(),'<b>'+name(a)+'</b>',goto(b,name(b)+' ↗'))}
 ${ps(a).map((t,i)=>line(ncat(t),goto(t),goto(ps(b)[i]))).join('')}
 ${line('传统',countText(a),countText(b))}${line('独有传统',only(ts,a,b),only(ts,b,a))}
 ${line('时代',name(eraNow(a))||'无历史文件',name(eraNow(b))||'无历史文件')}
 ${line('发现记录',hist(a)?ins(a).length+' 项':'无记录',hist(b)?ins(b).length+' 项':'无记录')}
 ${hist(a)&&hist(b)?line('独有革新',only(ins,a,b),only(ins,b,a)):''}</section>
 <section>${head('修正差异',small(ms.length+' 项'))}<p class="hint">「—」表示未列出同名修正。两列保留各自的来源。</p>
 ${ms.map(id=>{let {m,a}=efA[id]||efB[id];const cell=z=>z?fxval(m,z.n)+small(z.parts.map(p=>name(p[0])).join(' · ')):'—';return line(fxname(m)+'<br>'+scopes[a],cell(efA[id]),cell(efB[id]))}).join('')}</section>`
}
function notesHTML(k,showChoices=true){
 let a=all[k],baseText=a.notes;
 const show=s=>esc(s).replace(/\n/g,'<br>');
 return (baseText.length?'<ul>'+baseText.map(s=>'<li>'+show(s)+'</li>').join('')+'</ul>':'')+extra(k).map(([d,u,v])=>{
  const active=!S.off.includes(d),z=active?u:v;
  if(!showChoices)return z?'<div class="plainnote">• '+show(z)+'</div>':'';
  return `<div class="condnote ${cls(!z,'muted')}">${btn('dl:'+d,(active?'✓ ':'＋ ')+dl[d],'tiny '+cls(active))} <span>${z?show(z):'启用后　'+show(u)}</span></div>`
 }).join('')
}
function eligibility(k){
 let rows=all[k].rules.filter(([st])=>st!=='地域门槛');
 if(!rows.length)return '';
 return `<section>${head(T[k]?'确立与显示条件':I[k]?'研究范围':'选取条件')}${rows.map(([a,s])=>`<div class="gate">${small(a)}<div>${esc(s)}</div></div>`).join('')}<p class="hint">${I[k]?'研究候选与开始传播可能有不同要求。':'普通选取分显示与选取两步。融合文化另看融合条件，跳过这两步。'}试选用于比较效果，不读取存档。</p></section>`
}
function calc(k){
 const p=T[k].cost,rows=[],eth=ps()[0];let cost=0;
 for(const [j,[kind,num,desc,li]] of p.entries()){
  const actual=T[k].explore?.[j]?+(num*(1-(S.discount||0)/100)).toFixed(5):num;
  const fixed=kind==='base'||kind==='avoid'||kind==='ethos'||(kind==='special'&&li.includes(eth)),hit=kind==='base'||!(kind==='special'&&li.includes(eth))&&(kind==='avoid'?li.includes(eth):kind==='ethos'?!li.includes(eth):!!S.price[k+'/'+j]);
  const multiply=kind==='mul'||kind==='replace',amt=multiply?'×'+num:(actual>0&&kind!=='base'?'+':'')+actual;
  if(hit)cost=multiply?cost*num:cost+actual;
  const word=kind==='base'?'基础威望':kind==='ethos'?'民族精神不在「'+seq(li)+'」中':kind==='avoid'?'民族精神为「'+seq(li)+'」':desc;
  rows.push(`<div class="costline ${cls(hit)}">${fixed?`<span>${kind==='base'?esc(word):('当前为「'+name(eth)+'」 · 加价条件为'+esc(word))}</span>`:`<label><input type="checkbox" data-cost="${k}/${j}" ${hit?'checked':''}>${esc(word)}</label>`}<b>${hit?amt:fixed?'未触发（'+amt+'）':amt}</b></div>`);
 }
 return {cost:+cost.toFixed(3),rows:rows.join('')}
}
function costCard(k){
 if(!T[k].cost.length||k==='tradition_debug')return '';
 const {cost,rows}=calc(k);
 return `<section id="cost">${head('确立花费试算',`<span class="value">${cost} 威望</span>`)}
 <p class="hint">${owned(k)?'已选传统可在这里回看确立花费。':''}民族精神随当前支柱计算。勾选会触发加价或减免的情况，未勾选的金额不计入。</p>
 ${discountBox(k)}${rows}${btn('choose:ethos','改选民族精神 ↗','link')}<p class="hint">从上到下依次加减、相乘。只计算所列威望项目。</p></section>`
}
function fxGroup(k,mini=false){
 const a=all[k],rows=visible(k),hid=a.fx.filter(([,m])=>M[m].ai||M[m].hidden),grp=unique(rows.map(t=>t[0]))
 return grp.map(tag=>{
  const whose=owned(k)||eKeys(S.c).includes(k)?name(S.c)+'文化':'采用后的文化',title=tag==='character_modifier'?whose+'角色':tag==='county_modifier'?whose+'伯爵领':tag==='province_modifier'?'该文化的地产':scopes[tag];
  return `<div class="fxgroup"><h3>${title}</h3>${rows.filter(t=>t[0]===tag).map(f=>mini?`<div class="stat"><span>${esc(f[3]||M[f[1]].n)}</span>${fxval(f[1],f[2])}</div>`:fxline(f)).join('')}</div>`
 }).join('')+(!mini&&hid.length?`<details class="more"><summary>脚本中的隐藏修正与电脑偏好 · ${hid.length}</summary>${hid.map(fxline).join('')}</details>`:'')
}
function innovationState(k){
 if(k in S.tech)return S.tech[k]?'模拟已发现':'试算中移出';
 const h=hist(S.c);
 if(!h)return '无开局记录';
 return h.i[k]?'原版记载于 '+h.i[k].split('.')[0]+' 年':eras.indexOf(I[k].era)>eras.indexOf(h.e)?'后续时代':'历史文件未列为已发现'
}
function matchStatus(k){
 return I[k]?innovationState(k):T[k]?ts().includes(k)?S.add.includes(k)?'本次试选':'当前采用':'未采用':P[k]?owned(k)?'当前支柱':'其他支柱':eras.indexOf(k)<=eras.indexOf(eraNow())?'已进入':'未进入'
}
function entryHeader(k){
 const e=all[k],focus=E[k]?e.n:I[k]?name(e.era)+' · '+ncat(k):types[kind(k)]+' · '+ncat(k);
 const preview=A[k]&&k.startsWith('ethos')||E[k]||T[k];
 return `<section class="detail"><div class="crumb">${btn('view:'+(I[k]||E[k]?'inno':'overview'),'‹ '+name(S.c)+'文化','link')}<div class="tools wrap"><span>${focus}</span>${I[k]||E[k]?btn('view:overview','传统与支柱','link'):btn('view:inno','查看革新','link')}</div></div>
 <div class="detailHero ${cls(!!preview,'visual')}">${img(symbol(k),preview?'picture':P[k]?'mask icon':'icon')}<div><h1>${name(k)}</h1><span class="${cls(owned(k),'pos')}">${matchStatus(k)}</span>${I[k]?small('研究能力 · '+e.skill+(e.reg?'　地区 · '+e.reg:'')):''}${E[k]?small(e.year?'最早 '+e.year+' 年':'初始时代'):''}</div></div>
 <div class="tools wrap">${!E[k]?actions(k):btn('era:'+k,'查看时代革新','gold')}${k==='tradition_formation_fighting'?btn('sample:shooting','射箭场 · 供货示例','link'):''}${btn('view:effect','看已选效果 ›','link')}</div></section>`
}
function detail(){
 const k=S.k,a=all[k],n=notesHTML(k),mods=fxGroup(k),users=E[k]?[]:support(k),eraFor=I[k]?I[k].era:'';
 return entryHeader(k)+
 (tipData[k]?'<section class="example-note">'+head('1066 年示例',small('意大利文化'))+'<p>'+esc(tipData[k].text)+'</p>'+small('玛蒂尔达局的固定读数，不随试算变化。')+'</section>':'')+
 (n||mods?`<section>${head('文化效果',small(owned(k)||eKeys(S.c).includes(k)?'已纳入当前组合':'预览 · 未计入'))}${n}${mods}</section>`:'')+
 expandedReading(k)+provision.html(k)+
 (a.d?`<section class="lore">${esc(a.d)}</section>`:'')+
 (I[k]&&a.reg?areaPanel(k):'')+
 (E[k]?`<section>${head('本时代革新')}${pills(keys(I).filter(q=>I[q].era===k),18)}</section>`:'')+
 eligibility(k)+(T[k]?costCard(k):'')+traitFacts([k])+
 (!E[k]?`<section>${head(P[k]?'共用此支柱':I[k]?'在本期开局已记载':'原版配置采用此传统',small(users.length+' 种文化'))}${users.length?pills(users,18):'<p class="hint">所选开局和扩展下，文化配置中未查到直接引用。</p>'}</section>`:'')+
 (P[k]?`<section>${head('同类支柱')}${pills(keys(P).filter(t=>P[t].cat===P[k].cat&&t!==k).sort(byName),16)}</section>`:'')+source(k)
}
function reverse(){
 const m=S.m,from=items.filter(k=>!C[k]&&specific(k,m).length),active=from.filter(k=>owned(k)||eKeys(S.c).includes(k));
 const rows=ks=>ks.map(k=>`<div class="rev"><div class="line">${goto(k,name(k)+' ›')}${E[k]?small('时代'):P[k]&&owned(k)?small('已选'):actions(k)}</div>${specific(k,m).map(([tag,x,v,d])=>`<div class="stat"><span>${small(d||scopes[tag])}${M[m].n}</span>${fxval(m,v)}</div>`).join('')}</div>`).join('');
 return `<section>${btn('back','‹ 返回原条目','link')}<h1>${M[m].n}</h1><p class="hint">反查到 ${from.length} 个数值来源。同名词只对照同一修正，作用范围分列。可直接从这里试选条件。</p></section>
 ${active.length?`<section>${head('当前组合',small(active.length+' 项'))}${rows(active)}</section>`:''}
 ${['P','T','I','E'].map(type=>{let c=from.filter(k=>kind(k)===type&&!active.includes(k)).sort((a,b)=>Math.abs(specific(b,m)[0][2])-Math.abs(specific(a,m)[0][2]));return c.length?`<section>${head(types[type]||'时代',small(c.length+' 项'))}${rows(c)}</section>`:''}).join('')}`
}
function aside(){
 const k=S.c,x=cur(),h=hist(k),cap=capacity(k),tsnow=ts(),e=eraNow(),facts=total(k).flatMap(v=>all[v].traits.map(t=>[v,t])).filter(([v,t])=>S.traits.includes([t.key,t.h,t.at,t.p].join('/'))),shown=new Set();
 const selected=facts.filter(([v,t])=>{const k=[t.key,t.h,t.at,t.p].join('/');if(shown.has(k))return false;shown.add(k);return true});
 const dlkeys=unique([...x.dl.map(o=>o[0]),...(all[S.k]?.conditional_notes||[]).map(d=>d[0]),...total(k).flatMap(q=>extra(q).map(d=>d[0])),...S.off,...keys(dl)]);
 return `<div class="railTop">${head('试算条件',btn('reset','重置','link'))}<div class="line">${goto(k,name(k)+'文化 ›','link shine')}${btn('undo','↶ 撤销','bare',undoStack.length?'':'disabled')}</div></div>
 <div class="railGroup">${small('开局日期')}<div class="dateTabs">${dates.map((date,i)=>btn('date:'+i,date.split('.')[0],cls(S.di===i))).join('')}</div>
 <div class="line">${btn('view:inno',name(e)||'无开局记录','link')}${h||ins().length?small(ins().length+' 项革新'):''}</div>${unborn(k)?'<p class="warn">此开局早于文化形成时间，以下仅供对照。</p>':''}
 ${small(histText(k))}</div>
 <div class="railGroup">${head('传统',countText())}<div class="slots">${Array.from({length:cap||tsnow.length},(_,n)=>'<i class="'+cls(n<tsnow.length)+'"></i>').join('')}</div>
 ${cap?small('初始 '+D.slots+' 格'+(cap>D.slots?' ＋ 时代 '+(cap-D.slots)+' 格':'')):small('缺少时代记录，无法确定槽位')}
 <div class="chosen">${tsnow.map(t=>`<div>${goto(t,img(t,'mini')+'<span>'+name(t)+'</span>','pick')}${btn('toggle:'+t,'−','bare','aria-label="移出'+name(t)+'" title="移出试算"')}</div>`).join('')}</div>
 ${btn('add',cap&&tsnow.length>=cap?'替换传统':'＋ 添加传统','block')}</div>
 <div class="railGroup">${small('民族精神')}${select('ethos',keys(P).filter(t=>P[t].cat==='ethos').map(t=>[t,name(t)]),ps()[0],'试算民族精神')}
 ${keys(S.pv).length?small('原有支柱 · '+ps().map((t,i)=>t!==x.p[i]?name(x.p[i]):'').filter(Boolean).join('、')):''}</div>
 ${selected.length?`<div class="railGroup">${head('已选特质')}${selected.map(([v,t])=>`<div class="line">${btn('trait:'+[t.key,t.h,t.at,t.p].join('/'),esc(t.n)+' ×','link')}${goto(v)}</div>${t.fx.map(([s,q,u,b])=>'<div class="stat"><span>'+esc(s)+'</span>'+valSign(q,u,b)+'</div>').join('')}`).join('')}</div>`:''}
 <div class="railGroup"><div class="line"><h3>扩展与功能</h3>${small('已开 '+(keys(dl).length-S.off.length)+' / '+keys(dl).length)}</div>
 ${dlkeys.map((d,i)=>`${i===Math.max(2,x.dl.length)?'<details id="more-dlc"><summary>其他扩展</summary>':''}<label class="tick"><input type="checkbox" data-dl="${d}" ${S.off.includes(d)?'':'checked'}><span>${dl[d]}${x.dl.filter(a=>a[0]===d).map(([,v,f])=>small(name(v)+(f?' ⇄ '+name(f):''))).join('')}</span></label>`).join('')}</details>
 ${small('按原版配置替换传统与说明，不推断账号拥有的扩展。')}</div>
 <div class="railGroup">${btn('about','版本与数据范围 ↗','link')}${small('Build '+D.build+'　·　离线查阅')}</div>`
}

S.traits=[];S.returnPage='overview';S.m='';
for(const k of items)if(extra(k).length)terms[k]+=' '+extra(k).flat().join(' ');
let actionsDone=0;
const opp=(a,k)=>a.includes(k)?a.filter(e=>e!==k):[...a,k];
const curData=()=>[...ps(),...ts(),...ins(),...eKeys(S.c)];
function msg(s){
 clearTimeout(toastTimer);$('toast').textContent=s;$('toast').classList.add('lit');toastTimer=setTimeout(()=>$('toast').classList.remove('lit'),2100)
}
function idRoute(){
 const suffix=S.page==='inno'&&S.era?'/'+S.era:S.page==='reverse'?'/'+S.m:'';
 return '#'+[S.c,S.k,S.page,S.di].join('/')+suffix
}
function saveStep(){undoStack.push(structuredClone(S));if(undoStack.length>48)undoStack.shift()}
function resetMods(){provision.clear();Object.assign(S,{discount:0,tactician:false,areas:{},add:[],rem:[],tech:{},pv:{},price:{},repl:'',traits:[],scope:''})}
function clearFilter(){S.cat='';q.value='';S.activeOnly=false}
function chooseCulture(k){
 if(k===S.c)return;
 S.c=k;resetMods();S.era='';S.show='all';
 if(S.c===S.compare)S.compare=S.c==='french'?'italian':'french'
}
function go(k){
 if(!Object.hasOwn(all,k))return;
 if(S.tab!==kind(k)){clearFilter();S.tab=E[k]?'I':kind(k)}
 if(C[k]){saveStep();chooseCulture(k);S.page='overview'}
 else S.page='detail';
 S.k=k;render(true)
}
function view(page){
 S.page=page;S.k=S.c;
 if(S.tab!=='C'){S.tab='C';clearFilter()}
 render(true)
}
function cultureTabs(tab){
 S.tab=tab;clearFilter();
 if(tab==='C'){S.k=S.c;S.page='overview'}
 else if(!D[tab][S.k]){
  S.k=tab==='T'?ts()[0]||'tradition_formation_fighting':tab==='P'?ps()[0]:ins().find(i=>I[i].era===eraNow())||keys(I)[0];S.page='detail'
 }
 render(true);document.body.dataset.drawer=matchMedia('(max-width: 760px)').matches?'book':''
}
function render(navigate=false,preserve=false){
 closeTip();const pos=$('aside').scrollTop,ix=$('index').scrollTop,top=scrollY;
 const open=Array.from(document.querySelectorAll('details[id][open]'),d=>d.id);
 if(navigate)document.body.dataset.drawer='';
 if(sheet.open)sheet.close();
 nav();
 $('page').innerHTML=S.page==='detail'?detail():S.page==='reverse'?reverse():hero()+(S.page==='inno'?innovationPage():S.page==='compare'?comparison():S.page==='effect'?effectsPage():overview());
 $('aside').innerHTML=aside();
 open.forEach(id=>{if($(id))$(id).open=true});
 $('aside').scrollTop=pos;$('index').scrollTop=ix;
 if(navigate){
   const item=$('index').querySelector('.on');
   if(item){const r=item.getBoundingClientRect(),l=$('index').getBoundingClientRect();if(r.bottom>l.bottom||r.top<l.top)$('index').scrollTop+=r.top-l.top-30}
   else $('index').scrollTop=0;
   scrollTo(0,0)
 }else scrollTo(0,top);
 document.title=(S.page==='reverse'?M[S.m].n:name(S.k))+' · 文化图鉴';
 if(!preserve){
  const data={S:structuredClone(S),q:q.value};
  if(navigate&&location.hash!==idRoute()){history.pushState(data,'',idRoute());actionsDone++}else history.replaceState(data,'',idRoute())
 }
}
function modal(title,content){
 closeTip();$('title').textContent=title;$('dialog-body').innerHTML=content;
 if(!sheet.open)sheet.showModal();$('dialog-body').scrollTop=0;
}
function picker(cat=''){
 let p=cat?keys(P).filter(i=>P[i].cat===cat):keys(T).filter(k=>k!=='tradition_debug'&&!owned(k));
 modal(cat?'试选'+cats[cat]:'试选传统',`<div class="search sticky"><input placeholder="找名字、特质、效果…" type="search" id="quick" aria-label="筛选试选条目"></div><div id="options"></div>`)
 const show=()=>{
  const value=$('quick').value.trim().toLowerCase(),out=p.filter(k=>terms[k].includes(value)).sort(byName);
  $('options').innerHTML=out.map(k=>`<div class="picker"><div>${img(symbol(k),T[k]?'mini':(C[k]||P[k]?.cat==='ethos')?'portrait':P[k]?'mask icon':'icon')}<div>${goto(k,name(k)+' ›')}${small(ncat(k)+'　'+(visible(k).slice(0,2).map(([,m,x])=>M[m].n+' '+(x>0?'+':'')+x+M[m].u).join('、')||esc((notes(k)[0]||'').slice(0,32))))}</div></div>${owned(k)?small('当前'):btn('toggle:'+k,'试选')}</div>`).join('')||'<p>没有匹配的条目。</p>';
 }
 show();$('quick').oninput=show;$('quick').focus()
}
function switchT(k,hit){
 S.add=S.add.filter(t=>t!==k);S.rem=S.rem.filter(t=>t!==k);
 if(base(S.c).includes(k)){if(!hit)S.rem.push(k)}else if(hit)S.add.push(k)
}
function apply(k,drop=''){
 const present=owned(k);
 if(P[k]&&present)return picker(P[k].cat)
 if(T[k]&&!present&&!drop&&capacity(S.c)!==null&&ts().length>=capacity(S.c)){
  modal('传统槽位已满','<p>试选「'+name(k)+'」时，选择要替换的传统。</p>'+ts().map(t=>btn('swap:'+k+':'+t,img(t,'mini')+name(t)+'　→　'+name(k),'swap')).join(''));return
 }
 saveStep()
 if(T[k]){
  if(drop)switchT(drop,false)
  switchT(k,!present)
 }else if(I[k]){
  if(!!hist(S.c)?.i[k]===!present)delete S.tech[k];else S.tech[k]=!present
 }else if(P[k]){
  let cat=P[k].cat;if(cur().p.includes(k))delete S.pv[cat];else S.pv[cat]=k
 }
 if(S.page==='detail'&&P[S.k]&&P[k]&&P[k].cat===P[S.k].cat)S.k=k;
 render();msg((present?'已移出　':drop?'已替换为　':'已试选　')+name(k))
}
function dlSwitch(d){
 saveStep();const was=base(S.c);S.off=opp(S.off,d);
 const now=base(S.c),gone=was.filter(t=>!now.includes(t)),newer=now.filter(t=>!was.includes(t));
 S.rem=S.rem.filter(t=>!gone.includes(t)&&!newer.includes(t));S.add=S.add.filter(t=>!gone.includes(t)&&!newer.includes(t));
 render();msg((S.off.includes(d)?'已关闭':'已启用')+dl[d]+(gone.length?'　− '+seq(gone):'')+(newer.length?'　＋ '+seq(newer):''))
}
function info(){
 modal('版本与数据范围',`<p>本机 CK3 简体中文 · Steam Build ${D.build}。读取原版配置和文化历史，默认意大利文化、1066 年 9 月 15 日、扩展功能全开。</p>
 <h3>目录收录</h3><p>${keys(C).length} 种文化、${keys(P).length} 项支柱、${keys(T).length} 项传统、${keys(I).length} 项革新和四个时代。包括游戏文件中的历史文化、隐藏和调试条目。</p>
 <h3>开局与支柱</h3><p>革新按开局日期截取该文化的独立历史，缺少时使用传承历史。历史未列出的革新可能由开局事件等其他途径获得。临时改选支柱不重写原文化的历史。槽位按初始 ${D.slots} 格与已进入时代的加成试算。</p>
 <h3>试算边界</h3><p>扩展开关调整原文件指定的传统、替代项和文案。试选不代表已达到确立或研究条件。威望按所列条件估算，不负责确认实际费用、发现资格或剩余年限。未读取存档。临时试选仅对本页面生效。</p>
 <h3>轻量离线版</h3><p>图标和插画随页面保存。悬浮时直接显示文字与数值。1066 年示例保留当局读数，角色或文化条件变化后以试算结果为准。</p>
 <p>游戏图像与文字归原权利人所有。本地查阅版。</p>`)
}
document.addEventListener('click',e=>{
 if(document.body.dataset.drawer&&e.target.closest('#page')&&!e.target.closest('button')){document.body.dataset.drawer='';return}
 const node=e.target.closest('[data-act]'); if(!node){
 if(e.target===sheet)sheet.close();return
 }
 const [a,k,third]=node.dataset.act.split(':');closeTip();
 if(a==='dismiss')return sheet.close();
 if(a==='tab')return cultureTabs(k);
 if(a==='go')return go(k);
 if(a==='view')return view(k);
 if(a==='compare')return view('compare');
 if(a==='home')return go(S.c);
 if(a==='sample'){
  const item=tipData[k];
  if(item)modal(item.title+' · 1066 年示例','<p>'+esc(item.text)+'</p>'+small('意大利文化 · 玛蒂尔达局，固定读数'));
  return
 }
 if(a==='drawer'||a==='panel'){const id=a==='drawer'?'book':'aside';document.body.dataset.drawer=document.body.dataset.drawer===id?'':id;return}
 if(a==='back'){S.page=S.returnPage==='reverse'?'overview':S.returnPage||'overview';if(S.page==='detail'&&C[S.k])S.page='overview';render(true);return}
 if(a==='about')return info()
 if(a==='add')return picker();
 if(a==='choose')return picker(k);
 if(a==='aesthetics')return modal(name(S.c)+'式美学',looks()+exampleLink('aesthetics'));
 if(a==='reverse'){
  S.returnPage=S.page;S.m=k;S.page='reverse';render(true);return
 }
 if(a==='dl')return dlSwitch(k)
 if(a==='toggle')return apply(k);
 if(a==='swap')return apply(k,third);
 if(a==='undo'){
  if(undoStack.length){S=undoStack.pop();clearFilter();render();msg('已撤销上一步')}return
 }
 if(a==='reset'){saveStep();resetMods();S.off=[];S.di=1;S.show='all';S.era='';render();msg('已恢复 1066 年原版配置');return}
 if(a==='date'){saveStep();S.di=+k;S.era='';S.tech={};S.show='all';render();return}
 if(a==='active'){S.activeOnly=!S.activeOnly;nav();return}
 if(a==='scope'){S.scope=k;render();return}
 if(a==='filter'){S.show=k;render();return}
 if(a==='era'){S.era=k;S.show='all';view('inno');return}
 if(a==='trait'){saveStep();S.traits=opp(S.traits,k);render();return}
})
document.addEventListener('change',e=>{
 const {sel,cost,dl}=e.target.dataset,key=e.target.value;
 if(dl)return dlSwitch(dl);
 if(cost){saveStep();S.price[cost]=e.target.checked;render();return}
 if(sel==='cat'){S.cat=key;$('index').scrollTop=0;paintIndex()}
 if(sel==='ethos')apply(key);
 if(sel==='compare'){S.compare=key;render()}
})
q.oninput=()=>{$('index').scrollTop=0;paintIndex()}
q.onkeydown=e=>{if(e.key==='Enter')$('index').querySelector('button')?.click()}
function closeTip(){clearTimeout(timer);tip.hidden=true;lastKey=''}
function tooltip(k){
 if(k==='slots')return '<h3>传统槽位</h3><p>'+countText()+'　初始 '+D.slots+' 格，后续时代每期增加 1 格。</p>';
 if(k==='aesthetics')return '<h3>'+name(S.c)+'式美学</h3>'+looks();
 const o=all[k];
 if(C[k])return `<h3>${name(k)}文化</h3><p>${seq(ps(k).slice(0,4))}</p><p>${seq(ts(k))||'未列初始传统'}</p>${small((name(eraNow(k))||'无开局记录')+'　'+histText(k))}`;
 if(!o)return '';
 return `<div class="line"><h3>${o.n}</h3>${small(T[k]?'文化传统':P[k]?ncat(k):I[k]?'革新':'时代')}</div>${I[k]?'<p>'+name(o.era)+' · '+innovationState(k)+'</p>':''}${notesHTML(k,false)}${fxGroup(k,true)}${readingTips(k)}
 ${o.traits.length?'<p>关联特质　'+unique(o.traits.map(x=>x.n)).slice(0,6).join('、')+'</p>':''}
 ${o.d?'<p class="legend">'+esc(o.d)+'</p>':''}${!o.d&&!o.notes.length&&!o.fx.length?small('共 '+support(k).length+' 种文化使用'):''}`
}
function hoverContent(id){
 const summary=tooltip(id);
 if(id==='tradition_formation_fighting')return summary+'<button class="sample-link" data-act="sample:shooting">射箭场 · 供货示例 ↗</button>';
 if((id==='heritage_latin'||id==='language_italian'||id==='martial_custom_male_only')&&tipData[id]&&S.c==='italian'&&S.di===1&&!modified())return summary+'<p class="legend">1066 年意大利 · '+esc(tipData[id].text)+'</p>';
 return summary
}
function openTip(el){
 if(sheet.open||matchMedia('(max-width:760px)').matches)return;
 const id=el.dataset.tip;if(!id||!el.isConnected)return;
 const r=el.getBoundingClientRect();tip.innerHTML=hoverContent(id);tip.hidden=false;tip.scrollTop=0;
 const w=tip.offsetWidth,h=tip.offsetHeight;
 tip.style.left=Math.max(7,Math.min(innerWidth-w-7,r.right+w+7<innerWidth?r.right+4:r.left-w-4))+'px';
 tip.style.top=Math.max(8,Math.min(innerHeight-h-8,r.top-8))+'px';lastKey=id;
}
document.addEventListener('mouseover',e=>{
 const t=e.target.closest('[data-tip]');
 if(t&&!t.contains(e.relatedTarget)){clearTimeout(timer);timer=setTimeout(()=>openTip(t),240)}
 if(e.target.closest('#tip'))clearTimeout(timer)
});
document.addEventListener('mouseout',e=>{
 const t=e.target.closest('[data-tip],#tip');if(t&&!t.contains(e.relatedTarget)){clearTimeout(timer);timer=setTimeout(closeTip,180)}
});
document.addEventListener('focusin',e=>{if(e.target.matches('[data-tip]:focus-visible'))openTip(e.target)});
document.addEventListener('focusout',closeTip);
addEventListener('keydown',e=>{if(e.key==='Escape'){closeTip();document.body.dataset.drawer=''}else if(e.key==='/'&&!sheet.open&&!['INPUT','SELECT'].includes(e.target.tagName)){e.preventDefault();document.body.dataset.drawer='book';q.focus()}})
addEventListener('resize',closeTip);
addEventListener('scroll',e=>{if(e.target!==tip)closeTip()},true);
function restore(){
 const parts=location.hash.slice(1).split('/'),c=parts[0],value=parts[1];
 if(history.state?.S?.c&&Object.hasOwn(C,history.state.S.c)){S=history.state.S;q.value=history.state.q||''}
 else{
  if(Object.hasOwn(C,c))chooseCulture(c);
  const k=Object.hasOwn(all,value)?value:Object.hasOwn(all,c)?c:S.c;
  S.k=k;S.tab=E[k]?'I':kind(k);S.page=k===S.c&&states[parts[2]]?parts[2]:C[k]?'overview':'detail';
  if([0,1,2].includes(+parts[3]))S.di=+parts[3];
  if(parts[2]==='inno'&&Object.hasOwn(E,parts[4]))S.era=parts[4];
  if(parts[2]==='reverse'&&Object.hasOwn(M,parts[4])){S.m=parts[4];S.page='reverse'}
 }
 render(false)
}
addEventListener('popstate',restore);restore()

}
