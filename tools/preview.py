"""Картинки-прев'ю для посилань (og/*.jpg, 1200×630) і теги og:image / twitter:card у сторінках.
Обкладинка й назва беруться з каталогу (APPS і ART в index.html).
Після додавання ресурсу запусти в теці репозиторію:  python3 tools/preview.py [назва-папки …]
Курси й редактори живуть в окремих репозиторіях (SITES): якщо їхні теки лежать поруч із цією,
оновити їх можна так:  python3 tools/preview.py learn-web python-maysternia …
Потрібно: pip install playwright && playwright install chromium"""
import os, re, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

R = Path(__file__).resolve().parent.parent
ME = 'https://whyuxavier.github.io/it-maysternia/'
# сторінки без власної картки в каталозі: назва, обкладинка, колір
EXTRA = {
    'apps/table-lab-8': ('Таблична лабораторія, 8 клас', 'tablelab', '--sky'),
    'apps/table-lab-9': ('Таблична лабораторія, 9 клас', 'tablelab', '--mint'),
    'apps/mood': ('Хто ти сьогодні?', 'icon', '--mint'),
    'apps/presentation': ('Презентація й захист', 'icon', '--lilac'),
    'apps/rooms': ('Кабінет учителя й батьків', 'icon', '--sky'),
    'time-capsule': ('Капсула часу', 'icon', '--butter'),
}
# окремі репозиторії: назва, обкладинка, колір, опис (для сторінок без власного)
SITES = {
    'learn-python-7': ('Python з нуля, 7 клас', 'py7', '--lilac', ''),
    'learn-python-8': ('Python з нуля, 8 клас', 'py8', '--mint', ''),
    'learn-python-9': ('Python з нуля, 9 клас', 'py9', '--sky', ''),
    'learn-web': ('HTML, CSS і JavaScript', 'web', '--mint', ''),
    'learn-roblox': ('Roblox Studio: від блоків до гри', 'roblox', '--mint', '30 уроків від першого блоку до власної гри.'),
    'python-maysternia': ('Python Майстерня', 'pyide', '--peri', ''),
    'html-maysternia': ('HTML Майстерня', 'htmlmay', '--peach', 'Онлайн-редактор HTML, CSS і JavaScript з конструктором блоків.'),
}
COLLAGE = ['pctrainer', 'robot', 'photosafari', 'keyrace', 'starbattle', 'factcheck', 'racer', 'ghost', 'pyall']

PORTFOLIO = ['web', 'keyrace', 'robot2', 'pyide', 'starbattle', 'data', 'racer', 'cyber', 'pixel']  # whyuxavier.github.io

