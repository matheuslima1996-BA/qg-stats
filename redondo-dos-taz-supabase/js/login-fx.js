/* Tela de login: logo que acompanha o mouse + aquecimento de mira de 20 s */
window.redondoGateFx = function(el){
  const field = el.querySelector('#lgField'), logo = el.querySelector('.lg-logo');
  const txt = el.querySelector('#hudTxt'), go = el.querySelector('#hudGo'), bar = el.querySelector('#hudBar');
  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = { get(){ try{ return JSON.parse(localStorage.getItem('taz.aim') || '{}'); }catch(e){ return {}; } },
                  set(v){ try{ localStorage.setItem('taz.aim', JSON.stringify(v)); }catch(e){} } };
  const rec = store.get();
  const idle = () => rec.best ? 'Seu recorde: ' + rec.best + ' acertos · ' + rec.rt + ' ms de reação' : 'Acerte o máximo de alvos em 20 segundos';
  txt.textContent = idle();

  if(!rm && logo) el.addEventListener('pointermove', e => {
    const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
    logo.style.transform = 'perspective(900px) rotateY(' + (x * 16).toFixed(2) + 'deg) rotateX(' + (-y * 16).toFixed(2) + 'deg)';
    el.style.setProperty('--mx', (e.clientX / innerWidth * 100).toFixed(1) + '%');
    el.style.setProperty('--my', (e.clientY / innerHeight * 100).toFixed(1) + '%');
  });

  const ROUND = 20000;
  let run = false, hits = 0, shots = 0, rts = [], end = 0, spawnT = 0, tickT = 0;
  const blocked = () => [...el.querySelectorAll('.lg-card,.lg-hud,.lg-brand h1,.lg-brand .lg-logo')].map(n => n.getBoundingClientRect());
  function mark(x, y, cls, label){
    const m = document.createElement('div'); m.className = 'lg-mark ' + cls; m.style.left = x + 'px'; m.style.top = y + 'px';
    if(label) m.textContent = label; field.appendChild(m); setTimeout(() => m.remove(), 650);
  }
  function spawn(){
    if(!run || !el.isConnected) return;
    const size = innerWidth < 600 ? 44 : 52, rs = blocked();
    let x, y, ok = false;
    for(let i = 0; i < 25 && !ok; i++){
      x = 12 + Math.random() * (innerWidth - size - 24); y = 12 + Math.random() * (innerHeight - size - 24);
      ok = !rs.some(r => x + size > r.left - 8 && x < r.right + 8 && y + size > r.top - 8 && y < r.bottom + 8);
    }
    const t = document.createElement('button'); t.type = 'button'; t.className = 'lg-tg'; t.setAttribute('aria-label', 'Alvo');
    t.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + size + 'px;height:' + size + 'px';
    const born = performance.now(); field.appendChild(t);
    t.addEventListener('pointerdown', e => {
      e.stopPropagation(); e.preventDefault(); if(!run) return;
      hits++; shots++; rts.push(performance.now() - born);
      const r = t.getBoundingClientRect(), cx = e.clientX - r.left - r.width / 2, cy = e.clientY - r.top - r.height / 2;
      const hs = Math.hypot(cx, cy) < r.width * .2;
      mark(e.clientX, e.clientY, 'hit', hs ? 'HS' : '+1'); t.remove();
    });
    setTimeout(() => { if(t.isConnected){ t.classList.add('gone'); setTimeout(() => t.remove(), 180); } }, 1400);
    spawnT = setTimeout(spawn, Math.max(380, 650 - hits * 8));
  }
  function tick(){
    if(!el.isConnected){ run = false; return; }
    const left = Math.max(0, end - performance.now());
    bar.style.width = (left / ROUND * 100) + '%';
    const avg = rts.length ? Math.round(rts.reduce((a, b) => a + b, 0) / rts.length) : 0;
    txt.textContent = hits + ' acertos · ' + (shots ? Math.round(hits / shots * 100) : 100) + '% precisão' + (avg ? ' · ' + avg + ' ms' : '') + ' · ' + Math.ceil(left / 1000) + 's';
    if(left <= 0) return stop(avg);
    tickT = setTimeout(tick, 100);
  }
  function stop(avg){
    run = false; clearTimeout(spawnT); el.classList.remove('aiming');
    field.querySelectorAll('.lg-tg').forEach(t => t.remove()); bar.style.width = '0';
    const acc = shots ? Math.round(hits / shots * 100) : 0; let novo = '';
    if(hits > (rec.best || 0)){ rec.best = hits; rec.rt = avg; store.set(rec); novo = ' · novo recorde!'; }
    txt.textContent = hits + ' acertos · ' + acc + '% precisão · ' + (avg || '–') + ' ms de reação' + novo;
    go.textContent = 'De novo'; go.disabled = false;
  }
  go.addEventListener('click', () => {
    if(run) return; run = true; hits = 0; shots = 0; rts = []; end = performance.now() + ROUND;
    el.classList.add('aiming'); go.disabled = true; go.textContent = 'Valendo!';
    spawn(); tick();
  });
  field.addEventListener('pointerdown', e => { if(!run) return; shots++; mark(e.clientX, e.clientY, 'miss'); });
};
