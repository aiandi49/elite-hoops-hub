// Elite Hoops Plan hub. Videos are self-hosted (they live on this site, not only on YouTube).
// Email sign-ups go to Supabase aiandi-accounts, table am_fans (insert-only; publishable key is safe in the browser).
const SB_URL = 'https://rjqrnkqvwyviwffptjby.supabase.co';
const SB_KEY = 'sb_publishable_-rtL6vhw7lOM_EYUkGMs0w_WqB-Jc_U';
const thumbs = [...document.querySelectorAll('.thumb')];
const dlg = document.getElementById('player'), vid = document.getElementById('pl-video'), ttl = document.getElementById('pl-title');
let cur = -1;
function open(i) {
  if (i < 0 || i >= thumbs.length) return;
  cur = i; const t = thumbs[i];
  ttl.textContent = t.dataset.title; vid.src = t.dataset.src;
  if (!dlg.open) dlg.showModal();
  vid.play().catch(() => {});
}
function close() { vid.pause(); vid.removeAttribute('src'); vid.load(); dlg.close(); }
thumbs.forEach((t, i) => t.addEventListener('click', () => open(i)));
document.getElementById('pl-close').onclick = close;
document.getElementById('pl-prev').onclick = () => open(cur - 1);
document.getElementById('pl-next').onclick = () => open(cur + 1);
vid.addEventListener('ended', () => open(cur + 1));
dlg.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });
const first = document.querySelector('[data-play-first]');
if (first) first.addEventListener('click', (e) => { e.preventDefault(); open(thumbs.findIndex((t) => t.dataset.src.includes('lesson-01'))); });

document.querySelectorAll('form[data-fans]').forEach((f) => f.addEventListener('submit', async (e) => {
  e.preventDefault();
  const msg = f.parentElement.querySelector('.msg'), btn = f.querySelector('button');
  if (f.website.value) return;
  const email = f.email.value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { msg.textContent = 'Please enter a real email address.'; return; }
  btn.disabled = true; btn.textContent = 'Saving...';
  try {
    const r = await fetch(`${SB_URL}/rest/v1/am_fans`, { method: 'POST',
      headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify({ email, artist: f.dataset.fans, source: ('hub' + location.pathname).slice(0, 60) }) });
    if (!r.ok) throw new Error(await r.text());
    f.remove(); msg.textContent = "You're in! 🏀 We'll email you the next episode first.";
  } catch { msg.textContent = 'Something went wrong. Please try again.'; btn.disabled = false; btn.textContent = 'Send me new episodes'; }
}));
