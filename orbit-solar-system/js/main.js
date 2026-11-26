/**
 * ORBIT — Solar System Explorer
 * Kirish nuqtasi: barcha modullarni ishga tushiradi
 */

import * as THREE from 'three';
import { SceneManager } from './core/scene.js';
import { createLighting } from './core/lighting.js';
import { StarField } from './core/stars.js';
import { Nebula } from './core/nebula.js';
import { createControls } from './core/controls.js';
import { AnimationLoop } from './core/animation-loop.js';
import { SolarSystem } from './objects/planet-factory.js';
import { planetsData, getPlanetById } from './data/planets-data.js';
import { cosmicFacts } from './data/facts-data.js';
import { CAMERA, EVENTS, DEFAULT_SETTINGS } from './utils/constants.js';
import { eventBus } from './utils/event-bus.js';
import { FpsMonitor } from './utils/performance.js';
import { initResize } from './utils/resize-handler.js';
import { clamp, easeInOutCubic } from './utils/helpers.js';
import { $, $$, openModal, closeModal, closeAllModals } from './utils/dom.js';

/* ============================================================
   APP STATE
   ============================================================ */
const state = {
  selectedId: null,
  paused: false,
  speed: DEFAULT_SETTINGS.speed,
  settings: { ...DEFAULT_SETTINGS },
  travelMode: false,
  cameraAnim: null,
};

/* ============================================================
   1. THREE.JS SCENE
   ============================================================ */
const container = $('#canvasContainer');
const sm = new SceneManager(container).init();
const { scene, camera, renderer } = sm;

createLighting(scene);
const starField = new StarField(scene, state.settings.starCount);
const nebula = new Nebula(scene);
const controls = createControls(camera, renderer.domElement);
const solarSystem = new SolarSystem(scene);

// Raycast uchun clickable meshlar
solarSystem.getMeshes().forEach((m) => sm.registerClickable(m));

// Resize
initResize(camera, renderer, container);

/* ============================================================
   2. LOADER
   ============================================================ */
const loaderEl = $('#loader');
const loaderBar = $('#loaderProgress');
const loaderPct = $('#loaderPercent');

function simulateLoading(done) {
  let p = 0;
  const tick = () => {
    p = Math.min(100, p + Math.random() * 12 + 4);
    loaderBar.style.width = p + '%';
    loaderPct.textContent = Math.floor(p);
    if (p < 100) setTimeout(tick, 90);
    else setTimeout(done, 350);
  };
  setTimeout(tick, 200);
}

/* ============================================================
   3. HUD
   ============================================================ */
const hudSelected = $('#hudSelected');
const hudCamera = $('#hudCamera');
const hudZoom = $('#hudZoom');
const hudAnim = $('#hudAnim');
const hudFps = $('#hudFps');

const fpsMonitor = new FpsMonitor((fps) => { hudFps.textContent = fps; });
fpsMonitor.start();

setInterval(() => {
  hudSelected.textContent = state.selectedId
    ? (getPlanetById(state.selectedId)?.name || '—')
    : '—';

  const p = camera.position;
  hudCamera.textContent = `X ${p.x.toFixed(0)} · Y ${p.y.toFixed(0)} · Z ${p.z.toFixed(0)}`;

  const dist = p.length();
  const zoomPct = Math.round(clamp(100 - (dist / CAMERA.maxDistance) * 100, 0, 200));
  hudZoom.textContent = `${zoomPct}%`;
  hudAnim.textContent = state.paused ? 'PAUSE' : `PLAY · ${state.speed}x`;
}, 250);

/* ============================================================
   4. PLANET NAV (pastdagi)
   ============================================================ */
const planetNav = $('#planetNav');

function buildPlanetNav() {
  planetNav.innerHTML = '';
  planetsData.forEach((p) => {
    const btn = document.createElement('button');
    btn.className = 'planet-nav__item';
    btn.dataset.id = p.id;
    btn.innerHTML = `
      <span class="planet-nav__dot" style="background:${p.color};color:${p.color}"></span>
      <span class="planet-nav__name">${p.name}</span>
    `;
    btn.addEventListener('click', () => selectPlanet(p.id));
    planetNav.appendChild(btn);
  });
}

function updateNavActive() {
  $$('.planet-nav__item').forEach((el) => {
    el.classList.toggle('active', el.dataset.id === state.selectedId);
  });
}

/* ============================================================
   5. PLANET PANEL
   ============================================================ */
const planetPanel = $('#planetPanel');
const panelBody = $('#panelBody');

