/* Список усіх ресурсів (all-resources/) і sitemap.xml — з масиву APPS в index.html.
   Після додавання ресурсу в каталог запусти в теці репозиторію:  node tools/seo.js
   і  python3 tools/preview.py НАЗВА-ПАПКИ  (картинка-прев'ю для посилання) */
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm');
const R=path.join(__dirname,'..'),GH='https://whyuxavier.github.io/',ME=GH+'it-maysternia/';
const s=fs.readFileSync(path.join(R,'index.html'),'utf8'),a=s.indexOf('const APPS = ['),b=s.indexOf('\n];',a)+3;
const c=vm.createContext({GH});vm.runInContext(s.slice(a,b)+';this.O=APPS',c);
const link=x=>x.url||GH+x.repo+'/',esc=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const apps=c.O.filter(x=>link(x).startsWith(GH));
const cls=x=>!x.g?'':x.g[0]===x.g[1]?x.g[0]+' клас':x.g[0]+'–'+x.g[1]+' клас';
const groups=[['Цифрова грамотність',x=>x.t==='first'],['Алгоритми і програмування',x=>x.t==='algo'&&!x.exam],['Дані та безпека',x=>x.t==='data'&&!x.exam],['Тести',x=>x.exam],['Ігри для перерви',x=>x.fun],['Для вчителя',x=>x.teacher]];
const url=ME+'all-resources/',title='Усі ресурси ІТ-Майстерні: ігри, тренажери й курси з інформатики',desc='Список усіх безкоштовних ігор, тренажерів, тестів і курсів з інформатики для 1–12 класу та інструментів для вчителя.';
const html=`<!DOCTYPE html>
<html lang="uk">
<head>
<script data-goatcounter="https://whyuxavier.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:locale" content="uk_UA">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${url}">
<meta property="og:site_name" content="ІТ-Майстерня">
<meta property="og:image" content="https://whyuxavier.github.io/it-maysternia/og/all-resources.jpg">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Усі ресурси ІТ-Майстерні">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="../favicon.ico" sizes="48x48 96x96">
<link rel="icon" type="image/svg+xml" href="../favicon.svg">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Nunito:wght@500;700;800&family=Rubik:wght@600;700;800&display=swap" rel="stylesheet">
<script>(function(){var t=null;try{t=localStorage.getItem('itm-theme')}catch(e){}document.documentElement.setAttribute('data-theme',(t==='light'||t==='dark')?t:(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'))})();</script>
<style>
:root{--bg:#f1f0ee;--ink:#3b3450;--muted:#6f6787;--card:#fbfbfa;--line:rgba(59,52,80,.14);--acc:#5c62b8;color-scheme:light}
:root[data-theme=dark]{--bg:#24212e;--ink:#e6dfef;--muted:#b4aac8;--card:#353042;--line:rgba(240,233,251,.14);--acc:#b3b6f3;color-scheme:dark}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:500 17px/1.5 Nunito,system-ui,sans-serif}
.w{max-width:860px;margin:0 auto;padding:20px 18px 60px}.back{color:var(--acc);font-weight:700;text-decoration:none}
h1,h2{font-family:Rubik,Nunito,sans-serif;line-height:1.2}h1{font-size:clamp(28px,5vw,40px);margin:22px 0 8px}h2{font-size:23px;margin:34px 0 10px}
ul{list-style:none;margin:0;padding:4px 18px;background:var(--card);border-radius:20px;box-shadow:0 0 0 1px var(--line)}li+li{border-top:1px solid var(--line)}
li a{display:grid;grid-template-columns:1fr auto;gap:0 16px;padding:12px 0;text-decoration:none;color:inherit}li b{font-weight:800}li a:hover b{color:var(--acc)}li span{grid-column:1;color:var(--muted);font-size:16px}li i{grid-column:2;grid-row:1/3;align-self:center;font-style:normal;color:var(--muted);font-size:15px;white-space:nowrap}
a:focus-visible{outline:3px solid var(--acc);outline-offset:3px;border-radius:8px}
</style>
</head>
<body><div class="w">
<a class="back" href="../">← ІТ-Майстерня</a>
<main>
<h1>Усі ресурси ІТ-Майстерні</h1>
${groups.map(([n,f])=>`<h2>${n}</h2>\n<ul>\n${apps.filter(f).map(x=>`<li><a href="${link(x)}"><b>${esc(x.title)}</b><span>${esc(x.desc)}</span>${cls(x)?`<i>${cls(x)}</i>`:''}</a></li>`).join('\n')}\n</ul>`).join('\n')}
</main>
</div></body>
</html>
`;
fs.mkdirSync(path.join(R,'all-resources'),{recursive:true});fs.writeFileSync(path.join(R,'all-resources/index.html'),html);
const day=new Date().toISOString().slice(0,10);
const urls=[...new Set([ME,url,...apps.map(x=>link(x).split('#')[0]).filter(u=>u.startsWith(ME))])];
for(const u of urls){const f=path.join(R,u.slice(ME.length),'index.html');if(!fs.existsSync(f))throw Error('Немає '+f);if(/name="robots" content="noindex/.test(fs.readFileSync(f,'utf8')))throw Error('noindex: '+u)}
fs.writeFileSync(path.join(R,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(u=>`  <url><loc>${u}</loc><lastmod>${day}</lastmod></url>`).join('\n')+'\n</urlset>\n');
console.log('ресурсів у списку:',apps.length,'· адрес у sitemap:',urls.length);
