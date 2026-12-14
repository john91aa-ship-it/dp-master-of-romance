export const scene = document.querySelector('#scene');
export const roomSelect = document.querySelector('#roomSelect');
export const brightnessRange = document.querySelector('#brightnessRange');
export const warmthRange = document.querySelector('#warmthRange');
export const softnessRange = document.querySelector('#softnessRange');

const sceneLabel = document.querySelector('#sceneLabel');
const presetBadge = document.querySelector('#presetBadge');
const brightnessValue = document.querySelector('#brightnessValue');
const warmthValue = document.querySelector('#warmthValue');
const softnessValue = document.querySelector('#softnessValue');
const recipe = document.querySelector('#recipe');
const readinessBadge = document.querySelector('#readinessBadge');
const scoreText = document.querySelector('#scoreText');
const setupChecklist = document.querySelector('#setupChecklist');
const tipsGrid = document.querySelector('#tipsGrid');
const copyButton = document.querySelector('#copyButton');
const copyStatus = document.querySelector('#copyStatus');
const assistantTitle = document.querySelector('#assistantTitle');
const assistantBody = document.querySelector('#assistantBody');
const assistantPrivacy = document.querySelector('#assistantPrivacy');

export const presets = {
  soft: { label: 'Soft & tender', badge: 'TENDER', brightness: 3, warmth: 4200, softness: 82, position: 'left' },
  dramatic: { label: 'Film-like contrast', badge: 'FILM', brightness: -4, warmth: 3800, softness: 38, position: 'right' },
  warm: { label: 'Candlelit & close', badge: 'CANDLE', brightness: -1, warmth: 3100, softness: 70, position: 'left' },
  clean: { label: 'Clear morning light', badge: 'DAWN', brightness: 6, warmth: 5200, softness: 62, position: 'front' },
};

export const rooms = {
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

export const positions = {
  left: { x: '15%', text: 'to the left at 45°' },
  front: { x: '50%', text: 'just behind the camera' },
  right: { x: '85%', text: 'to the right at 45°' },
  back: { x: '68%', text: 'behind you as a rim light' },
};

const photoIntents = {
  romantic: {
    preset: 'soft',
    title: 'A warm, close crop',
    body: 'Use a relaxed three-quarter angle and leave a little breathing room around the subject.',
    privacy: 'Keep identifying details and the room outside the frame.',
    shot: 'Frame a close detail from a gentle three-quarter angle; avoid a flat straight-on view.',
  },
  playful: {
    preset: 'warm',
    title: 'A playful, implied detail',
    body: 'Let a sheet, shirt or shadow do part of the storytelling instead of showing everything.',
    privacy: 'Plan one crop or emoji layer before you take the photo.',
    shot: 'Use an off-centre crop and let fabric or shadow create a playful reveal.',
  },
  mysterious: {
    preset: 'dramatic',
    title: 'A film-like shape in shadow',
    body: 'Turn away from the key light so it traces shape while the camera-facing side stays subtle.',
    privacy: 'Check mirrors, tattoos, windows and reflections before shooting.',
    shot: 'Turn the subject about 45° away from the light and expose for the lit edge.',
  },
  natural: {
    preset: 'clean',
    title: 'A soft, honest morning look',
    body: 'Keep the pose comfortable, the camera level and the background calm.',
    privacy: 'Use a plain wall or bedding and remove personal items from view.',
    shot: 'Keep the camera level with the subject and use a simple, uncrowded crop.',
  },
};

const setupByRoom = {
  window: [
    ['KEY', 'Use one large window about 45° to the left or right of the camera.'],
    ['DISTANCE', 'Start 0.8–1.2 metres from the window and stay out of direct sun.'],
    ['DIFFUSE', 'Close a sheer curtain if the edge of the shadow looks sharp.'],
    ['FILL', 'Place a white towel or pale wall opposite the window; switch other lamps off.'],
  ],
  lamp: [
    ['KEY', 'Aim one lamp at a pale wall 45° beside the camera—never straight at the subject.'],
    ['DISTANCE', 'Keep the subject roughly 1 metre from the bounced light.'],
    ['DIFFUSE', 'Make the reflected patch of light large; keep cloth away from hot bulbs.'],
    ['FILL', 'Switch off the ceiling light and avoid mixing orange and blue light sources.'],
  ],
  bathroom: [
    ['KEY', 'Switch off the ceiling light and use the mirror light from one side.'],
    ['DISTANCE', 'Take half a step sideways and 0.7–1 metre back from the mirror light.'],
    ['DIFFUSE', 'If the light is harsh, bounce it with a white towel outside the frame.'],
    ['CHECK', 'Check the mirror, taps and tiles for identifying reflections.'],
  ],
  night: [
    ['KEY', 'Use a second phone with a plain white screen, about 45° beside the camera.'],
    ['DISTANCE', 'Hold it at arm’s length; move it closer for softer light.'],
    ['LEVEL', 'Start near 60% screen brightness and adjust with the live exposure check.'],
    ['FILL', 'Switch other coloured lights off so skin tones do not mix.'],
  ],
};

export const state = { preset: 'soft', room: 'window', position: 'left', intent: 'romantic' };

export function kelvinToRgb(kelvin) {
  const temperature = (kelvin - 2700) / 3800;
  const cold = [195, 220, 255];
  const warm = [255, 178, 112];
  return warm.map((value, index) => Math.round(value + (cold[index] - value) * temperature)).join(', ');
}

function createTipCard(label, title, body, featured = false) {
  const article = document.createElement('article');
  article.className = `tip-card${featured ? ' featured' : ''}`;
  const labelElement = document.createElement('span');
  const heading = document.createElement('h3');
  const copy = document.createElement('p');
  labelElement.textContent = label;
  heading.textContent = title;
  copy.textContent = body;
  article.append(labelElement, heading, copy);
  return article;
}

function updateReadiness() {
  const brightness = Number(brightnessRange.value);
  const softness = Number(softnessRange.value);
  let label = 'READY';
  let message = 'Soft key light, highlights protected';
  if (state.position === 'back') {
    label = 'ADD FILL';
    message = 'Place a white towel on the camera side';
  } else if (state.position === 'front') {
    label = 'ANGLE IT';
    message = 'Move the key light about 45° to one side';
  } else if (softness < 50) {
    label = 'SOFTEN';
    message = 'Diffuse or bounce the key light first';
  } else if (brightness > 9) {
    label = 'LOWER';
    message = 'Reduce exposure to keep bright detail';
  } else if (brightness < -8) {
    label = 'CLOSER';
    message = 'Bring the key light closer to the subject';
  }
  readinessBadge.textContent = label;
  readinessBadge.classList.toggle('tune', label !== 'READY');
  scoreText.textContent = message;
}

function updateAssistant() {
  const intent = photoIntents[state.intent];
  assistantTitle.textContent = intent.title;
  assistantBody.textContent = intent.body;
  assistantPrivacy.textContent = `Privacy cue: ${intent.privacy}`;
}

function checklistItems() {
  return [
    ['SHOT', photoIntents[state.intent].shot],
    ...setupByRoom[state.room],
    ['CAMERA', 'Wipe the lens, keep it level, then lock focus and lower exposure if bright detail disappears.'],
  ];
}

function buildSetupChecklist() {
  const fragment = document.createDocumentFragment();
  checklistItems().forEach(([label, text], index) => {
    const article = document.createElement('article');
    const number = document.createElement('span');
    const copy = document.createElement('div');
    const heading = document.createElement('b');
    const detail = document.createElement('small');
    number.textContent = String(index + 1).padStart(2, '0');
    heading.textContent = label;
    detail.textContent = text;
    copy.append(heading, detail);
    article.append(number, copy);
    fragment.append(article);
  });
  setupChecklist.replaceChildren(fragment);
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

  tipsGrid.replaceChildren(
    createTipCard('YOUR #1 TIP', room.tip[0], room.tip[1], true),
    createTipCard('LIGHT SHAPE', dynamicTitle, dynamicBody),
    createTipCard('CAMERA', 'Lens first', 'A quick wipe with a soft cloth removes the foggy phone glow immediately.'),
  );
}

function updateRecipe() {
  const room = rooms[state.room];
  const number = document.createElement('span');
  const wrapper = document.createElement('div');
  const title = document.createElement('strong');
  const body = document.createElement('p');
  number.className = 'recipe-number';
  number.textContent = '01';
  title.textContent = room.title;
  body.textContent = `${room.body} Place the key light ${positions[state.position].text}.`;
  wrapper.append(title, body);
  recipe.replaceChildren(number, wrapper);
}

let cameraGuideUpdate = () => {};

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
  updateReadiness();
  updateAssistant();
  buildSetupChecklist();
  updateRecipe();
  buildTips();
  cameraGuideUpdate();
}

