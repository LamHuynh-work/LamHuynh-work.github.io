{
const $ = s => document.querySelector(s), clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const mix = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);

/* ---- the story is read from index.html: one <section> per number ---- */
const PAPER = '#f3f3f1', BLACK = '#141413', ROOM = { paper: PAPER, black: BLACK, stone: '#cbcac5', graphite: '#393937' };
const secs = [...document.querySelectorAll('section')];
const S = secs.map(q => ({ n: q.dataset.n, room: ROOM[q.dataset.room], hold: +q.dataset.hold, name: q.dataset.menu, live: q.dataset.live, play: q.dataset.play, wide: q.dataset.wide || q.dataset.n, side: q.querySelector('.side'), slim: q.classList.contains('wide'), big: 'big' in q.dataset, band: q.classList.contains('band'), dive: 'dive' in q.dataset }));
const owner = i => { while (!S[i].name) i--; return i; };   // a screen without a menu name belongs to the one before it
const DIVE = .7;                                    // the opening number (data-dive) is a zoom; every other screen simply scrolls to the next
const light = i => S[i].room === PAPER || S[i].room === ROOM.stone, ink = i => S[i].dive ? S[i + 1].room : light(i) ? BLACK : PAPER;

/* ---- comps, then past deals, while the number counts from one multiple to the other ---- */
const $m = $('[data-play=mult]');
let multiplePanel = 0;
let multipleAnimations = [];
function mult(u) {
  const next = Number(u > .5), v = next ? '13.7x' : '7.7x';
  $m.classList.toggle('at1', Boolean(next));
  const n = $m.querySelector('.num');
  if (n.textContent !== v) n.textContent = v;
  if (next !== multiplePanel) {
    const direction = next > multiplePanel ? 1 : -1;
    multiplePanel = next;
    multipleAnimations.forEach(animation => animation.cancel());
    multipleAnimations = [];
    // The headline number always snaps to the displayed dataset. Only the incoming
    // content and chart bars move: no unsupported, interpolated financial values.
    if (!$m.closest('.still') && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const copy = $m.querySelectorAll('.sw > div')[next], panel = $m.querySelectorAll('.side > .dive')[next];
      const distance = Math.min(44, innerWidth * .045) * direction;
      [copy, panel].forEach((element, i) => {
        if(element?.animate)multipleAnimations.push(element.animate([{opacity:.16,transform:`translateX(${distance}px)`},{opacity:1,transform:'none'}],{duration:440,delay:i*55,easing:'cubic-bezier(.22,.7,.2,1)',fill:'backwards'}));
      });
      const items=panel?.querySelectorAll(next?'tbody tr':'.peers i');
      items?.forEach((element,i)=>{
        if(element.animate)multipleAnimations.push(element.animate(next?[{opacity:.25,transform:'translateY(10px)'},{opacity:1,transform:'none'}]:[{transform:'scaleX(.04)',transformOrigin:'left center'},{transform:'scaleX(1)',transformOrigin:'left center'}],{duration:360,delay:100+i*42,easing:'cubic-bezier(.22,.7,.2,1)',fill:'backwards'}));
      });
    }
  }
  return v;
}

