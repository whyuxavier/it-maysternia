// Вільний друк: пиши що хочеш, а клавіатура показує натиснуті клавіші.
import { store } from '../core/store.js';
import { icon } from '../core/ui.js';
import { createKeyboard } from '../core/keyboard.js';
import { activity } from '../core/stats.js';
import { setLast } from '../core/nav.js';

const IDEAS = {
  uk: ['Напиши своє ім’я та прізвище.', 'Напиши, що ти любиш робити на перерві.', 'Придумай назву для своєї машинки.', 'Напиши три слова про зиму.', 'Склади речення про свого друга.'],
  en: ['Write your name.', 'Write three colours.', 'Write the name of your pet.', 'Write: I like computers.'],
};

export function render(el) {
  setLast('Вільний друк');
  const l = store.data.settings.typingLang;
  const idea = IDEAS[l][Math.floor(Math.random() * IDEAS[l].length)];
  el.innerHTML = `<div class="page free-page">
    <div class="page-head"><div><h1>Вільний друк</h1><p>${idea}</p></div>
      <div class="race-stats"><span><b data-n>0</b> знаків</span><span><b data-w>0</b> слів</span><span><b data-cpm>0</b> зн/хв</span></div></div>
    <textarea class="free-area" spellcheck="false" aria-label="Поле для вільного друку" placeholder="Друкуй тут…"></textarea>
    <div class="btn-row" style="margin:.8rem 0 1rem">
      <button class="btn" type="button" data-clear>${icon('trash')} Очистити</button>
      <button class="btn" type="button" data-idea>${icon('sparkle')} Інша ідея</button>
    </div>
    <div data-kb></div>
  </div>`;
  const ta = el.querySelector('.free-area');
  const kb = createKeyboard(el.querySelector('[data-kb]'), { lang: l, fingers: store.data.settings.showFingers });
  let started = 0, typed = 0;
  const upd = () => {
    const v = ta.value;
    el.querySelector('[data-n]').textContent = v.length;
    el.querySelector('[data-w]').textContent = (v.trim().match(/\S+/g) || []).length;
    const min = started ? Math.max(1000, Date.now() - started) / 60000 : 0;
    el.querySelector('[data-cpm]').textContent = min ? Math.round(typed / min) : 0;
  };
  ta.addEventListener('keydown', e => {
    kb.flash(e.code, 'pressed', 200);
    if (e.key.length === 1) { if (!started) started = Date.now(); typed++; activity(); }
  });
  ta.addEventListener('input', upd);
  el.querySelector('[data-clear]').addEventListener('click', () => { ta.value = ''; started = 0; typed = 0; upd(); ta.focus(); });
  el.querySelector('[data-idea]').addEventListener('click', () => { el.querySelector('.page-head p').textContent = IDEAS[l][Math.floor(Math.random() * IDEAS[l].length)]; ta.focus(); });
  setTimeout(() => ta.focus(), 50);
}
