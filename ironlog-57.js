(function(){
'use strict';
let activeProfileTab57 = 'athlete';
const primaryFields57 = ['height','weight','bodyFat','waist'];
function compactAthleteParameters57(root){
  const pane = root.querySelector('#profile56Athlete');
  if (!pane || pane.dataset.compact57 === '1') return;
  const card = Array.from(pane.querySelectorAll(':scope > .card')).find(node => /Текущие параметры/i.test(node.textContent || ''));
  const grid = card?.querySelector(':scope > .grid');
  if (!card || !grid) return;
  const children = Array.from(grid.children), byKey = new Map();
  children.forEach(node => { const field = node.querySelector('input[id^="p"]'); if (field) byKey.set(field.id.slice(1), node); });
  const basic = document.createElement('div'); basic.className = 'grid profile57-basic-grid';
  primaryFields57.forEach(key => { const node = byKey.get(key); if (node) basic.appendChild(node); });
  const details = document.createElement('details'); details.className = 'profile57-details';
  const summary = document.createElement('summary'); summary.textContent = 'Подробнее — остальные параметры и замеры'; details.appendChild(summary);
  const extra = document.createElement('div'); extra.className = 'grid profile57-extra-grid';
  children.forEach(node => { if (node.parentNode === grid) extra.appendChild(node); });
  details.appendChild(extra);
  const sourceLabel = Array.from(card.querySelectorAll('label')).find(node => /Источник процента жира/i.test(node.textContent || ''));
  const sourceSelect = card.querySelector('#pbodyFatSource');
  if (sourceLabel) details.appendChild(sourceLabel);
  if (sourceSelect) details.appendChild(sourceSelect);
  grid.replaceWith(basic);
  card.insertBefore(details, card.querySelector('#saveProfile'));
  pane.dataset.compact57 = '1';
}
function organizeProfile57(){
  const root = document.getElementById('profile56Root');
  if (!root) return;
  const athlete = root.querySelector('#profile56Athlete'), settings = root.querySelector('#profile56Settings');
  if (!athlete || !settings) return;
  const themeHeading = Array.from(athlete.querySelectorAll(':scope > .section')).find(node => /оформление приложения/i.test(node.textContent || ''));
  if (themeHeading) {
    const themeCard = themeHeading.nextElementSibling;
    settings.insertBefore(themeHeading, settings.firstChild);
    if (themeCard?.classList.contains('card')) settings.insertBefore(themeCard, themeHeading.nextSibling);
  }
  compactAthleteParameters57(root);
  const activate = key => {
    activeProfileTab57 = key === 'settings' ? 'settings' : 'athlete';
    athlete.hidden = activeProfileTab57 !== 'athlete';
    settings.hidden = activeProfileTab57 !== 'settings';
    root.querySelectorAll('[data-profile56-tab]').forEach(button => button.classList.toggle('secondary', button.dataset.profile56Tab !== activeProfileTab57));
  };
  root.querySelectorAll('[data-profile56-tab]').forEach(button => {
    if (button.dataset.profile57Bound === '1') return;
    button.dataset.profile57Bound = '1';
    button.addEventListener('click', () => activate(button.dataset.profile56Tab));
  });
  activate(activeProfileTab57);
}
const bindBase57 = bind;
bind = function(){ bindBase57(); organizeProfile57(); };
window.IRONLOG_57 = {version:window.IRONLOG_VERSION||'5.7.0',organizeProfile:organizeProfile57};
})();
