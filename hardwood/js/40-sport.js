/* ---------- Switch sport ----------
   The name at the top of the sidebar opens a menu with both apps. The same file is in js/ and hardwood/js/.
   Each app keeps its own teams and stats, and both save as you go, so switching loses nothing. */
{
  const here = /\/hardwood\/(index\.html)?$/.test(location.pathname) ? 'hardwood' : 'courtside', h = document.querySelector('aside h1'), base = here === 'hardwood' ? '../' : '';
  const APPS = [['courtside','Courtside','Volleyball',base+'index.html',base+'icons/icon-192.png'],['hardwood','Hardwood','Basketball',base+'hardwood/index.html',base+'hardwood/icons/icon-192.png']];
  h.innerHTML = `<button type="button" id="sportBtn" aria-expanded="false" aria-controls="sportMenu">${APPS.find(a => a[0] === here)[1]}<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 6l5 5 5-5"/></svg></button>`;
  h.insertAdjacentHTML('afterend', `<div id="sportMenu" hidden>${APPS.map(([id,name,sport,url,icon]) => `<a href="${url}" ${id === here ? 'aria-current="page"' : ''}><img src="${icon}" alt="" width="36" height="36"><span><b>${name}</b>${sport}</span></a>`).join('')}</div>`);
  const b = document.getElementById('sportBtn'), m = document.getElementById('sportMenu'), links = [...m.querySelectorAll('a')];
  const open = v => { m.hidden = !v; b.setAttribute('aria-expanded', v); };
  b.addEventListener('click', () => open(m.hidden));
  m.addEventListener('click', e => { const a = e.target.closest('a'); if (a && a.getAttribute('aria-current')){ e.preventDefault(); open(false); b.focus(); } });
  document.addEventListener('pointerdown', e => { if (!m.hidden && !m.contains(e.target) && !h.contains(e.target)) open(false); });
  document.querySelector('aside').addEventListener('keydown', e => {
    if (m.hidden) return; const i = links.indexOf(document.activeElement);
    if (e.key === 'Escape'){ e.stopPropagation(); open(false); b.focus(); }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp'){ e.preventDefault(); links[(i + (e.key === 'ArrowDown' ? 1 : links.length - 1) + links.length) % links.length].focus(); }
  });
  addEventListener('pageshow', () => open(false));
  /* get the other app ready too, so switching works with no signal */
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) addEventListener('load', () => navigator.serviceWorker.register(here === 'hardwood' ? '../sw.js' : 'hardwood/sw.js').catch(() => {}));
}