CSS = '''
@font-face{font-family:Fx;src:url(FONTDIR/FixelDisplay-ExtraBold.woff2);font-weight:800}
@font-face{font-family:Fx;src:url(FONTDIR/FixelDisplay-SemiBold.woff2);font-weight:600}
#og{position:fixed;inset:0;z-index:2147483647;width:1200px;height:630px;overflow:hidden;font-family:Fx,sans-serif;color:#2f2a4a}
#og *{box-sizing:border-box}
#og .br{position:absolute;left:64px;top:56px;display:flex;align-items:center;gap:16px;font-weight:600;font-size:34px}
#og .br svg{width:60px;height:60px}
#og .t{position:absolute;left:64px;top:150px;height:400px;width:476px;display:flex;align-items:center}
#og .t span{display:block;font-weight:800;line-height:1.08;letter-spacing:-.01em;text-wrap:balance;width:100%}
#og .t i{font-style:normal;white-space:nowrap}#og .t b{font-weight:800}#og .t u{display:block;margin-top:22px;font-weight:600;font-size:36px;line-height:1.25;letter-spacing:0;text-decoration:none}
#og .a{position:absolute;right:56px;top:140px;width:560px;height:350px;display:grid;place-items:center;border-radius:40px;overflow:hidden;box-shadow:0 22px 50px rgba(60,50,140,.20),0 0 0 6px #fff}
#og .a>svg{width:560px;height:350px;display:block;flex:none}
#og .a.i{background:rgba(255,255,255,.55)}#og .a.i img{width:240px;height:240px;filter:drop-shadow(0 16px 18px rgba(60,50,140,.22))}
#og .g{position:absolute;left:590px;top:-10px;display:grid;grid-template-columns:repeat(3,268px);gap:22px;transform:rotate(-8deg)}
#og .g div{height:168px;border-radius:24px;overflow:hidden;box-shadow:0 12px 26px rgba(60,50,140,.18),0 0 0 4px #fff}
#og .g div:nth-child(3n+2){transform:translateY(-52px)}
#og .g svg{width:100%;height:100%;display:block}
'''
JS = '''async ({title,art,bg,icon,logo,collage,colors,sub})=>{
 document.getElementById('og')?.remove();
 const o=document.createElement('div');o.id='og';
 const pc=k=>`<svg viewBox="0 0 320 200">${artSVG(k)}</svg>`;
 // короткі слова з дефісом не розриваємо
 const words=t=>t.split(' ').map(w=>{const e=document.createElement('i');e.textContent=w;if(w.length>13)e.style.whiteSpace='normal';return e.outerHTML}).join(' ');
 const c=collage?(colors||['#fff1e8','#ddd3fb']):(BGC[bg.replace('--','')]||BGC.lilac);
 o.style.background=`linear-gradient(135deg,${c[0]},${c[1]})`;
 const pic=collage?`<div class="g">${collage.map(k=>`<div>${pc(k)}</div>`).join('')}</div>`
   :icon?`<div class="a i"><img src="${icon}"></div>`:`<div class="a">${pc(art)}</div>`;
 o.innerHTML=pic+(collage?'':`<div class="br">${logo}<span>ІТ-Майстерня</span></div>`)+`<div class="t"><span></span></div>`;
 const s=o.querySelector('.t span');
 if(collage){s.innerHTML=logo.replace('<svg','<svg style="width:104px;height:104px;display:block;margin-bottom:30px"')+'<b></b>';s.querySelector('b').innerHTML=words(title);if(sub){const e=document.createElement('u');e.textContent=sub;s.append(e)}o.querySelector('.t').style.cssText='top:0;height:630px'}
 else s.innerHTML=words(title);
 document.body.append(o);
 await document.fonts.load('800 60px Fx','Їж');await document.fonts.load('600 30px Fx','Їж');
 for(const i of o.querySelectorAll('img'))await i.decode();
 let f=92;const h=collage?500:390;do{s.style.fontSize=(f-=2)+'px'}while(f>40&&(s.scrollWidth>s.clientWidth+1||s.offsetHeight>h));
 return f}'''

def tags(html, url, alt, page='', desc=''):
    alt = alt.replace('&', '&amp;').replace('"', '&quot;')
    site = '' if 'og:site_name' in html and 'og/' not in url else '<meta property="og:site_name" content="ІТ-Майстерня">\n'
    new = (f'{site}<meta property="og:image" content="{url}">\n'
           f'<meta property="og:image:type" content="image/jpeg">\n<meta property="og:image:width" content="1200">\n'
           f'<meta property="og:image:height" content="630">\n<meta property="og:image:alt" content="{alt}">\n'
           f'<meta name="twitter:card" content="summary_large_image">\n')
    # усе — лише в першому <head>, щоб не зачепити HTML усередині скриптів гри
    cut = html.index('</head>') if '</head>' in html else 0
    head, rest = html[:cut], html[cut:]
    head = re.sub(r'<meta (?:property="og:(?:' + ('site_name|' if site else '') + r'image[^"]*)"|name="twitter:card")[^>]*>\n?', '', head)
    m = re.search(r'<meta property="og:url"[^>]*>\n?', head) or re.search(r'<meta name="description"[^>]*>\n?', head) or re.search(r'<title>[^<]*</title>\n?', head)
    add = new
    if 'property="og:title"' not in head:
        t = alt if desc else re.search(r'<title>([^<]*)', head)[1]
        own = re.search(r'<meta name="description" content="([^"]*)"', head)
        d = own[1] if own else desc
        add = ('' if own else f'<meta name="description" content="{d}">\n') + f'<meta property="og:type" content="website">\n<meta property="og:locale" content="uk_UA">\n<meta property="og:title" content="{t}">\n<meta property="og:description" content="{d}">\n' + (f'<meta property="og:url" content="{page}">\n' if page else '') + new
    pre = head[:m.end()]
    return pre + ('' if pre.endswith('\n') else '\n') + add + head[m.end():] + rest

