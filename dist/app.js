const scene = document.querySelector('#scene');
const sceneLabel = document.querySelector('#sceneLabel');
const presetBadge = document.querySelector('#presetBadge');
const roomSelect = document.querySelector('#roomSelect');
const brightnessRange = document.querySelector('#brightnessRange');
const warmthRange = document.querySelector('#warmthRange');
const softnessRange = document.querySelector('#softnessRange');
const brightnessValue = document.querySelector('#brightnessValue');
const warmthValue = document.querySelector('#warmthValue');
const softnessValue = document.querySelector('#softnessValue');
const recipe = document.querySelector('#recipe');
const scoreValue = document.querySelector('#scoreValue');
const scoreText = document.querySelector('#scoreText');
const tipsGrid = document.querySelector('#tipsGrid');
const copyButton = document.querySelector('#copyButton');
const copyStatus = document.querySelector('#copyStatus');

const presets = {
  soft: { label: 'Soft & tender', badge: 'TENDER', brightness: 3, warmth: 4200, softness: 82, position: 'left' },
  dramatic: { label: 'Film-like contrast', badge: 'FILM', brightness: -4, warmth: 3800, softness: 38, position: 'right' },
  warm: { label: 'Candlelit & close', badge: 'CANDLE', brightness: -1, warmth: 3100, softness: 70, position: 'left' },
  clean: { label: 'Clear morning light', badge: 'DAWN', brightness: 6, warmth: 5200, softness: 62, position: 'front' },
};

const rooms = {
  window: {
    title: 'Stand one meter from the window.',
    body: 'Turn 45° toward the light and keep the camera just outside the direct beam.',
    tip: ['Make the light larger', 'Hang a thin white curtain in front of the window. It softens shadows without extra equipment.'],
  },
  lamp: {
    title: 'Let the lamp work through a pale wall.',
    body: 'Do not point it straight at yourself. Bounce it off a white wall or ceiling edge for a gentler result.',
    tip: ['Bounce, do not blast', 'A bare lamp creates hard shadows. Point it at a pale wall beside you instead.'],
  },
  bathroom: {
    title: 'Turn the ceiling light off.',
    body: 'Use only the mirror light and take half a step sideways. This avoids dark eyes and flat skin tones.',
    tip: ['Lose the overhead light', 'Ceiling light creates hard shadows. Mirror light from the side is usually kinder.'],
  },
  night: {
    title: 'Use a second phone as a soft light.',
    body: 'Open a white screen at roughly 60% brightness and hold it at arm’s length beside the camera.',
    tip: ['Bring the screen closer', 'A nearby white screen creates softer light. Turn night mode off for a more neutral color.'],
  },
};

const positions = {
  left: { x: '15%', text: 'to the left at 45°' },
  front: { x: '50%', text: 'just behind the camera' },
  right: { x: '85%', text: 'to the right at 45°' },
  back: { x: '68%', text: 'behind you as a rim light' },
};

const state = { preset: 'soft', room: 'window', position: 'left' };

function kelvinToRgb(kelvin) {
  const t = (kelvin - 2700) / 3800;
  const cold = [195, 220, 255];
  const warm = [255, 178, 112];
  return warm.map((value, i) => Math.round(value + (cold[i] - value) * t)).join(', ');
}

function updateScore() {
  const brightness = Number(brightnessRange.value);
  const warmth = Number(warmthRange.value);
  const softness = Number(softnessRange.value);
  let score = 96;
  score -= Math.max(0, Math.abs(brightness - 2) - 5) * 1.2;
  score -= Math.max(0, 55 - softness) * .28;
  if (warmth < 2900 || warmth > 6100) score -= 7;
  if (state.position === 'back') score -= 8;
  if (state.room === 'bathroom') score -= 4;
  score = Math.max(58, Math.round(score));
  scoreValue.textContent = score;
  scoreText.textContent = score >= 90 ? 'Beautifully balanced' : score >= 80 ? 'Ready for a thoughtful test' : 'One gentle tweak left';
}

function buildTips() {
  const room = rooms[state.room];
  const softness = Number(softnessRange.value);
  const brightness = Number(brightnessRange.value);
  const dynamicTitle = softness < 50 ? 'Soften the source' : brightness > 10 ? 'Protect the highlights' : 'Make the light larger';
  const dynamicBody = softness < 50
    ? 'Place a thin white cloth or matte shower curtain between you and the lamp. Keep material away from hot bulbs.'
    : brightness > 10
      ? 'Tap the brightest area and lower exposure slightly. This keeps details visible.'
      : 'A large window or light bounced from a pale wall creates softer transitions than a small direct lamp.';

  tipsGrid.innerHTML = `
    <article class="tip-card featured"><span>YOUR #1 TIP</span><h3>${room.tip[0]}</h3><p>${room.tip[1]}</p></article>
    <article class="tip-card"><span>LIGHT SHAPE</span><h3>${dynamicTitle}</h3><p>${dynamicBody}</p></article>
    <article class="tip-card"><span>CAMERA</span><h3>Lens first</h3><p>A quick wipe with a soft cloth removes the foggy phone glow immediately.</p></article>`;
}

