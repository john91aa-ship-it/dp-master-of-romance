import { t, onLanguageChange } from './i18n.js?v=33';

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
const simplePlanNote = document.querySelector('#simplePlanNote');

export const presets = {
  soft: { label: 'Soft & tender', badge: 'TENDER', brightness: 3, warmth: 4200, softness: 82, position: 'left' },
  dramatic: { label: 'Film style contrast', badge: 'FILM', brightness: -4, warmth: 3800, softness: 38, position: 'right' },
  warm: { label: 'Candlelit & close', badge: 'CANDLE', brightness: -1, warmth: 3100, softness: 70, position: 'left' },
  clean: { label: 'Clear morning light', badge: 'DAWN', brightness: 6, warmth: 5200, softness: 62, position: 'front' },
};

export const rooms = {
  window: {
    title: 'Window setup selected.',
    body: 'Stand one arm’s length from the window and turn halfway toward it. Stay out of direct sunlight.',
    tip: ['Make the light larger', 'Hang a thin white curtain in front of the window. It softens shadows without extra equipment.'],
    note: 'You only need the window and your phone.',
  },
  lamp: {
    title: 'One lamp setup selected.',
    body: 'Point the lamp at a pale wall beside you. Use the glow on the wall instead of the bare bulb.',
    tip: ['Bounce, do not blast', 'A bare lamp creates hard shadows. Point it at a pale wall beside you instead.'],
    note: 'You only need one lamp, a pale wall and your phone.',
  },
  bathroom: {
    title: 'Mirror light setup selected.',
    body: 'Switch off the ceiling light. Stand a small step to one side of the mirror light.',
    tip: ['Lose the overhead light', 'Ceiling light creates hard shadows. Mirror light from the side is usually kinder.'],
    note: 'Use the mirror light only and check every reflection.',
  },
  night: {
    title: 'Second phone setup selected.',
    body: 'Open a plain white screen on the second phone and hold it one arm’s length to the side.',
    tip: ['Bring the screen closer', 'A nearby white screen creates softer light. Turn night mode off for a more neutral color.'],
    note: 'Use one white phone screen and switch coloured lights off.',
  },
};

export const positions = {
  left: { x: '15%', text: 'on the left side, slightly toward the subject' },
  front: { x: '50%', text: 'just behind the camera' },
  right: { x: '85%', text: 'on the right side, slightly toward the subject' },
  back: { x: '68%', text: 'behind the subject' },
};