def main():
    only = set(sys.argv[1:])
    (R / 'og').mkdir(exist_ok=True)
    logo = (R / 'favicon.svg').read_text().replace("id='g'", "id='oglogo'").replace('url(#g)', 'url(#oglogo)')
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get('CHROME') or None)
        pg = b.new_page(viewport={'width': 1200, 'height': 630})
        pg.route(re.compile(r'^https?:'), lambda r: r.abort())
        pg.goto((R / 'index.html').as_uri(), wait_until='domcontentloaded')
        pg.add_style_tag(content=CSS.replace('FONTDIR', (R / 'fonts').as_uri()))
        jobs = {}
        for a in pg.evaluate('APPS.map(x=>({u:x.url||"",t:x.title,a:x.art,b:x.bg}))'):
            if a['u'].startswith((ME + 'apps/', ME + 'test/')):
                jobs[a['u'][len(ME):].strip('/')] = (a['t'], a['a'], a['b'])
        jobs.update(EXTRA)
        jobs[''] = ('ІТ-Майстерня', None, None)
        jobs['all-resources'] = ('Усі ресурси ІТ-Майстерні', None, None)
        for d, (title, art, bg) in jobs.items():
            key = d.split('/')[-1] or 'maysternia'
            if only and key not in only: continue
            f = R / d / 'index.html'
            html = f.read_bytes().decode('utf-8')
            icon = re.search(r'rel="icon"[^>]*href="(data:[^"]+)"', html)[1] if art == 'icon' else None
            size = pg.evaluate(JS, dict(title=title, art=art, bg=bg or '', icon=icon, logo=logo, collage=None if art else COLLAGE))
            pg.screenshot(path=R / 'og' / f'{key}.jpg', type='jpeg', quality=88)
            f.write_bytes(tags(html, f'{ME}og/{key}.jpg', title).encode('utf-8'))
            print(key, size)
        for name, (title, art, bg, desc) in SITES.items():
            d = R.parent / name
            if name not in only or not d.exists(): continue
            size = pg.evaluate(JS, dict(title=title, art=art, bg=bg, icon=None, logo=logo, collage=None))
            pg.screenshot(path=d / 'og.jpg', type='jpeg', quality=88)
            site = ME.replace('it-maysternia', name)
            pages = [d / 'index.html', *sorted(d.glob('uroky/*.html')), *sorted(d.glob('prezentatsii/*.html'))]
            for f in pages:
                f.write_bytes(tags(f.read_bytes().decode('utf-8'), site + 'og.jpg', title, site, desc).encode('utf-8'))
            print(name, size, 'сторінок:', len(pages))
        d = R.parent / 'whyuxavier.github.io'
        if d.name in only and d.exists():
            lg = (d / 'favicon.svg').read_text()
            pg.evaluate(JS, dict(title='whyuxavier', art=None, bg='', icon=None, logo=lg, collage=PORTFOLIO,
                                 colors=['#efeafd', '#c9ecdf'], sub='Educational projects, games and tools'))
            pg.screenshot(path=d / 'og.jpg', type='jpeg', quality=88)
            print(d.name)
        b.close()

main()