function updateRecipe() {
  const room = rooms[state.room];
  recipe.innerHTML = `<span class="recipe-number">01</span><div><strong>${room.title}</strong><p>${room.body} Place the key light ${positions[state.position].text}.</p></div>`;
}

function updateVisuals() {
  const brightness = Number(brightnessRange.value);
  const warmth = Number(warmthRange.value);
  const softness = Number(softnessRange.value);
  scene.style.setProperty('--light-x', positions[state.position].x);
  scene.style.setProperty('--light-color', kelvinToRgb(warmth));
  scene.style.setProperty('--light-opacity', Math.max(.25, Math.min(.9, .56 + brightness / 55)));
  scene.style.setProperty('--softness', `${Math.round(20 + softness * .85)}px`);
  scene.style.setProperty('--subject-brightness', Math.max(.7, 1 + brightness / 70));
  brightnessValue.value = `${brightness >= 0 ? '+' : ''}${(brightness / 10).toFixed(1)}`;
  warmthValue.value = `${warmth}K`;
  softnessValue.value = `${softness}%`;
  updateScore();
  updateRecipe();
  buildTips();
}

function selectPosition(position) {
  state.position = position;
  document.querySelectorAll('.position-buttons button').forEach(button => button.setAttribute('aria-pressed', button.dataset.position === position));
  updateVisuals();
}

document.querySelectorAll('.preset').forEach(button => button.addEventListener('click', () => {
  state.preset = button.dataset.preset;
  const preset = presets[state.preset];
  document.querySelectorAll('.preset').forEach(item => {
    const active = item === button;
    item.classList.toggle('active', active);
    item.setAttribute('aria-pressed', active);
  });
  scene.className = `scene preset-${state.preset}`;
  sceneLabel.textContent = preset.label;
  presetBadge.textContent = preset.badge;
  brightnessRange.value = preset.brightness;
  warmthRange.value = preset.warmth;
  softnessRange.value = preset.softness;
  selectPosition(preset.position);
}));

document.querySelectorAll('.position-buttons button').forEach(button => button.addEventListener('click', () => selectPosition(button.dataset.position)));
[brightnessRange, warmthRange, softnessRange].forEach(input => input.addEventListener('input', updateVisuals));
roomSelect.addEventListener('change', () => { state.room = roomSelect.value; updateVisuals(); });

copyButton.addEventListener('click', async () => {
  const plan = `DP Master of Romance — my romantic lighting plan\nMood: ${presets[state.preset].label}\nRoom: ${roomSelect.options[roomSelect.selectedIndex].text}\nLight: ${positions[state.position].text}\nBrightness: ${brightnessValue.value}\nColor: ${warmthValue.value}\nSoftness: ${softnessValue.value}\n\n${rooms[state.room].title} ${rooms[state.room].body}\n\nOnly send when it has been clearly invited.`;
  try {
    await navigator.clipboard.writeText(plan);
    copyStatus.textContent = 'Your light plan is copied.';
  } catch {
    copyStatus.textContent = 'Copying is not available here. Take a screenshot of the recipe instead.';
  }
});

const checkboxes = [...document.querySelectorAll('.checklist input')];
checkboxes.forEach(checkbox => checkbox.addEventListener('change', () => {
  const checked = checkboxes.filter(item => item.checked).length;
  document.querySelector('.privacy-meter').style.setProperty('--privacy', `${checked / checkboxes.length * 100}%`);
  document.querySelector('#privacyText').textContent = checked === checkboxes.length ? 'Ready ✓' : `${checked}/4 checked`;
}));

const pauseButton = document.querySelector('#pauseButton');
const pausePrompt = document.querySelector('#pausePrompt');
const pauseFill = document.querySelector('#pauseFill');
const pauseStatus = document.querySelector('#pauseStatus');
const pausePrompts = [
  '“Was this photo clearly invited?”',
  '“Am I making this with care—not urgency?”',
  '“Would I still feel good about sending it tomorrow?”',
  '“Have I protected every identifying detail?”',
];
let pauseTimer = null;

pauseButton.addEventListener('click', () => {
  if (pauseTimer) return;
  let seconds = 60;
  pauseButton.disabled = true;
  pauseButton.textContent = 'Stay with the moment';
  pauseFill.style.width = '0%';
  pauseStatus.textContent = 'Breathe. Good intention does not need to rush.';
  pauseTimer = setInterval(() => {
    seconds -= 1;
    pauseFill.style.width = `${(60 - seconds) / 60 * 100}%`;
    pausePrompt.textContent = pausePrompts[Math.min(3, Math.floor((60 - seconds) / 15))];
    pauseStatus.textContent = `${seconds} seconds — no rush.`;
    if (seconds <= 0) {
      clearInterval(pauseTimer);
      pauseTimer = null;
      pausePrompt.textContent = '“Now make it honest, beautiful and wanted.”';
      pauseStatus.textContent = 'The pause is complete. Keep the same care when you choose whether to send.';
      pauseButton.textContent = 'Pause complete ♥';
    }
  }, 1000);
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}

updateVisuals();
