/* ІТ-Майстерня · кімнати тестів (сторона учня).
   Підключається в кінці тесту: <script src="../../apps/rooms/room.js"></script>
   Працює лише коли в посиланні є ?room=КОД. Без коду нічого не робить.
   Тест може дати:
     window.ITMRoomState = () => ({done, total, right, log:[{n, ok, a}]})  — поточний прогрес
     ITMRoom.done(grade, 'текст')  — кінець тесту (або через itmResult, його перехоплюємо). */
(function(){
  var SB='https://tgeafyyjiguzvyfcaqdl.supabase.co',KEY='sb_publishable_42ttXYzTtHoj624QWL8iKQ_KrQ9XaM9';
  var qs=new URLSearchParams(location.search),SK='itm-room:'+location.pathname;
  var code=(qs.get('room')||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
  try{if(code)sessionStorage.setItem(SK,code);else code=sessionStorage.getItem(SK)||''}catch(e){}
  window.ITMRoom={active:false,done:function(){}};
  if(!/^[A-Z0-9]{6}$/.test(code))return;

  var TK='itm-room-token:'+code,token=null,me=null,exits=0,finished=false,last='';
  try{var saved=JSON.parse(sessionStorage.getItem(TK)||'null');if(saved){token=saved.t;me=saved.me;exits=saved.x||0;finished=!!saved.f}}catch(e){}
  function keep(){try{sessionStorage.setItem(TK,JSON.stringify({t:token,me:me,x:exits,f:finished}))}catch(e){}}
  function rpc(fn,args,ka){return fetch(SB+'/rest/v1/rpc/'+fn,{method:'POST',keepalive:!!ka,headers:{'apikey':KEY,'Authorization':'Bearer '+KEY,'Content-Type':'application/json'},body:JSON.stringify(args)})
    .then(function(r){return r.ok?r.text().then(function(t){return t?JSON.parse(t):null}):r.text().then(function(t){throw new Error(t)})})}

  /* ---- вигляд ---- */
  var css='.itmr-pill{position:fixed;left:12px;bottom:12px;z-index:2147483000;display:flex;align-items:center;gap:8px;max-width:calc(100vw - 24px);padding:8px 13px;border-radius:14px;font:700 13px/1.25 Nunito,system-ui,sans-serif;color:#3b3450;background:#fbfbfa;box-shadow:0 3px 0 rgba(60,56,72,.18),0 0 0 1px rgba(59,52,80,.12)}'
   +'.itmr-pill i{flex:none;width:9px;height:9px;border-radius:50%;background:#6cc395}.itmr-pill.off i{background:#e0897a}.itmr-pill.wait i{background:#e9c35b}'
   +'.itmr-ov{position:fixed;inset:0;z-index:2147483001;display:grid;place-items:center;padding:16px;background:rgba(30,25,45,.55)}'
   +'.itmr-box{width:min(420px,100%);background:#fbfbfa;color:#3b3450;border-radius:22px;padding:24px;box-shadow:0 6px 0 rgba(60,56,72,.25),0 0 0 1px rgba(59,52,80,.12);font:600 16px/1.45 Nunito,system-ui,sans-serif}'
   +'.itmr-box h2{margin:0 0 4px;font:800 24px/1.2 Rubik,Nunito,sans-serif}.itmr-box p{margin:0 0 16px;color:#6f6787;font-size:15px}'
   +'.itmr-box label{display:block;margin:12px 0 5px;font-weight:800;font-size:14px}'
   +'.itmr-box input{width:100%;box-sizing:border-box;padding:12px 14px;border-radius:14px;border:2px solid rgba(59,52,80,.15);background:#fff;color:#3b3450;font:700 16px Nunito,system-ui,sans-serif;outline:none}'
   +'.itmr-box input:focus{border-color:#a48fe0}'
   +'.itmr-box button{margin-top:18px;width:100%;display:flex;align-items:center;justify-content:center;gap:9px;padding:13px 20px;border:0;border-radius:16px;font:800 17px Nunito,system-ui,sans-serif;color:#3b3450;background:#eba497;box-shadow:0 4px 0 rgba(60,56,72,.18),0 0 0 1px rgba(59,52,80,.12);cursor:pointer}'
   +'.itmr-box button:disabled{opacity:.55;cursor:default}.itmr-box button:not(:disabled):active{transform:translateY(3px);box-shadow:0 1px 0 rgba(60,56,72,.18)}'
   +'.itmr-err{margin-top:12px;color:#b2483a;font-weight:800;font-size:14px;min-height:1em}'
   +'.itmr-code{display:inline-block;padding:2px 9px;border-radius:9px;background:#d5c7f1;font:800 14px ui-monospace,Consolas,monospace;letter-spacing:1px;color:#3b3450}';
  var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  var pill=document.createElement('div');pill.className='itmr-pill wait';pill.setAttribute('role','status');
  function setPill(cls,txt){pill.className='itmr-pill '+cls;pill.innerHTML='<i></i><span>'+txt+'</span>'}
  function mount(){if(!pill.isConnected)document.body.appendChild(pill)}
  setPill('wait','Кімната '+code+'…');mount();
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}

  var FAMOUS=['Ліна Костенко','Андрій Шевченко','Ада Лавлейс','Ярослава Магучіх','Ігор Сікорський','Олег Скрипка','Леся Українка','Алан Тюрінг','Катерина Білокур','Сергій Корольов','Еліна Світоліна','Тім Бернерс-Лі'];
  function ask(info){var ov=document.createElement('div');ov.className='itmr-ov';
    var ex=FAMOUS[Math.floor(Math.random()*FAMOUS.length)];
    ov.innerHTML='<form class="itmr-box" autocomplete="off"><h2>Вхід у кімнату</h2><p>'+esc(info.app_title)+(info.title?' · '+esc(info.title):'')+'<br>Код: <span class="itmr-code">'+code+'</span>. Вчитель бачитиме твій прогрес.</p>'
      +'<label for="itmrN">Ім\'я та прізвище</label><input id="itmrN" maxlength="60" placeholder="Наприклад, '+ex+'">'
      +'<label for="itmrC">Клас</label><input id="itmrC" maxlength="12" placeholder="Наприклад, 8-А">'
      +'<button type="submit" disabled>Приєднатися</button><div class="itmr-err"></div></form>';
    document.body.appendChild(ov);
    var f=ov.querySelector('form'),n=f.querySelector('#itmrN'),c=f.querySelector('#itmrC'),b=f.querySelector('button'),er=f.querySelector('.itmr-err');
    function chk(){b.disabled=n.value.trim().length<3||n.value.trim().indexOf(' ')<0||!c.value.trim()}
    n.oninput=c.oninput=chk;setTimeout(function(){n.focus()},50);
    ['keydown','keyup','keypress'].forEach(function(t){ov.addEventListener(t,function(e){e.stopPropagation()})});
    f.onsubmit=function(e){e.preventDefault();if(b.disabled)return;b.disabled=true;er.textContent='';
      var nm=n.value.trim().replace(/\s+/g,' '),cl=c.value.trim().toUpperCase();
      rpc('itm_room_join',{p_code:code,p_name:nm,p_cls:cl}).then(function(t){token=t;me={name:nm,cls:cl};keep();ov.remove();ready()})
        .catch(function(err){b.disabled=false;er.textContent=/closed|not found/.test(err.message)?'Кімнату закрито — спитай учителя.':/full/.test(err.message)?'У кімнаті вже забагато учнів.':'Немає зв\'язку з сервером. Спробуй ще раз.'})}}

  /* підставити ім'я й клас у власну форму тесту */
  function fillOne(el,v){if(!el||el.value||!v)return;el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))}
  function prefill(){if(!me)return;var parts=me.name.split(' ');
    fillOne(document.getElementById('pName'),me.name);fillOne(document.getElementById('nm'),me.name);
    fillOne(document.getElementById('fn'),parts[0]);fillOne(document.getElementById('ln'),parts.slice(1).join(' '));
    fillOne(document.getElementById('pCls'),me.cls);fillOne(document.getElementById('cl'),me.cls)}

  function snap(){try{var s=typeof window.ITMRoomState==='function'?window.ITMRoomState():null;if(!s||!s.total)return null;
      var log=(s.log||[]).slice(0,120).map(function(x){return{n:String(x.n||'').slice(0,90),ok:!!x.ok,a:x.a==null?'':String(x.a).slice(0,80)}});
      return{done:s.done|0,total:s.total|0,right:s.right|0,log:log}}catch(e){return null}}
  function push(force){if(!token||finished)return;var s=snap();if(!s)return;var k=JSON.stringify(s);if(!force&&k===last)return;last=k;
    rpc('itm_room_progress',{p_token:token,p_done:s.done,p_total:s.total,p_right:s.right,p_exits:exits,p_log:s.log}).catch(function(){last=''})}

  function finish(grade,txt){if(!token||finished)return;push(true);finished=true;keep();
    var g=Math.round(Number(grade));
    setTimeout(function(){rpc('itm_room_finish',{p_token:token,p_grade:g>=1&&g<=12?g:null,p_result:String(txt||''),p_exits:exits})
      .then(function(){setPill('','Результат надіслано вчителю')}).catch(function(){setPill('off','Не вдалося надіслати результат')})},400)}

  function ready(){window.ITMRoom.active=true;mount();
    setPill(finished?'':'',finished?'Результат уже надіслано вчителю':esc(me.name)+' · кімната '+code+' · вчитель бачить прогрес');
    prefill();var mo=new MutationObserver(prefill);mo.observe(document.body,{childList:true,subtree:true});setTimeout(function(){mo.disconnect()},20*60e3);
    setInterval(push,3000);
    document.addEventListener('visibilitychange',function(){if(document.hidden&&!finished){exits++;keep();rpc('itm_room_exit',{p_token:token,p_exits:exits},true).catch(function(){})}})}

  window.ITMRoom.done=finish;
  var orig=window.itmResult;
  window.itmResult=function(q,grade,info){try{if(orig)orig.apply(this,arguments)}catch(e){}finish(grade,(info&&info.txt)||'')};

  rpc('itm_room_info',{p_code:code}).then(function(rows){var info=rows&&rows[0];
    if(!info){setPill('off','Кімнату '+code+' не знайдено');return}
    if(token&&me){ready();return}
    if(!info.is_open){setPill('off','Кімнату '+code+' закрито');return}
    setPill('wait','Кімната '+code);ask(info)})
  .catch(function(){setPill('off','Немає зв\'язку з кімнатою')});
})();
