// Mask scrub: the cursor's horizontal position picks the video frame.
// Left edge = first frame, right edge = last frame. Touch: drag to scrub; idle = slow sway.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const fine = matchMedia('(pointer: fine)').matches;
  const SETS = {
    m: { n: 75, w: 720, h: 967 },   // hero mask (original)
    a: { n: 64, w: 720, h: 960 },   // footer mask
    b: { n: 63, w: 720, h: 720 },   // many-faces mask
  };
  const pad = i => String(i).padStart(3, '0');
  for (const [k, set] of Object.entries(SETS)) {
    set.imgs = new Array(set.n); set.ready = new Array(set.n).fill(false);
    set.mid = Math.round((set.n - 1) / 2);
    set.loaded = false;
    set.load = () => {
      if (set.loaded) return; set.loaded = true;
      const order = [set.mid];
      for (let d = 1; d < set.n; d++) { if (set.mid - d >= 0) order.push(set.mid - d); if (set.mid + d < set.n) order.push(set.mid + d); }
      order.forEach(i => {
        const im = new Image(); im.decoding = 'async'; im.src = `./frames/${k}${pad(i)}.webp`;
        im.onload = () => (im.decode ? im.decode() : Promise.resolve()).catch(() => {}).then(() => { set.ready[i] = true; });
        set.imgs[i] = im;
      });
    };
    set.nearest = i => { for (let d = 0; d < set.n; d++) { if (set.ready[i - d]) return i - d; if (set.ready[i + d]) return i + d; } return -1; };
  }

  const scenes = [];
  function attach(img, setKey, section, follow) {
    if (img.dataset.scrub) return;
    img.dataset.scrub = '1';
    const set = SETS[setKey];
    const cv = document.createElement('canvas');
    cv.className = img.className + ' mask-canvas'; cv.width = set.w; cv.height = set.h; cv.setAttribute('aria-hidden', 'true');
    img.after(cv);
    const s = { img, cv, ctx: cv.getContext('2d'), set, section, follow, cur: set.mid, target: set.mid,
      drawn: -1, visible: false, lastInput: 0, fx: 0, fy: 0, tx: 0, ty: 0,
      thumb: section.querySelector('.faces-thumb'), labels: [...section.querySelectorAll('.faces-labels span')] };
    const setFrom = (x, y) => {
      const r = section.getBoundingClientRect();
      const t = Math.min(1, Math.max(0, (x - r.left) / r.width));
      s.target = t * (set.n - 1); s.lastInput = performance.now();
      if (follow) { s.tx = (t - .5) * 36; s.ty = (Math.min(1, Math.max(0, (y - r.top) / r.height)) - .5) * 24; }
    };
    section.addEventListener('pointermove', e => setFrom(e.clientX, e.clientY), { passive: true });
    section.addEventListener('pointerdown', e => setFrom(e.clientX, e.clientY), { passive: true });
    section.addEventListener('touchmove', e => { const t = e.touches[0]; if (t) setFrom(t.clientX, t.clientY); }, { passive: true });
    section.addEventListener('pointerleave', () => { s.tx = 0; s.ty = 0; });
    new IntersectionObserver(([en]) => { s.visible = en.isIntersecting; if (en.isIntersecting) set.load(); }, { rootMargin: '300px' }).observe(section);
    scenes.push(s);
  }
  const scan = () => {
    document.querySelectorAll('.scene img.mask-art').forEach(img => {
      const faces = img.closest('.faces');
      if (faces) return attach(img, 'b', faces, null);
      const foot = img.closest('.portfolio-footer');
      if (foot) return attach(img, 'a', foot, null);
      const hero = img.closest('.poster');
      if (hero) attach(img, 'm', hero, null);
    });
  };
  new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
  scan();

  let last = performance.now();
  function tick(now) {
    const dt = Math.min((now - last) / 16.67, 3); last = now;
    for (const s of scenes) {
      if (!s.visible || document.hidden) continue;
      const { set } = s;
      if (!fine && now - s.lastInput > 2500) s.target = set.mid + Math.sin(now / 1600) * set.mid;
      const k = 1 - Math.pow(0.82, dt);
      s.cur += (s.target - s.cur) * k;
      if (s.follow) {
        s.fx += (s.tx - s.fx) * k * .6; s.fy += (s.ty - s.fy) * k * .6;
        s.follow.style.transform = `translate3d(${s.fx.toFixed(2)}px,${s.fy.toFixed(2)}px,0) rotate(${(s.fx / 18).toFixed(2)}deg)`;
      }
      const p = s.cur / (set.n - 1);
      if (s.thumb) s.thumb.style.left = (p * 100).toFixed(2) + '%';
      if (s.labels.length) { const on = Math.min(s.labels.length - 1, Math.floor(p * s.labels.length)); s.labels.forEach((l, i) => l.classList.toggle('is-on', i === on)); }
      const f = set.nearest(Math.round(s.cur));
      if (f < 0 || f === s.drawn) continue;
      s.ctx.clearRect(0, 0, set.w, set.h);
      s.ctx.drawImage(set.imgs[f], 0, 0, set.w, set.h);
      if (s.drawn < 0) s.img.style.opacity = '0';
      s.drawn = f;
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