function renderPlanetPanel(data) {
  if (!data) return;
  panelBody.innerHTML = `
    <div class="pp-header">
      <h2 class="pp-title">${data.name}</h2>
      <div class="pp-sub">${data.englishName}</div>
      <span class="pp-type">${data.type}</span>
    </div>

    <div class="pp-visual" style="background: radial-gradient(circle at 50% 40%, ${data.color}22, transparent 70%);">
      <div class="pp-visual__sphere" style="background: radial-gradient(circle at 32% 30%, ${data.color}, ${data.color}66, #0a1224 85%);color:${data.color}"></div>
    </div>

    <div class="pp-section">
      <div class="pp-section-title">Tavsif</div>
      <p class="pp-desc">${data.description}</p>
      <p class="pp-desc">${data.detailedDescription}</p>
    </div>

    <div class="pp-section">
      <div class="pp-section-title">Asosiy ko'rsatkichlar</div>
      <div class="pp-stats">
        <div class="pp-stat"><div class="pp-stat__label">Quyoshdan masofa</div><div class="pp-stat__value">${data.distanceFromSun}</div></div>
        <div class="pp-stat"><div class="pp-stat__label">Diametri</div><div class="pp-stat__value">${data.diameter}</div></div>
        <div class="pp-stat"><div class="pp-stat__label">Bir sutka</div><div class="pp-stat__value">${data.rotationPeriod}</div></div>
        <div class="pp-stat"><div class="pp-stat__label">Bir yil</div><div class="pp-stat__value">${data.orbitalPeriod}</div></div>
        <div class="pp-stat"><div class="pp-stat__label">Harorat</div><div class="pp-stat__value">${data.temperature}</div></div>
        <div class="pp-stat"><div class="pp-stat__label">Yo'ldoshlar</div><div class="pp-stat__value">${data.moons}</div></div>
      </div>
    </div>

    <div class="pp-section">
      <div class="pp-section-title">Atmosfera</div>
      <p class="pp-desc">${data.atmosphere}</p>
    </div>

    <div class="pp-section">
      <div class="pp-section-title">Qiziqarli faktlar</div>
      <div class="pp-facts">
        ${data.facts.map((f) => `<div class="pp-fact">${f}</div>`).join('')}
      </div>
    </div>
  `;
}

function openPanel() { planetPanel.classList.add('is-open'); }
function closePanel() { planetPanel.classList.remove('is-open'); }

$('#panelClose').addEventListener('click', () => deselectPlanet());

/* ============================================================
   6. CAMERA TRANSITION
   ============================================================ */
function animateCameraTo(targetPos, targetLook, duration = 1400, onDone) {
  state.cameraAnim = {
    startPos: camera.position.clone(),
    startTarget: controls.target.clone(),
    endPos: targetPos.clone(),
    endTarget: targetLook.clone(),
    duration,
    elapsed: 0,
    onDone,
  };
}

function updateCameraAnim(dt) {
  const a = state.cameraAnim;
  if (!a) return;
  a.elapsed += dt * 1000;
  const t = clamp(a.elapsed / a.duration, 0, 1);
  const e = easeInOutCubic(t);
  camera.position.lerpVectors(a.startPos, a.endPos, e);
  controls.target.lerpVectors(a.startTarget, a.endTarget, e);
  if (t >= 1) {
    state.cameraAnim = null;
    a.onDone?.();
  }
}

/* ============================================================
   7. PLANET SELECT
   ============================================================ */
function selectPlanet(id) {
  const data = getPlanetById(id);
  if (!data) return;

  state.selectedId = id;
  solarSystem.setSelected(id === 'sun' ? null : id);
  updateNavActive();
  renderPlanetPanel(data);
  openPanel();

  const planet = solarSystem.getPlanetById(id);
  if (!planet) return;

  const worldPos = new THREE.Vector3();
  if (id === 'sun') worldPos.set(0, 0, 0);
  else planet.getWorldPosition(worldPos);

  const viewDist = (data.radius || 1) * 6 + 6;
  const dir = worldPos.length() < 0.01
    ? new THREE.Vector3(1, 0.4, 1).normalize()
    : worldPos.clone().normalize();

  const camPos = worldPos.clone()
    .add(dir.clone().multiplyScalar(viewDist))
    .add(new THREE.Vector3(0, viewDist * 0.35, 0));

  animateCameraTo(camPos, worldPos, CAMERA.selectDuration);
  eventBus.emit(EVENTS.PLANET_SELECTED, id);
}