const photoIntents = {
  romantic: {
    preset: 'soft',
    title: 'A warm, close crop',
    body: 'Use a relaxed angled view and leave a little breathing room around the subject.',
    privacy: 'Keep identifying details and the room outside the frame.',
    shot: 'Frame a close detail from a gentle angle; avoid a flat view from straight ahead.',
  },
  playful: {
    preset: 'warm',
    title: 'A playful, implied detail',
    body: 'Let a sheet, shirt or shadow do part of the storytelling instead of showing everything.',
    privacy: 'Plan one crop or emoji layer before you take the photo.',
    shot: 'Use an asymmetrical crop and let fabric or shadow create a playful reveal.',
  },
  mysterious: {
    preset: 'dramatic',
    title: 'A film style shape in shadow',
    body: 'Turn away from the light so it traces the shape while the side facing the camera stays subtle.',
    privacy: 'Check mirrors, tattoos, windows and reflections before shooting.',
    shot: 'Turn the subject halfway away from the light and keep the bright edge visible.',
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
    ['Put the light here', 'Use one window on your left or right. Do not stand in a direct beam of sun.'],
    ['Stand here', 'Stand about one arm’s length from the window and turn halfway toward it.'],
    ['Put the phone here', 'Keep the phone at the same height as the subject, just beside the window light.'],
  ],
  lamp: [
    ['Point the lamp at the wall', 'Choose a pale wall on your left or right. Never aim the bare lamp straight at the subject.'],
    ['Stand here', 'Switch the ceiling light off. Stand one large step from the bright patch on the wall.'],
    ['Put the phone here', 'Keep the phone at the same height as the subject, just beside the wall glow.'],
  ],
  bathroom: [
    ['Use one light', 'Switch the ceiling light off. Keep only the mirror light on.'],
    ['Stand here', 'Take one small step sideways so the mirror light comes from one side, not straight above.'],
    ['Check before shooting', 'Look at the mirror, taps and tiles. Move anything personal or reflective out of view.'],
  ],
  night: [
    ['Make a simple light', 'Open a plain white screen on a second phone. Switch other coloured lights off.'],
    ['Hold it here', 'Hold the white screen one arm’s length to the left or right of the subject.'],
    ['Put the camera here', 'Keep the camera at subject height. Move the white screen closer if the test photo looks too dark.'],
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
  labelElement.textContent = t(label);
  heading.textContent = t(title);
  copy.textContent = t(body);
  article.append(labelElement, heading, copy);
  return article;
}

function updateReadiness() {
  const brightness = Number(brightnessRange.value);
  const softness = Number(softnessRange.value);
  let label = 'READY';
  let message = 'The starting setup is ready';
  if (state.position === 'back') {
    label = 'ADD WHITE';
    message = 'Put a white towel on the camera side';
  } else if (state.position === 'front') {
    label = 'MOVE LIGHT';
    message = 'Move the light to the left or right side';
  } else if (softness < 50) {
    label = 'SOFTEN';
    message = 'Point the lamp at a pale wall first';
  } else if (brightness > 9) {
    label = 'LESS BRIGHT';
    message = 'Move out of direct light';
  } else if (brightness < -8) {
    label = 'MOVE CLOSER';
    message = 'Bring the light closer to the subject';
  }
  readinessBadge.textContent = t(label);
  readinessBadge.classList.toggle('tune', label !== 'READY');
  scoreText.textContent = t(message);
}

function updateAssistant() {
  const intent = photoIntents[state.intent];
  assistantTitle.textContent = t(intent.title);
  assistantBody.textContent = t(intent.body);
  assistantPrivacy.textContent = t('Privacy cue: {value}', { value: t(intent.privacy) });
}

function checklistItems() {
  return [
    ['Frame the photo', photoIntents[state.intent].shot],
    ...setupByRoom[state.room],
  ];
}

function buildSetupChecklist() {
  const fragment = document.createDocumentFragment();
  const icons = ['♡', '☀', '↔', '▣'];
  checklistItems().forEach(([label, text], index) => {
    const article = document.createElement('article');
    const number = document.createElement('span');
    const copy = document.createElement('div');
    const heading = document.createElement('b');
    const detail = document.createElement('small');
    number.textContent = icons[index] || '•';
    heading.textContent = t(label);
    detail.textContent = t(text);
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
  number.textContent = '✓';
  title.textContent = t('That is enough to start.');
  body.textContent = t('{roomTitle} Take one test photo. If it looks too dark, move the light closer; if it looks too bright, step away.', { roomTitle: t(room.title) });
  wrapper.append(title, body);
  recipe.replaceChildren(number, wrapper);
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
  simplePlanNote.textContent = t(rooms[state.room].note);
  updateReadiness();
  updateAssistant();
  buildSetupChecklist();
  updateRecipe();
  buildTips();
}

function selectPosition(position) {
  state.position = position;
  document.querySelectorAll('.position-buttons button').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.position === position));
  });
  updateVisuals();
}

function copyLightPlan() {
  const steps = checklistItems().map(([label, text], index) => `${index + 1}. ${t(label)}: ${t(text)}`).join('\n');
  const plan = `${t('Heartfirst Intimate Photo Guide: my setup')}\n${t('Idea')}: ${t(photoIntents[state.intent].title)}\n${t('What I have')}: ${t(roomSelect.options[roomSelect.selectedIndex].text)}\n\n${steps}\n\n${t('Take one test photo and check that detail is visible. Only send while consent is current, specific and freely given, and respect the agreed privacy and storage boundaries.')}`;
  navigator.clipboard.writeText(plan)
    .then(() => { copyStatus.textContent = 'Your light plan is copied.'; })
    .catch(() => { copyStatus.textContent = 'Copying is not available here. Take a screenshot of the recipe instead.'; });
}

let initialized = false;

export function initLightPlan() {
  if (initialized) return;
  initialized = true;

  function applyPreset(presetName) {
    state.preset = presetName;
    const preset = presets[state.preset];
    document.querySelectorAll('.preset').forEach(item => {
      const active = item.dataset.preset === state.preset;
      item.classList.toggle('active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    scene.className = `scene preset-${state.preset}`;
    sceneLabel.textContent = t(preset.label);
    presetBadge.textContent = t(preset.badge);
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
  onLanguageChange(updateVisuals);
  updateVisuals();
}
