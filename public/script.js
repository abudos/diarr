const $=s=>document.querySelector(s);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
async function post(url,body){
  let r;
  try{r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})}
  catch(e){throw new Error('Нет связи с сервером. Проверьте, что он запущен.')}
  const d=await r.json().catch(()=>({}));
  if(!r.ok)throw new Error(d.error||'Ошибка сервера ('+r.status+')');
  return d;
}
const photoCache={};
async function photo(q){
  if(q in photoCache)return photoCache[q];
  try{const r=await fetch('/api/photo?q='+encodeURIComponent(q));photoCache[q]=(await r.json()).url}catch(e){photoCache[q]=null}
  return photoCache[q];
}
async function setPhoto(node,q){const u=await photo(q);if(u)node.style.backgroundImage=`url("${u.replace(/"/g,'%22')}")`}
const loader=()=>{const d=el('div','dots');d.innerHTML='<span></span><span></span><span></span>';return d};

/* ---------- Навигация ---------- */
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('nav button').forEach(x=>x.classList.toggle('on',x===b));
  document.querySelectorAll('section').forEach(s=>s.classList.toggle('on',s.id==='s-'+b.dataset.t));
  window.scrollTo({top:0,behavior:'smooth'});
  if(b.dataset.t==='explore'&&lmap)setTimeout(()=>lmap.invalidateSize(),100);
});

/* ---------- Анкета ---------- */
const state={budget:null,time:null,int:new Set()};
function chips(id,items,single,key){
  const box=$(id);
  items.forEach(it=>{const b=el('button','chip',it.l);b.onclick=()=>{
    if(single){box.querySelectorAll('.chip').forEach(c=>c.classList.remove('sel'));b.classList.add('sel');state[key]=it;
      if(key==='budget')$('#budget-own').value='';if(key==='time')$('#time-own').value=''}
    else{b.classList.toggle('sel');b.classList.contains('sel')?state.int.add(it.l):state.int.delete(it.l)}};box.appendChild(b)});
}
chips('#q-budget',[{l:'До 30 000 ₸',v:'до 30 000 тенге'},{l:'30 000–70 000 ₸',v:'30 000–70 000 тенге'},{l:'70 000–150 000 ₸',v:'70 000–150 000 тенге'},{l:'Более 150 000 ₸',v:'более 150 000 тенге'}],true,'budget');
chips('#q-time',[{l:'1 день',v:'1 день'},{l:'2–3 дня',v:'2–3 дня'},{l:'7 дней',v:'7 дней'}],true,'time');
chips('#q-int',['Природа и горы','История и культура','Архитектура','Экстремальный отдых','Фотография и красивые места','Национальная кухня','Отдых и релаксация','Музеи и достопримечательности'].map(l=>({l})),false);
$('#budget-own').oninput=()=>{document.querySelectorAll('#q-budget .chip').forEach(c=>c.classList.remove('sel'));state.budget=null};
$('#time-own').oninput=()=>{document.querySelectorAll('#q-time .chip').forEach(c=>c.classList.remove('sel'));state.time=null};
$('#to-walk').onclick=e=>{e.preventDefault();$('#walk').scrollIntoView({behavior:'smooth'})};

$('#go').onclick=async()=>{
  const out=$('#route');out.textContent='';
  const own=$('#budget-own').value.trim();
  const budget=own?own+' тенге':state.budget&&state.budget.v;
  const start=$('#start').value.trim();
  const time=$('#time-own').value.trim()||(state.time&&state.time.v);
  const interests=[...state.int];
  const miss=[];if(!budget)miss.push('бюджет');if(!start)miss.push('место старта');if(!time)miss.push('время');if(!interests.length)miss.push('интересы');
  if(miss.length){out.appendChild(el('p','err','Заполните: '+miss.join(', ')+'.'));return}
  const btn=$('#go');btn.disabled=true;btn.textContent='ИИ строит маршрут…';out.appendChild(loader());
  try{const r=await post('/api/route',{budget,start,time,interests});out.textContent='';renderRoute(out,r,budget)}
  catch(e){out.textContent='';out.appendChild(el('p','err',e.message))}
  btn.disabled=false;btn.textContent='Создать мой маршрут';
};
function parseBudget(s){const n=(s.replace(/\s/g,'').match(/\d+/g)||[]).map(Number);
  if(/до/.test(s))return n[0];if(/более/.test(s))return null;return n.length>1?n[1]:n[0]}