function selectPosition(position) {
  state.position = position;
  document.querySelectorAll('.position-buttons button').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.position === position));
  });
  updateVisuals();
}

function copyLightPlan() {
  const steps = checklistItems().map(([label, text], index) => `${index + 1}. ${label}: ${text}`).join('\n');
  const plan = `Heartfirst — my private photo plan\nIdea: ${photoIntents[state.intent].title}\nMood: ${presets[state.preset].label}\nRoom: ${roomSelect.options[roomSelect.selectedIndex].text}\nLight: ${positions[state.position].text}\nExposure target: ${brightnessValue.value}\nLight color: ${warmthValue.value}\nDiffusion: ${softnessValue.value}\n\n${steps}\n\nOnly send when it has been clearly invited.`;
  navigator.clipboard.writeText(plan)
    .then(() => { copyStatus.textContent = 'Your light plan is copied.'; })
    .catch(() => { copyStatus.textContent = 'Copying is not available here. Take a screenshot of the recipe instead.'; });
}

let initialized = false;

export function initLightPlan(onCameraGuideUpdate) {
  if (initialized) return;
  initialized = true;
  cameraGuideUpdate = onCameraGuideUpdate;

  function applyPreset(presetName) {
    state.preset = presetName;
    const preset = presets[state.preset];
    document.querySelectorAll('.preset').forEach(item => {
      const active = item.dataset.preset === state.preset;
      item.classList.toggle('active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    scene.className = `scene preset-${state.preset}`;
    sceneLabel.textContent = preset.label;
    presetBadge.textContent = preset.badge;
    brightnessRange.value = preset.brightness;
    warmthRange.value = preset.warmth;
    softnessRange.value = preset.softness;
    selectPosition(preset.position);
  }

  document.querySelectorAll('.preset').forEach(button => button.addEventListener('click', () => applyPreset(button.dataset.preset)));

  document.querySelectorAll('[data-photo-intent]').forEach(button => button.addEventListener('click', () => {
    state.intent = button.dataset.photoIntent;
    document.querySelectorAll('[data-photo-intent]').forEach(item => {
      const active = item === button;
      item.classList.toggle('active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    applyPreset(photoIntents[state.intent].preset);
  }));

  document.querySelectorAll('.position-buttons button').forEach(button => {
    button.addEventListener('click', () => selectPosition(button.dataset.position));
  });
  [brightnessRange, warmthRange, softnessRange].forEach(input => input.addEventListener('input', updateVisuals));
  roomSelect.addEventListener('change', () => {
    state.room = roomSelect.value;
    updateVisuals();
  });
  copyButton.addEventListener('click', copyLightPlan);
  updateVisuals();
}