function deselectPlanet() {
  state.selectedId = null;
  solarSystem.setSelected(null);
  updateNavActive();
  closePanel();

  const resetPos = new THREE.Vector3(
    CAMERA.initialPosition.x,
    CAMERA.initialPosition.y,
    CAMERA.initialPosition.z
  );
  animateCameraTo(resetPos, new THREE.Vector3(0, 0, 0), CAMERA.resetDuration);
  eventBus.emit(EVENTS.PLANET_DESELECTED);
}

/* ============================================================
   8. CLICK / RAYCAST
   ============================================================ */
let downPos = { x: 0, y: 0 };
let isDragging = false;

renderer.domElement.addEventListener('pointerdown', (e) => {
  downPos = { x: e.clientX, y: e.clientY };
  isDragging = false;
});
renderer.domElement.addEventListener('pointermove', (e) => {
  if (Math.abs(e.clientX - downPos.x) > 5 || Math.abs(e.clientY - downPos.y) > 5) {
    isDragging = true;
  }
});
renderer.domElement.addEventListener('pointerup', (e) => {
  if (isDragging) return;
  sm.updatePointer(e.clientX, e.clientY);
  const hit = sm.raycast();
  if (hit && hit.userData.planetId) {
    selectPlanet(hit.userData.planetId);
  }
});

/* ============================================================
   9. CONTROLS UI
   ============================================================ */
const playPauseBtn = $('#playPauseBtn');
const iconPlay = playPauseBtn.querySelector('.icon-play');
const iconPause = playPauseBtn.querySelector('.icon-pause');

playPauseBtn.addEventListener('click', () => {
  state.paused = !state.paused;
  iconPlay.style.display = state.paused ? '' : 'none';
  iconPause.style.display = state.paused ? 'none' : '';
  eventBus.emit(EVENTS.PLAY_PAUSE, state.paused);
});

// Speed tugmalari
$$('.speed-btn').forEach((b) => {
  if (parseFloat(b.dataset.speed) === 1) b.classList.add('active');
  b.addEventListener('click', () => {
    $$('.speed-btn').forEach((x) => x.classList.remove('active'));
    b.classList.add('active');
    state.speed = parseFloat(b.dataset.speed);
    eventBus.emit(EVENTS.SPEED_CHANGED, state.speed);
  });
});

// Zoom
$('#zoomInBtn').addEventListener('click', () => {
  const dir = camera.position.clone().sub(controls.target).normalize();
  const newPos = camera.position.clone().add(dir.multiplyScalar(-8));
  animateCameraTo(newPos, controls.target.clone(), 500);
});
$('#zoomOutBtn').addEventListener('click', () => {
  const dir = camera.position.clone().sub(controls.target).normalize();
  const newPos = camera.position.clone().add(dir.multiplyScalar(8));
  animateCameraTo(newPos, controls.target.clone(), 500);
});
$('#resetBtn').addEventListener('click', () => deselectPlanet());

// Orbit toggle
const orbitToggleBtn = $('#orbitToggleBtn');
orbitToggleBtn.addEventListener('click', () => {
  state.settings.showOrbits = !state.settings.showOrbits;
  solarSystem.setOrbitsVisible(state.settings.showOrbits);
  orbitToggleBtn.classList.toggle('ctrl-btn--active', state.settings.showOrbits);
});

// Travel mode
const travelBanner = $('#travelBanner');
const travelBtn = $('#travelBtn');
travelBtn.addEventListener('click', () => {
  if (state.travelMode) exitTravelMode();
  else enterTravelMode();
});
$('#travelExit').addEventListener('click', exitTravelMode);

function enterTravelMode() {
  state.travelMode = true;
  travelBanner.classList.add('is-active');
  travelBtn.classList.add('ctrl-btn--active');
  eventBus.emit(EVENTS.TRAVEL_START);
}
function exitTravelMode() {
  state.travelMode = false;
  travelBanner.classList.remove('is-active');
  travelBtn.classList.remove('ctrl-btn--active');
  deselectPlanet();
  eventBus.emit(EVENTS.TRAVEL_END);
}

/* ============================================================
   10. SEARCH
   ============================================================ */
const searchBtn = $('#searchBtn');
const searchInput = $('#searchInput');
const searchResults = $('#searchResults');