/* ---- three deals, one after the other, while the number counts from deal to deal ---- */
let deal = 0;
/* a new deal: logos slide in from the side you are heading to, then the facts fade in */
function swap(q, d, way) {
  const go = (e, x, y, wait) => e && e.animate([{ opacity: 0, transform: `translate(${x}px,${y}px)` }, { opacity: 1, transform: 'none' }], { duration: 420, delay: wait, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
  const far = Math.min(90, innerWidth * .07) * way; [...d.querySelector('.hero').children].forEach((e, i) => go(e, far, 0, i * 50));
  [...d.querySelectorAll('dl > div')].forEach((e, i) => go(e, 0, 10, 120 + i * 40)); go($who, far * .3, 0, 0);
}
const DIVES = [[100, 'Publicis acquired AdgeAI, a bootstrapped startup.'], [75, 'Asana acquired StackAI to run AI agents across company systems.'], [40, 'Gather AI closed a Series B to scale its warehouse AI.']], $who = $('#who');
function dives(u) {
  const k = Math.min(2, Math.floor(u * 3)), oldFocus = $who.closest('section').querySelectorAll('.dive')[deal]?.contains(document.activeElement), v = ['~$100M','~$75M','$40M'][k];
  const q = $who.closest('section'); q.classList.toggle('at1', k === 1); q.classList.toggle('at2', k === 2); if (refocus === String(k)) { const b = q.querySelectorAll('.dive')[k].querySelector(`[data-deal="${k}"]`); refocus = null; requestAnimationFrame(() => b.focus({ preventScroll: true })); } if ($who.textContent !== DIVES[k][1]) $who.textContent = DIVES[k][1];
  if (k !== deal) { if(oldFocus&&!refocus) q.querySelectorAll('.dive')[k]?.querySelector('[data-deal]')?.focus({preventScroll:true}); const way = k > deal ? 1 : -1; deal = k; if (!document.body.classList.contains('still')) swap(q, q.querySelectorAll('.dive')[k], way); }
  const n=q.querySelector('.num');if(n.textContent!==v)n.textContent=v;return v;
}
let refocus = null;                                 // after a click on a deal name, focus follows to the same name in the deal now shown
const PLAY = { dives, mult };

const flat = matchMedia('(max-height: 479px) and (max-width: 1000px) and (orientation: landscape)');   // a phone held sideways gets the plain stacked page
const motion = matchMedia('(prefers-reduced-motion: reduce)'), mode = $('#view-mode');
const nav = $('#way'), controls = $('#mode-controls');
if (nav && controls) { const dock=document.createElement('div');dock.id='bottom-dock';nav.before(dock);dock.append(nav,controls); }
const qs = new URLSearchParams(location.search), quick = qs.get('view') === 'quick' || motion.matches || flat.matches || typeof Path2D === 'undefined' || !$('canvas.z')?.getContext('2d');
function changeMode(wantQuick) {
  const current = here(), next = new URL(location.href);
  next.hash = secs[current].id || 'top';
  if (wantQuick) next.searchParams.set('view','quick'); else next.searchParams.delete('view');
  if (next.search === location.search && next.hash === location.hash) location.reload(); else location.href = next.href;
}
if (mode) {
  mode.hidden = false; mode.dataset.ready = '';
  mode.textContent = quick ? 'Animated view' : 'Quick view';
  mode.setAttribute('aria-pressed', String(quick));
  if (motion.matches || flat.matches || typeof Path2D === 'undefined' || !$('canvas.z')?.getContext('2d')) { mode.textContent = 'Quick view active'; mode.disabled = true; }
  mode.addEventListener('click', () => changeMode(!quick));
}
motion.addEventListener('change', () => { const now=owner(here()); history.replaceState(null,'','#'+secs[now].id); location.reload(); });
const here = () => { const y = innerHeight * .5, i = window.__one ? __one.at() : secs.findIndex(q => q.getBoundingClientRect().bottom > y); return Math.max(0, i); };
flat.addEventListener('change', () => { try { sessionStorage.at = seen; } catch {} location.reload(); });
let back = 0, seen = 0; try { back = +sessionStorage.at || 0; sessionStorage.removeItem('at'); } catch {}   // turning the phone keeps your place
addEventListener('scroll', () => { clearTimeout(here.t); here.t = setTimeout(() => { if (innerWidth === here.w) seen = here(); }, 120); }, { passive: true });
here.w = innerWidth; addEventListener('resize', () => { clearTimeout(here.t); if (innerWidth > innerHeight === here.w > here.h) here.w = innerWidth; }); here.h = innerHeight;
if (!quick) {
  document.body.classList.remove('still');
  const cv = $('canvas.z'), c = cv.getContext('2d'), bar = $('#bar'), way = $('#way');
  for (const k in GLYPHS) GLYPHS[k].p = new Path2D(GLYPHS[k].d);
  const DW = Math.max(...'0123456789'.split('').map(k => GLYPHS[k].w)) - 10;
  const go = [...way.querySelectorAll('a[href^="#"]')];
  go.forEach(b => { b.dataset.go = secs.findIndex(q => q.id && '#' + q.id === b.getAttribute('href')); });
  if (!$('#hint')) { const hint = document.createElement('span'); hint.id='hint'; hint.textContent='Scroll'; hint.setAttribute('aria-hidden','true'); way.append(hint); }
  let W, H, V, start = [], total;                      // H: screen with the phone's address bar showing, V: with it hidden. Layout uses H, backgrounds and slides use V
  const BLEED = 240;                                 // the canvas also runs this far past the bottom (same number in style.css)

  /* where each number sits on screen, and the thickest spot in it */
  function lay(s, str = s.n) {
    const set = t => { const g = [...t].map(k => GLYPHS[k]); return [g, g.reduce((x, q) => x + q.w - 34, 34)]; }, [g] = set(str), [, sum] = set(s.wide);
    const small = W <= 820, pad = clamp(W * .06, 20, 104), col = small ? W - pad * 2 : (W - pad * 2 - clamp(W * .05, 28, 88)) * (s.slim ? .36 : .5349), dollar = s.n.includes('$');
    const capH = !str ? 0 : Math.min(s.band && !small ? H * .15 : 1e9, Math.min(H * (small ? .25 : s.big ? .5 : .42), col / Math.max(sum, s.big && !small ? 760 : 1180) * CAP) * s.fit * (s.band && !small ? .62 : 1)), k = capH / CAP;
    const top = s.head + (small ? 18 : clamp(H * .035, 14, 34)) + (dollar ? capH * .12 : 0);
    let x = pad - 30 * k; const pos = g.map(q => { const at = x; x += (q.w - 34) * k; return at; });
    return { g, pos, k, base: top + capH, top, right: x + 30 * k, under: !str ? top : s.band && !small ? top - H * .008 : top + capH + (small ? 20 : clamp(H * .04, 20, 42)) + (dollar ? capH * .1 : 0) };
  }
  function measure() {
    W = innerWidth; H = $('#stage').clientHeight; const d = Math.min(2, devicePixelRatio || 1); V = Math.max(H, cv.clientHeight - BLEED); cv.width = W * d; cv.height = (V + BLEED) * d; cv.d = d;
    let y = 0; S.forEach((s, i) => {
      const q = secs[i], und = q.querySelector('.under'), side = s.side, head = q.querySelector('.who, header'); s.fit = 1; s.over = 0; const uh = () => s.play !== 'dives' ? und.offsetHeight : (t => { const m = Math.max(...DIVES.map(d => { $who.textContent = d[1]; return und.offsetHeight; })); $who.textContent = t; return m; })($who.textContent);  /* the longest of the three headlines counts */  s.head = head.offsetTop + head.offsetHeight; q.classList.remove('tight');
      const parts = s.play ? ['', 'at1', 'at2'].slice(0, side.children.length) : [''], tall = () => Math.max(...parts.map(k => { q.classList.remove('at1', 'at2'); if (k) q.classList.add(k); const d = side.scrollHeight - side.clientHeight; q.classList.remove('at1', 'at2'); return d; }));   // the tallest state counts
      for (let n = 0; n < 30; n++) {                 // short screens: shrink the number until everything fits, then drop the small print
        s.L = lay(s); q.style.setProperty('--under', s.L.under + 'px'); q.style.setProperty('--top', s.L.top + 'px'); q.style.setProperty('--bt', Math.max(s.L.base + H * .055, s.L.under + uh() + H * .02) + 'px'); q.style.setProperty('--bx', lay(s, s.wide).right + W * .02 + 'px');
        q.style.setProperty('--side', s.L.under + uh() + 22 + 'px');
        const small = W <= 820, low = s.L.under + uh() > H - 56; s.over = 0;
        const more = tall(); if (!low && more <= 4) break;
        if (small && s.fit < (s.live && i < S.length - 1 ? .5 : i ? .74 : .62)) { s.over = Math.max(0, Math.ceil(more + 14)); break; }   // still too long: the screen glides up while you scroll
        if (!small && !low && n > 13) { s.over = Math.max(0, Math.ceil(more + 14)); break; }
        if (small || low) s.fit -= .035; if (s.fit < .6 || n > 12) q.classList.add('tight');
      }
      const kids = [...side.children], used = kids.length ? kids.at(-1).offsetTop + kids.at(-1).offsetHeight : 0, list = side.querySelector(':scope > ul'), base = W <= 820 ? 12 : 18;
      side.style.removeProperty('--g'); if (list && !q.classList.contains('tight')) side.style.setProperty('--g', Math.min(W <= 820 ? 24 : 34, base + Math.max(0, side.clientHeight - used) / (list.children.length + 1)) + 'px');   // spare room goes between the points
      side.style.setProperty('--m', clamp(side.clientWidth / 560, .8, 1.5) + 'px');
      start[i] = y; s.stay = s.hold + s.over / H; s.go = s.dive ? DIVE : 1; y += (s.stay + (i < S.length - 1 ? s.go : 0)) * H;
      if (s.dive) {                        // dive target: thickest digit, and the zoom that makes its ink fill the screen
        let best = 0; s.L.g.forEach((q, j) => { if (q.f[2] > s.L.g[best].f[2]) best = j; });
        const q = s.L.g[best], fx = s.L.pos[best] + q.f[0] * s.L.k, fy = s.L.base - s.over - q.f[1] * s.L.k, r = q.f[2] * s.L.k;
        s.R = Math.hypot(W / 2, V - H / 2) / r * 1.6; s.px = (s.R * fx - W / 2) / (s.R - 1); s.py = (s.R * fy - H / 2) / (s.R - 1);
      }
    });
    total = y; $('#room').style.height = total + V + 'px';
  }
  const number = (i, a, tx, ty, L) => { c.fillStyle = ink(i); L.g.forEach((q, j) => { c.setTransform(cv.d * a * L.k, 0, 0, -cv.d * a * L.k, cv.d * (a * L.pos[j] + tx), cv.d * (a * L.base + ty)); c.fill(q.p); }); };

  let cur = scrollY, shown = -1;
  function paint() {
    let i = S.length - 1; while (i && cur < start[i]) i--;
    const s = S[i], inside = (cur - start[i]) / H, u = clamp(inside / s.hold), t = i < S.length - 1 ? clamp((inside - s.stay) / s.go) : 0, e = mix(t, ease(t), .75), pan = s.over ? clamp((inside * H - .14 * H) / s.over) * s.over : 0, lag = s.over - pan;
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = s.room; c.fillRect(0, 0, cv.width, cv.height);
    let L = s.L;
    if (s.live) L = lay(s, PLAY[s.play](u));
    const push = t && !s.dive, z = s.dive ? s.R ** e : 1, tx = s.dive ? s.px * (1 - z) : 0, ty = s.dive ? s.py * (1 - z) : push ? -t * V : 0, up = (1 - t) * V, n = S[i + 1];
    if (push) { c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = n.room; c.fillRect(0, up * cv.d, cv.width, cv.height); }
    number(i, z, tx, ty - s.over * z + lag, L);
    let a2 = 0;
    if (s.dive) {                                      // the next number is already inside, very small
      const f = 1 / s.R, ox = s.px * (1 - f), oy = s.py * (1 - f); a2 = z * f;
      number(i + 1, a2, z * ox + tx, z * oy + ty + lag, n.live ? lay(n, n.live) : n.L);
    } else if (push) number(i + 1, 1, 0, up, n.live ? lay(n, n.live) : n.L);
    secs.forEach((q, j) => {
      const here = j === i, next = j === i + 1, o = here ? (s.dive && t ? clamp(1 - t * 5) : 1) : next ? (push ? 1 : clamp((t - .84) / .16)) : 0;
      q.style.opacity = o; q.style.pointerEvents = o > .6 ? 'auto' : 'none';
      q.style.transform = here ? (push ? `translateY(${-pan - t * V}px)` : t || pan ? `translateY(${-pan}px) scale(${Math.min(1.5, z)})` : 'none') : next && o ? (push ? `translateY(${up}px)` : `scale(${a2})`) : 'none';
      if (here || o) { q.style.setProperty('--grow', here ? (i > 1 ? 1 : ease(clamp(u * 2.2 + .25))) : push ? ease(clamp((t - .35) / .6)) : ease(.25)); if (S[j].live && next) PLAY[S[j].play](0); }
    });
    const near = t > .5 ? i + 1 : i;
    secs.forEach((q,j) => {
      const interactive = j === near && Number(q.style.opacity) > .6;
      if (!interactive && q.contains(document.activeElement)) {
        (go.find(b => +b.dataset.go === owner(near)) || mode)?.focus({preventScroll:true});
      }
      if(q.inert===interactive)q.inert=!interactive;
      if(interactive&&q.hasAttribute('aria-hidden'))q.removeAttribute('aria-hidden');else if(!interactive&&!q.hasAttribute('aria-hidden'))q.setAttribute('aria-hidden','true');
      q.style.pointerEvents = interactive ? 'auto' : 'none';
    });
    if (near !== shown) { shown = near; document.body.style.background = S[near].room; go.forEach(b => +b.dataset.go === owner(near) ? b.setAttribute('aria-current', 'location') : b.removeAttribute('aria-current')); { const b = go.find(b => +b.dataset.go === owner(near)); if (b) way.scrollTo({ left: b.offsetLeft - way.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth' }); } $('#hint').style.opacity = near ? 0 : 1; }
    // the two menus wear the colour of whichever screen is under them
    const T = push && up < H * .05 ? i + 1 : push ? i : near, B = push && up < innerHeight - 30 ? i + 1 : push ? i : near, solid = push || (s.over && !t), calm = !s.dive || !(t > .06 && t < .93);
    bar.className = light(T) ? 'light' : 'dark'; way.className = 'light'; bar.style.background = T && solid ? S[T].room : 'transparent'; way.style.background = 'transparent';
    bar.style.opacity = T ? 1 : 0; bar.style.visibility = T ? 'visible' : 'hidden'; bar.inert = !T; way.style.opacity = 1; bar.style.pointerEvents = T ? 'auto' : 'none';
  }
  /* the page eases toward the scroll position, so a mouse wheel moves it smoothly */
  let run = false, last = 0;
  const tick = now => { const dt = Math.min(.05, (now - last) / 1000); last = now; const d = scrollY - cur; cur += d * (1 - Math.exp(-dt * 9)); if (Math.abs(d) < .4) cur = scrollY; paint(); if (cur !== scrollY) requestAnimationFrame(tick); else run = false; };
  const wake = () => { if (!run) { run = true; last = performance.now(); requestAnimationFrame(tick); } };
  addEventListener('scroll', wake, { passive: true });
  const toScene = (i, update = true) => {
    if (i < 0 || i >= S.length) return;
    if (update && secs[i].id && location.hash !== '#'+secs[i].id) history.pushState(null,'','#'+secs[i].id);
    scrollTo({ top: Math.min(start[i] + S[i].hold * H * (i === S.length - 1 ? .9 : S[i].live ? .05 : .12), total), behavior: 'smooth' });
  };
  addEventListener('hashchange',()=>{const i=secs.findIndex(q=>'#'+q.id===location.hash);if(i>=0)toScene(i,false);});
  addEventListener('popstate',()=>{const i=secs.findIndex(q=>'#'+q.id===location.hash);if(i>=0)toScene(i,false);});
  document.addEventListener('click', e => { const d = e.target.closest('[data-deal]'); if (d) { const i = S.findIndex(s => s.play === 'dives'); scrollTo({ top: start[i] + S[i].hold * H * (+d.dataset.deal + .35) / 3, behavior: 'smooth' }); refocus = document.activeElement === d ? d.dataset.deal : null; return; } const b=e.target.closest('[data-go],a[href^="#"]'); if(b&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){const h=b.getAttribute('href'),i=h?.startsWith('#')?secs.findIndex(q=>'#'+q.id===h):Number(b.dataset.go);if(i>=0){e.preventDefault();toScene(i);} } });
  // Inactive scenes are inert rather than focus-triggered navigation.
  addEventListener('keydown', e => { const k = { ArrowDown: .12, ArrowUp: -.12 }[e.key]; if (k && !e.target.closest('button,a')) { e.preventDefault(); scrollBy({ top: k * H }); } });
  const refit = () => { const y = scrollY, a = [...start, total]; let i = S.length - 1; while (i > 0 && y < a[i]) i--; const f = total ? (y - a[i]) / (a[i + 1] - a[i] || 1) : 0; measure(); const n = [...start, total]; if (y) scrollTo(0, n[i] + f * (n[i + 1] - n[i])); cur = scrollY; paint(); };   // same screen, same spot, after any resize
  let lw = 0, lh = 0; addEventListener('resize', () => { const h = $('#stage').clientHeight; if (innerWidth !== lw || Math.abs(h - lh) > (innerWidth <= 820 ? 120 : 2)) { lw = innerWidth; lh = h; refit(); } });
  lw = innerWidth; lh = $('#stage').clientHeight; refit(); document.fonts?.ready.then(refit); addEventListener('load', refit);
  const jump = secs.findIndex(q => q.id && '#' + q.id === location.hash); const to = back || jump; if (to > 0) { history.scrollRestoration = 'manual'; seen = to; const land = () => { scrollTo(0, start[to] + S[to].hold * H * .05); cur = scrollY; paint(); }; land(); addEventListener('load', land, { once: true }); }   // links such as /#wbd
  window.__one = { at: () => { let i = S.length - 1; while (i && scrollY < start[i] - H * .4) i--; return i; }, start: () => start, S, H: () => H, total: () => total };
} else {
  const navLinks = [...$('#way').querySelectorAll('a[href^="#"]')];
  let marked=''; const mark=()=>{const at=Math.max(0,secs.findIndex(q=>q.getBoundingClientRect().bottom>innerHeight*.45)),id=secs[owner(at)].id;if(id===marked)return;marked=id;navLinks.forEach(a=>a.getAttribute('href')==='#'+id?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));const active=navLinks.find(a=>a.getAttribute('href')==='#'+id),nav=$('#way');if(active&&nav.scrollWidth>nav.clientWidth)nav.scrollTo({left:active.offsetLeft-nav.clientWidth/2+active.offsetWidth/2,behavior:'auto'});};
  addEventListener('scroll',mark,{passive:true});mark();
  if(back&&!location.hash){seen=back;history.scrollRestoration='manual';const land=()=>secs[back]?.scrollIntoView();land();addEventListener('load',land,{once:true});}
}
}
