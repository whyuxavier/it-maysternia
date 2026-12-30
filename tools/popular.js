/* popular.json — найпопулярніші ресурси за останній тиждень: скільки разів відкрили картку з каталогу
   (подія open/НАЗВА у GoatCounter — вона однакова для застосунків з apps і з окремих репозиторіїв).
   Запускає GitHub Actions щодня (.github/workflows/popular.yml), вручну:  node tools/popular.js */
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'..'),GH='https://whyuxavier.github.io/',GC='https://whyuxavier.goatcounter.com/counter/';
const s=fs.readFileSync(path.join(R,'index.html'),'utf8'),a=s.indexOf('const APPS = ['),b=s.indexOf('\n];',a)+3;
const c=vm.createContext({GH});vm.runInContext(s.slice(a,b)+';this.O=APPS',c);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function count(p){
  for(let i=0;i<3;i++){
    const r=await fetch(GC+encodeURIComponent(p)+'.json?start=week');
    if(r.status===404)return 0;
    if(r.ok)return +String((await r.json()).count).replace(/\D/g,'')||0;
    await wait(3000*(i+1))}
  throw Error('GoatCounter не відповідає: '+p)}
(async()=>{
  const out=[];
  /* без тестів і розділу «Для вчителя»: топ — для учнів, що обирають самі */
  for(const x of c.O.filter(x=>!x.teacher&&!x.exam)){
    const q=new URL(x.url||GH+x.repo+'/').pathname.split('/').filter(Boolean),i=q.findIndex(y=>y==='apps'||y==='test'),p=i>=0?q[i+1]:q[q.length-1];out.push({p,n:await count('open/'+p)});await wait(300)}
  out.sort((x,y)=>y.n-x.n);
  if(!out.some(x=>x.n))throw Error('Усі лічильники порожні, файл не змінено');
  fs.writeFileSync(path.join(R,'popular.json'),JSON.stringify({date:new Date().toISOString().slice(0,10),top:out.filter(x=>x.n).slice(0,10)},null,1)+'\n');
  console.log(out.map(x=>x.n+'  '+x.p).join('\n'))})().catch(e=>{console.error(e.message);process.exit(1)});