function renderRoute(out,r,budget){
  const c=el('div','card');
  c.appendChild(el('h2',null,r.title||'Маршрут'));c.appendChild(el('p','mut',r.summary||''));
  (r.days||[]).forEach(d=>{
    const day=el('div','day');day.appendChild(el('h3',null,d.label));
    (d.stops||[]).forEach(s=>{
      const b=el('div','card');b.style.margin='8px 0';
      const th=el('div','thumb',s.emoji||'📍');b.appendChild(th);setPhoto(th,s.photoQuery||s.name);
      b.appendChild(el('b',null,s.name));b.appendChild(el('div','mut',s.note));
      b.appendChild(el('div','mut','Путь: '+(s.km!=null?s.km+' км':'—')+(s.travel?' · '+s.travel:'')));day.appendChild(b)});
    c.appendChild(day)});
  const t=el('table');t.innerHTML='<tr><th>Статья расходов</th><th>₸</th></tr>';let tot=0;
  (r.costs||[]).forEach(x=>{const a=Number(x.amount)||0;tot+=a;const tr=el('tr');tr.appendChild(el('td',null,x.item));tr.appendChild(el('td',null,a.toLocaleString('ru-RU')));t.appendChild(tr)});
  const tr=el('tr');tr.appendChild(el('th',null,'Итого'));tr.appendChild(el('th',null,tot.toLocaleString('ru-RU')+' ₸'));t.appendChild(tr);
  c.appendChild(t);
  const lim=parseBudget(budget);
  const v=el('p',null,lim==null?'Бюджет не ограничен сверху — итог в пределах нормы.':tot<=lim?`Укладываемся в бюджет: запас ${(lim-tot).toLocaleString('ru-RU')} ₸.`:`Превышение бюджета на ${(tot-lim).toLocaleString('ru-RU')} ₸.`);
  v.className=lim!=null&&tot>lim?'msg-bad':'msg-ok';c.appendChild(v);
  if(lim!=null&&tot>lim&&(r.alternatives||[]).length){c.appendChild(el('h3',null,'Как сэкономить'));r.alternatives.forEach(a=>c.appendChild(el('div','mut','• '+a)))}
  if((r.tips||[]).length){c.appendChild(el('h3',null,'Советы ИИ'));r.tips.forEach(a=>c.appendChild(el('div','mut','• '+a)))}
  c.appendChild(el('div','credit','Фото: Википедия / Wikimedia Commons. Цены примерные.'));
  out.appendChild(c);c.scrollIntoView({behavior:'smooth'});
}

/* ---------- Конструктор прогулки (кейс) ---------- */
const VENUES=[{n:'Зал домбры',t:'Музыка',m:20,e:'🎵'},{n:'Мастерская орнамента',t:'Ремёсла',m:30,e:'🎨'},{n:'Фотогалерея',t:'История',m:15,e:'📷'}];
const sel=new Set();const GAP=5;
const total=idx=>idx.reduce((s,i)=>s+VENUES[i].m,0)+GAP*Math.max(0,idx.length-1);
const names=idx=>idx.map(i=>VENUES[i].n).join(' → ');
function renderStops(){
  const box=$('#stops');box.textContent='';
  VENUES.forEach((v,i)=>{const b=el('button','stop'+(sel.has(i)?' sel':''));
    b.appendChild(el('span','em',v.e));b.appendChild(el('b',null,v.n));b.appendChild(el('small',null,v.t+' · '+v.m+' мин'));
    b.appendChild(el('small',null,sel.has(i)?'✓ В плане · нажми, чтобы убрать':'Нажми, чтобы добавить'));
    b.onclick=()=>{sel.has(i)?sel.delete(i):sel.add(i);renderWalk()};box.appendChild(b)});
}
function renderWalk(){
  renderStops();
  const out=$('#walkres');out.textContent='';
  const lim=Number($('#limit').value);
  if(!Number.isInteger(lim)||lim<=0){out.appendChild(el('p','err','Введите лимит — целое положительное число минут.'));return}
  const idx=[...sel].sort();
  if(!idx.length){out.appendChild(el('p','mut','Маршрут пуст. Добавьте хотя бы одну площадку.'));return}
  const tot=total(idx),visit=idx.reduce((s,i)=>s+VENUES[i].m,0),tr=GAP*(idx.length-1);
  const r=el('div','res '+(tot<=lim?'ok':'bad'));
  const l=document.createElement('div');
  idx.forEach(i=>l.appendChild(el('div',null,VENUES[i].e+' '+VENUES[i].n+' — '+VENUES[i].m+' мин')));
  r.appendChild(l);
  r.appendChild(el('div','mut',`Визиты: ${visit} мин · Переходы: ${tr} мин (${idx.length-1}×${GAP}) · Итого: ${tot} мин`));
  r.appendChild(el('div',tot<=lim?'msg-ok':'msg-bad',tot<=lim?`Успеваете! Остаётся ${lim-tot} мин.`:`Превышение лимита на ${tot-lim} мин.`));
  if(tot>lim){
    const opts=idx.map(rm=>idx.filter(i=>i!==rm)).filter(o=>o.length>=1&&total(o)<=lim);
    if(!opts.length){r.appendChild(el('p','mut','Убрав одну остановку, уложиться в лимит нельзя'+(idx.length===1?' (единственную площадку убирать бессмысленно — останется пустой маршрут). Увеличьте лимит.':'. Увеличьте лимит или уберите больше площадок вручную.')))}
    else{
      const best=Math.max(...opts.map(total));const top=opts.filter(o=>total(o)===best);
      const rm=idx.filter(i=>!top[0].includes(i))[0];
      const box=el('div',null);box.style.marginTop='10px';
      box.appendChild(el('b',null,`Предложение: убрать «${VENUES[rm].n}»`));
      box.appendChild(el('div','mut',`Было: ${tot} мин. Станет: ${best} мин, запас ${lim-best} мин. Маршрут: ${names(top[0])}.`));
      if(top.length>1){const alt=top.slice(1).map(o=>'без «'+VENUES[idx.find(i=>!o.includes(i))].n+'» ('+total(o)+' мин)').join(', ');box.appendChild(el('div','mut','Равноценный вариант: '+alt+'.'))}
      const ok=el('button','btn',`Согласен, убрать «${VENUES[rm].n}»`);ok.style.marginTop='8px';
      ok.onclick=()=>{sel.delete(rm);renderWalk()};box.appendChild(ok);r.appendChild(box)}
  }
  out.appendChild(r);
  const f=el('button','btn ghost','Спросить ИИ: чем занять остаток времени');f.style.marginTop='12px';
  f.onclick=async()=>{f.disabled=true;f.textContent='Думаю…';
    try{const t=await post('/api/tips',{plan:names(idx),used:tot,limit:lim});
      const p=el('p',null,t.text);p.style.whiteSpace='pre-wrap';out.appendChild(p)}catch(e){out.appendChild(el('p','err',errMsg(e)))}
    f.remove()};
  out.appendChild(f);
}
$('#limit').oninput=renderWalk;renderWalk();
$('#to-walk').onclick=e=>{e.preventDefault();$('#walk').scrollIntoView({behavior:'smooth'})};

