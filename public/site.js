const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

// Hero: each word brings up its own photo
const verbs = $$('[data-verb]');
let at = 1, timer;
const show = i => {
  at = i;
  verbs.forEach((v, n) => v.classList.toggle('on', n === i));
  $$('[data-shot]').forEach(s => s.classList.toggle('on', s.dataset.shot === verbs[i].dataset.verb));
};
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) timer = setInterval(() => show((at + 1) % 4), 3800);
verbs.forEach((v, i) => ['mouseenter', 'focus'].forEach(e => v.addEventListener(e, () => { clearInterval(timer); show(i); })));

// Slab sizer, drawn to scale (pickup is about 19.5 x 6.7 ft)
const slab = () => {
  const l = +$('#l').value, w = +$('#w').value, t = +$('[name=t]:checked').value;
  return { l, w, t, yd: l * w * t / 324 };
};
const set = (el, o) => Object.entries(o).forEach(([k, v]) => el.setAttribute(k, v));
function draw() {
  const { l, w, yd } = slab(), k = Math.min(600 / Math.max(l, 19.5), 385 / (w + 9.5));
  $('#lo').textContent = l + ' ft'; $('#wo').textContent = w + ' ft';
  $('#yd').textContent = yd.toFixed(1); $('#sf').textContent = (l * w).toLocaleString();
  set($('#slabr'), { x: 20, y: 10, width: l * k, height: w * k });
  set($('#slabt'), { x: 20 + l * k / 2, y: 16 + w * k / 2 }); $('#slabt').textContent = `${l} x ${w} ft`;
  const y = 10 + (w + 2) * k;
  set($('#truck'), { x: 20, y, width: 19.5 * k, height: 6.7 * k });
  set($('#truckt'), { x: 32, y: y + 6.7 * k / 2 + 6 }); $('#truckt').textContent = 'Full-size pickup';
}
$('#slab').addEventListener('input', draw); draw();

const pick = list => $$('[name=service]').forEach(c => { if (list.includes(c.value)) c.checked = true; });
$$('[data-pick]').forEach(a => a.addEventListener('click', () => pick(a.dataset.pick.split(','))));
$('#sendslab').addEventListener('click', () => {
  const { l, w, t, yd } = slab(), box = $('[name=details]');
  const line = `Slab about ${l} x ${w} ft, ${t} in thick (${yd.toFixed(1)} cubic yards).`;
  box.value = (line + '\n' + box.value.replace(/^Slab about .*\n?/m, '')).trim();
  pick(['Concrete']);
});

// Preview only: requests stay in this browser and show up in the sample inbox
$('#qf').addEventListener('submit', e => {
  e.preventDefault();
  const f = new FormData(e.target), done = $('#done');
  const lead = { id: Date.now(), at: new Date().toISOString(), status: 'New', services: f.getAll('service'),
    name: f.get('name'), phone: f.get('phone'), town: f.get('town'), details: f.get('details') };
  try {
    const all = JSON.parse(localStorage.getItem('sdc-leads') || '[]');
    localStorage.setItem('sdc-leads', JSON.stringify([lead, ...all]));
    done.innerHTML = 'This is a preview, so nothing was sent. <a href="admin/">See how it lands in Steve\'s inbox</a>';
    e.target.reset();
  } catch { done.textContent = 'This is a preview, so nothing was sent. On the live site this goes to Steve.'; }
});

// Logo tucks into the bar once the visitor scrolls
const tuck = () => document.body.classList.toggle('scrolled', scrollY > 60);
addEventListener('scroll', tuck, { passive: true }); tuck();
