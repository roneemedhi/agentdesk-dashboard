/* 3D orbit walkthrough with hotspots, guided tour, minimap, zoom and reset.
   The scene is decorative (aria-hidden); the same stations are a plain
   accessible list beside it. Reduced motion, data saver or low-power
   devices start flat, and nothing auto-plays. */
export function prefersFlat() {
  try {
    return matchMedia('(prefers-reduced-motion: reduce)').matches
      || navigator.connection?.saveData === true
      || (navigator.hardwareConcurrency || 8) <= 2
      || (navigator.deviceMemory || 8) <= 2;
  } catch { return false; }
}

export function createWalkthrough(mount, stations, options = {}) {
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let index = 0;
  let zoom = 1;
  let flat = prefersFlat();
  let timer = null;
  const step = 360 / stations.length;

  mount.innerHTML = `
    <div class="walk-stage" data-flat="${flat}">
      <div class="walk-scene" aria-hidden="true">
        <div class="walk-orbit">
          ${stations.map((s, i) => `<span class="walk-station" data-i="${i}"><span class="walk-chip">${esc(s.name)}</span></span>`).join('')}
        </div>
        <div class="walk-core" aria-hidden="true">${esc(options.core || 'Start')}</div>
      </div>
      <div class="walk-hotspots" role="group" aria-label="Stations">
        ${stations.map((s, i) => `<button type="button" class="walk-hotspot" data-i="${i}" aria-pressed="${i === 0}">${esc(s.name)}</button>`).join('')}
      </div>
    </div>
    <div class="walk-controls">
      <button type="button" class="ghost" data-act="prev">Back</button>
      <button type="button" data-act="tour" aria-pressed="false">Play tour</button>
      <button type="button" class="ghost" data-act="next">Next</button>
      <button type="button" class="ghost" data-act="zoom-out" aria-label="Zoom out">Zoom −</button>
      <span class="walk-zoom" role="status">100%</span>
      <button type="button" class="ghost" data-act="zoom-in" aria-label="Zoom in">Zoom +</button>
      <button type="button" class="ghost" data-act="flat" aria-pressed="${flat}">Flat view</button>
      <button type="button" class="ghost" data-act="reset">Reset</button>
    </div>
    <div class="walk-minimap" aria-hidden="true">
      ${stations.map((s, i) => `<span class="walk-dot" data-i="${i}"></span>`).join('')}
    </div>
    <div class="walk-panel" aria-live="polite">
      <h3 class="walk-title"></h3>
      <p class="walk-body muted"></p>
    </div>
    <ol class="walk-list">
      ${stations.map((s, i) => `<li><button type="button" class="walk-list-btn ghost" data-i="${i}"><strong>${esc(s.name)}.</strong> <span>${esc(s.body)}</span></button></li>`).join('')}
    </ol>`;

  const stage = mount.querySelector('.walk-stage');
  const orbit = mount.querySelector('.walk-orbit');
  const title = mount.querySelector('.walk-title');
  const body = mount.querySelector('.walk-body');
  const zoomLabel = mount.querySelector('.walk-zoom');
  const tourBtn = mount.querySelector('[data-act="tour"]');
  const flatBtn = mount.querySelector('[data-act="flat"]');

  function render() {
    const s = stations[index];
    stage.dataset.flat = String(flat);
    stage.dataset.station = s.name;
    orbit.style.transform = flat
      ? 'none'
      : `rotateX(-12deg) rotateY(${-index * step}deg) scale(${zoom})`;
    mount.querySelectorAll('.walk-station').forEach((el, i) => {
      el.style.transform = flat
        ? 'none'
        : `rotateY(${i * step}deg) translateZ(var(--walk-radius, 190px))`;
      el.classList.toggle('is-front', i === index);
      const chip = el.querySelector('.walk-chip');
      if (chip) chip.style.transform = flat ? 'translate(-50%,-50%)' : `translate(-50%,-50%) rotateY(${(index - i) * step}deg)`;
    });
    mount.querySelectorAll('.walk-hotspot').forEach((el, i) => {
      el.setAttribute('aria-pressed', String(i === index));
      el.classList.toggle('is-active', i === index);
    });
    mount.querySelectorAll('.walk-dot').forEach((el, i) => el.classList.toggle('is-active', i === index));
    title.textContent = `${index + 1} of ${stations.length}: ${s.name}`;
    body.textContent = s.body;
    zoomLabel.textContent = `${Math.round(zoom * 100)}%`;
    flatBtn.setAttribute('aria-pressed', String(flat));
  }

  function go(i, announce = true) {
    index = ((i % stations.length) + stations.length) % stations.length;
    render();
    if (announce && options.onSelect) options.onSelect(stations[index], index);
  }
  function stopTour() {
    if (timer) { clearInterval(timer); timer = null; }
    tourBtn.textContent = 'Play tour';
    tourBtn.setAttribute('aria-pressed', 'false');
  }

  mount.addEventListener('click', (e) => {
    const hotspot = e.target.closest('.walk-hotspot, .walk-list-btn');
    if (hotspot) { stopTour(); go(Number(hotspot.dataset.i)); return; }
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const act = btn.dataset.act;
    if (act === 'next') { stopTour(); go(index + 1); }
    if (act === 'prev') { stopTour(); go(index - 1); }
    if (act === 'zoom-in') { zoom = Math.min(1.6, +(zoom + 0.15).toFixed(2)); render(); }
    if (act === 'zoom-out') { zoom = Math.max(0.6, +(zoom - 0.15).toFixed(2)); render(); }
    if (act === 'flat') { flat = !flat; render(); }
    if (act === 'reset') { stopTour(); zoom = 1; flat = prefersFlat(); go(0); }
    if (act === 'tour') {
      if (timer) { stopTour(); return; }
      tourBtn.textContent = 'Pause tour';
      tourBtn.setAttribute('aria-pressed', 'true');
      timer = setInterval(() => go(index + 1), 2600);
    }
  });
  mount.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { stopTour(); go(index + 1); }
    if (e.key === 'ArrowLeft') { stopTour(); go(index - 1); }
  });

  render();
  return { go, get index() { return index; } };
}