$('#limit').oninput=renderWalk;renderWalk();

/* ---------- Чат ---------- */
const hist=[];
async function send(){
  const inp=$('#chatin');const q=inp.value.trim();if(!q)return;inp.value='';
  const log=$('#chatlog');log.appendChild(el('div','bubble u',q));
  const load=el('div','bubble a');load.appendChild(loader());log.appendChild(load);log.scrollTop=log.scrollHeight;
  hist.push({role:'user',content:q});$('#chatsend').disabled=true;
  try{const r=await post('/api/chat',{messages:hist});load.textContent=r.text;hist.push({role:'assistant',content:r.text})}
  catch(e){hist.pop();load.textContent=e.message;load.classList.add('err')}
  $('#chatsend').disabled=false;log.scrollTop=log.scrollHeight;
}
$('#chatsend').onclick=send;$('#chatin').onkeydown=e=>{if(e.key==='Enter')send()};

/* ---------- Исследовать ---------- */
['Чарынский каньон','Озеро Каинды','Медеу','Бурабай','Туркестан','Кольсайские озёра'].forEach(n=>{const b=el('button','chip',n);b.onclick=()=>{$('#place').value=n;find()};$('#ex').appendChild(b)});
let lmap=null;
async function find(){
  const q=$('#place').value.trim();const out=$('#place-out');out.textContent='';if(!q)return;
  const btn=$('#findbtn');btn.disabled=true;out.appendChild(loader());
  try{
    const r=await post('/api/place',{query:q});out.textContent='';
    if(!r.found){out.appendChild(el('p','err',r.message||'Ничего не найдено.'));btn.disabled=false;return}
    const c=el('div','card');
    const ban=el('div','banner','🏞️');c.appendChild(ban);setPhoto(ban,r.name);
    c.appendChild(el('h2',null,r.name));c.appendChild(el('div','mut','📍 '+r.location));
    const add=(h,t)=>{c.appendChild(el('h3',null,h));c.appendChild(el('p',null,t))};
    add('История',r.history);add('Чем знаменито',r.famous);
    c.appendChild(el('h3',null,'Интересные факты'));(r.facts||[]).forEach(f=>c.appendChild(el('div',null,'• '+f)));
    c.appendChild(el('h3',null,'Чем заняться'));(r.activities||[]).forEach(f=>c.appendChild(el('div',null,'• '+f)));
    add('Как добраться',r.howto);add('Стоимость',r.cost);
    c.appendChild(el('h3',null,'На карте'));
    const mp=el('div');mp.id='lmap';c.appendChild(mp);
    c.appendChild(el('div','credit','Фото: Википедия. Карта: © OpenStreetMap. Координаты и цены подобраны ИИ — сверяйте с навигатором.'));
    out.appendChild(c);
    const lat=Number(r.lat),lon=Number(r.lon);
    if(isFinite(lat)&&isFinite(lon)&&window.L){
      if(lmap){lmap.remove();lmap=null}
      lmap=L.map(mp).setView([lat,lon],9);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,attribution:'© OpenStreetMap'}).addTo(lmap);
      L.marker([lat,lon]).addTo(lmap).bindPopup(r.name).openPopup();
    }else mp.remove();
  }catch(e){out.textContent='';out.appendChild(el('p','err',e.message))}
  btn.disabled=false;
}
$('#findbtn').onclick=find;$('#place').onkeydown=e=>{if(e.key==='Enter')find()};