function renderSearchResults(q) {
  const query = (q || '').trim().toLowerCase();
  const list = query
    ? planetsData.filter((p) =>
        p.name.toLowerCase().includes(query) ||
        p.englishName.toLowerCase().includes(query))
    : planetsData;

  searchResults.innerHTML = list.length
    ? list.map((p) => `
        <button class="search-result" data-id="${p.id}">
          <span class="search-result__dot" style="background:${p.color};color:${p.color}"></span>
          <span class="search-result__info">
            <div class="search-result__name">${p.name}</div>
            <div class="search-result__type">${p.englishName} · ${p.type}</div>
          </span>
        </button>
      `).join('')
    : `<div class="search-empty">Hech narsa topilmadi</div>`;

  $$('.search-result', searchResults).forEach((btn) => {
    btn.addEventListener('click', () => {
      selectPlanet(btn.dataset.id);
      closeModal('searchModal');
    });
  });
}

searchBtn.addEventListener('click', () => {
  openModal('searchModal');
  searchInput.value = '';
  renderSearchResults('');
  setTimeout(() => searchInput.focus(), 100);
});
searchInput.addEventListener('input', (e) => renderSearchResults(e.target.value));

// Keyboard
window.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    openModal('searchModal');
    renderSearchResults('');
    setTimeout(() => searchInput.focus(), 100);
  }
  if (e.key === 'Escape') closeAllModals();
});

/* ============================================================
   11. SETTINGS
   ============================================================ */
const setOrbits = $('#setOrbits');
const setGlow = $('#setGlow');
const setStars = $('#setStars');
const setSpeed = $('#setSpeed');

$('#settingsBtn').addEventListener('click', () => openModal('settingsModal'));

setOrbits.addEventListener('change', () => {
  state.settings.showOrbits = setOrbits.checked;
  solarSystem.setOrbitsVisible(setOrbits.checked);
  orbitToggleBtn.classList.toggle('ctrl-btn--active', setOrbits.checked);
});

setGlow.addEventListener('change', () => {
  state.settings.glow = setGlow.checked;
  if (solarSystem.sun.glow) solarSystem.sun.glow.visible = setGlow.checked;
  if (solarSystem.sun.innerGlow) solarSystem.sun.innerGlow.visible = setGlow.checked;
});

setStars.addEventListener('input', (e) => {
  const v = parseInt(e.target.value);
  clearTimeout(window.__starDebounce);
  window.__starDebounce = setTimeout(() => {
    state.settings.starCount = v;
    starField.setCount(v);
  }, 200);
});

setSpeed.addEventListener('input', (e) => {
  state.speed = parseFloat(e.target.value);
});

$('#setFullscreen').addEventListener('click', () => {
  if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
  else document.exitFullscreen();
});

$('#setResetCamera').addEventListener('click', () => {
  deselectPlanet();
  closeModal('settingsModal');
});

/* ============================================================
   12. FACTS
   ============================================================ */
const factsText = $('#factsText');
const factsCard = $('#factsCard');
const newFactBtn = $('#newFactBtn');

function showRandomFact() {
  factsText.textContent = cosmicFacts[Math.floor(Math.random() * cosmicFacts.length)];
  factsCard.classList.remove('is-animating');
  void factsCard.offsetWidth;
  factsCard.classList.add('is-animating');
}

const factsNavLink = document.querySelector('.navbar__link[data-nav="facts"]');
factsNavLink?.addEventListener('click', () => {
  showRandomFact();
  openModal('factsModal');
});
newFactBtn?.addEventListener('click', showRandomFact);

/* ============================================================
   13. NAVBAR
   ============================================================ */
$$('.navbar__link').forEach((link) => {
  link.addEventListener('click', () => {
    const nav = link.dataset.nav;
    if (nav === 'solar' || nav === 'explore') deselectPlanet();
    else if (nav === 'about') openModal('aboutModal');
  });
});

// Modal yopish tugmalari
$$('[data-close]').forEach((el) => {
  el.addEventListener('click', () => {
    closeModal(`${el.dataset.close}Modal`);
  });
});

/* ============================================================
   14. ANIMATION LOOP
   ============================================================ */
const loop = new AnimationLoop(({ delta, elapsed }) => {
  controls.update();
  updateCameraAnim(delta);
  solarSystem.update(delta, elapsed, state.speed, state.paused);
  starField.update(elapsed);
  sm.render();
});

/* ============================================================
   15. INIT
   ============================================================ */
function init() {
  buildPlanetNav();
  updateNavActive();
  renderSearchResults('');

  simulateLoading(() => {
    loaderEl.classList.add('is-done');
    loop.start();
    console.log('%c ORBIT initialized ✓', 'color:#00e5ff;font-weight:bold;');
  });
}

init();

window.addEventListener('beforeunload', () => {
  loop.stop();
  fpsMonitor.stop();
});