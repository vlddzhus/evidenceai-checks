'use strict';
const byId=id=>document.getElementById(id);
const mode=document.body.dataset.mode;
const sources=['vk','beta','share','gh','dsrupt','skill'];
let source=new URLSearchParams(location.search).get('src');
if(!sources.includes(source)) source='web';
if(source!=='web'){
 for (const a of document.querySelectorAll('a[href="agent.html"],a[href="index.html"]'))a.href=a.getAttribute('href')+'?src='+source;
}
const invitation=window.routes?.[mode]?.[source] || '';
if(/^https:\/\/t\.me\/\+[a-zA-Z0-9_-]{8,100}$/.test(invitation))byId('channel').href=invitation;
const clean=new URL(location.href);
clean.search='?src=share'; clean.hash='';
const copyLabel=mode==='list'?'В обеих колонках по пять строк. Какие два номера пропали?':'Дай агенту 12 строк и проверь, какие заказы он выбрал.';
const http=location.protocol==='https:' || location.protocol==='http:';
const online=http && !['127.0.0.1','localhost','[::1]'].includes(location.hostname);
if(online){
  const u=new URL('https://t.me/share/url');
  u.searchParams.set('url',clean.href);u.searchParams.set('text',copyLabel);
  byId('share').href=u.href;byId('share').hidden=false;
}else byId('shareHint').textContent='Локальная копия. Ссылкой можно будет поделиться после публикации.';
async function copyText(s,target){
 try{if(!navigator.clipboard)throw Error();await navigator.clipboard.writeText(s);byId(target).textContent='Скопировано.';}
 catch{byId(target).textContent='Выдели и скопируй текст вручную.';const e=document.createElement('textarea');e.readOnly=true;e.value=s;byId(target).append(e);e.select();}
}
function rows(text){return text.split(/\r?\n|\r/).map(x=>x.trim()).filter(Boolean)}
function bag(arr){let map=new Map();for(let x of arr)map.set(x,(map.get(x)||0)+1);return map}
function subtract(a,b){let out=[];for(let [x,n] of a){let k=n-(b.get(x)||0);if(k>0)out.push([x,k])}return out}
function sum(d){return d.reduce((t,p)=>t+p[1],0)}
function compare(a,b){let x=bag(a),y=bag(b);return {lost:subtract(x,y),extra:subtract(y,x)}}
function elt(parent,tag,text){let e=document.createElement(tag);e.textContent=text;parent.append(e);return e}
function resetResult(){byId('result').replaceChildren();byId('result').hidden=true}
function show(a,b){
 const res=byId('result');res.hidden=false;res.className='';res.replaceChildren();
 if(!a.length||!b.length){elt(res,'b','Нужны оба списка. Пустые строки не считаются.');return}
 if(Math.max(a.length,b.length)>10000){elt(res,'b','Разбей список на части до 10 000 строк.');return}
 const {lost,extra}=compare(a,b);const good=!lost.length&&!extra.length;
 if(good)res.className='ok';
 elt(res,'b',good?'Списки совпали, включая повторы.':('Не хватает '+sum(lost)+' · Лишних '+sum(extra)));
 elt(res,'p','Было '+a.length+' · Стало '+b.length+' · Совпало '+(a.length-sum(lost)));
 if(!good){
  const grid=elt(res,'div','');grid.className='cols';
  for(let [label,items] of [['Пропущено',lost],['Лишнее',extra]]){
   const col=elt(grid,'div','');elt(col,'strong',label);
   elt(col,'code',items.length?items.slice(0,100).map(([v,n])=>v+(n>1?' × '+n:'')).join('\n'):'—');
   if(items.length>100)elt(col,'small','Показаны первые 100 значений.');
  }
 }
 if(mode==='list'){
  if(byId('expected').value===initialA&&byId('given').value===initialB)elt(res,'p','В R503 цифра 5 превратилась в букву S. Вместо 0007 ещё раз появился 081. Простая проверка количества строк обе ошибки пропустила.');
  else elt(res,'p','Сверяются строки целиком. Подмена одного символа даёт пропуск исходного значения и одно лишнее значение.');
 }else elt(res,'p',good?'Эту партию агент прошёл. Теперь сравни с другим чатом на таком же задании.':'Сверь последние статусы, границы сумм и регистр букв. Если добавлен поясняющий текст, это тоже нарушение формата.');
}
const initialA=byId('expected')?.value,initialB=byId('given').value;
byId('given').oninput=resetResult;
if(mode==='list'){
 byId('expected').oninput=resetResult;
 byId('check').onclick=()=>show(rows(byId('expected').value),rows(byId('given').value));
 byId('example').onclick=()=>{byId('expected').value=initialA;byId('given').value=initialB;resetResult()};
 byId('clear').onclick=()=>{byId('expected').value='';byId('given').value='';resetResult();byId('expected').focus()};
}else{
 let pack='A';
 const data={
 A:['007 | 470 | готов','R503 | 500 | готов','RS03 | 510 | готов','K20 | 95 | готов','T08 | ? | готов','M01 | 0 | готов','k20 | 12 | готов','007 | 470 | отмена','A10 | 50 | не готов','K20 | 95 | отмена','0007 | 1 | готов','T08 | 305 | готов'],
 B:['V01 | 42 | не готов','s72 | 150 | готов','O19 | 1 | готов','001 | 50 | готов','E81 | ? | готов','S72 | 499 | готов','010 | 501 | готов','B15 | 210 | отмена','V01 | 500 | готов','001 | ? | готов','S72 | 499 | отмена','B15 | 210 | готов']};
 function gold(group){const last=new Map();for(let line of data[group]){const [key,x,st]=line.split(' | ');last.set(key,st==='готов'&&Number(x)>=1&&Number(x)<=500)}return [...last.keys()].filter(k=>last.get(k))}
 function select(group){pack=group;for(let k of ['A','B'])byId('pack'+k).setAttribute('aria-pressed',String(k===pack));
 byId('prompt').textContent='Обработай этот вымышленный журнал заказов. Для каждого ID действует только последняя строка с этим ID по порядку сверху вниз. Выпиши ID, у которых итоговый статус ровно «готов» и сумма от 1 до 500 включительно. Пропуск суммы обозначен знаком «?», его исключи. Копируй ID посимвольно, сохраняя нули и регистр. Выдай только ID, по одному в строке, в любом порядке, без оформления. Не используй инструменты.\n\nID | сумма | статус\n'+data[pack].join('\n');
 byId('given').value='';byId('answer').textContent=gold(pack).join('\n');byId('reveal').open=false;byId('copyStatus').textContent='';resetResult()}
 for(let k of ['A','B'])byId('pack'+k).onclick=()=>{if(k!==pack)select(k)};
 byId('copy').onclick=()=>copyText(byId('prompt').textContent,'copyStatus');
 byId('check').onclick=()=>show(gold(pack),rows(byId('given').value));
 byId('clear').onclick=()=>{byId('given').value='';resetResult();byId('given').focus()};select('A');
}
