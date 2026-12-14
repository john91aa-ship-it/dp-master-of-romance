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
  updateCameraGuide();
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
  const plan = `Heartfirst — my romantic lighting plan\nMood: ${presets[state.preset].label}\nRoom: ${roomSelect.options[roomSelect.selectedIndex].text}\nLight: ${positions[state.position].text}\nBrightness: ${brightnessValue.value}\nColor: ${warmthValue.value}\nSoftness: ${softnessValue.value}\n\n${rooms[state.room].title} ${rooms[state.room].body}\n\nOnly send when it has been clearly invited.`;
  try {
    await navigator.clipboard.writeText(plan);
    copyStatus.textContent = 'Your light plan is copied.';
  } catch {
    copyStatus.textContent = 'Copying is not available here. Take a screenshot of the recipe instead.';
  }
});

const flowIndicators = [...document.querySelectorAll('[data-flow-indicator]')];
const flowSections = [...document.querySelectorAll('[data-flow-section]')];
const cardStep = document.querySelector('#cardStep');
const lightStep = document.querySelector('#lightStep');
const pauseStep = document.querySelector('#pauseStep');
const continueToLightButton = document.querySelector('#continueToLightButton');
const continueToPauseButton = document.querySelector('#continueToPauseButton');
const continueToCameraButton = document.querySelector('#continueToCameraButton');
const pauseButton = document.querySelector('#pauseButton');
const pausePrompt = document.querySelector('#pausePrompt');
const pauseFill = document.querySelector('#pauseFill');
const pauseStatus = document.querySelector('#pauseStatus');
const cameraAdultCheck = document.querySelector('#cameraAdultCheck');
const cameraInviteCheck = document.querySelector('#cameraInviteCheck');
const cameraTomorrowCheck = document.querySelector('#cameraTomorrowCheck');
const reflectionChecks = [cameraAdultCheck, cameraInviteCheck, cameraTomorrowCheck];
const pausePrompts = [
  '“Was this photo clearly invited?”',
  '“Am I making this with care—not urgency?”',
  '“Would I still feel good about sending it tomorrow?”',
];
let pauseTimer = null;
let flowReady = false;

function setFlowStep(step) {
  flowIndicators.forEach((item, index) => {
    const itemStep = index + 1;
    item.classList.toggle('active', itemStep === step);
    item.classList.toggle('complete', itemStep < step);
    if (itemStep === step) item.setAttribute('aria-current', 'step');
    else item.removeAttribute('aria-current');
  });
  flowSections.forEach(section => {
    const sectionStep = Number(section.dataset.flowSection);
    section.classList.toggle('active', sectionStep === step);
    section.classList.toggle('complete', sectionStep < step);
    section.hidden = sectionStep > step;
  });
}

function updateReflectionConsent() {
  const ready = reflectionChecks.every(input => input.checked);
  if (flowReady || pauseTimer) return;
  pauseButton.disabled = !ready;
  pauseButton.textContent = ready ? 'Begin the 15-second pause' : 'Check all three points first';
  pauseStatus.textContent = ready ? 'Ready when you are. The photo and envelope reveal come next.' : 'Complete the heart check to begin.';
}

continueToLightButton.addEventListener('click', () => {
  setFlowStep(2);
  lightStep.scrollIntoView({ behavior: 'smooth', block: 'start' });
  window.setTimeout(() => brightnessRange.focus({ preventScroll: true }), 450);
});

continueToPauseButton.addEventListener('click', () => {
  setFlowStep(3);
  pauseStep.scrollIntoView({ behavior: 'smooth', block: 'start' });
  window.setTimeout(() => cameraAdultCheck.focus({ preventScroll: true }), 450);
});

pauseButton.addEventListener('click', () => {
  if (pauseTimer) return;
  let seconds = 15;
  reflectionChecks.forEach(input => { input.disabled = true; });
  pauseButton.disabled = true;
  pauseButton.textContent = 'Stay with the moment';
  pauseFill.style.width = '0%';
  pauseStatus.textContent = 'Breathe. Good intention does not need to rush.';
  pauseTimer = setInterval(() => {
    seconds -= 1;
    pauseFill.style.width = `${(15 - seconds) / 15 * 100}%`;
    pausePrompt.textContent = pausePrompts[Math.min(2, Math.floor((15 - seconds) / 5))];
    pauseStatus.textContent = `${seconds} seconds — no rush.`;
    if (seconds <= 0) {
      clearInterval(pauseTimer);
      pauseTimer = null;
      flowReady = true;
      updateShareAvailability();
      pausePrompt.textContent = '“Now make it honest, beautiful and wanted.”';
      pauseStatus.textContent = 'Pause complete. Sharing is now unlocked.';
      pauseButton.textContent = 'Pause complete ♥';
      continueToCameraButton.hidden = false;
    }
  }, 1000);
});

const startCameraButton = document.querySelector('#startCameraButton');
const cameraFileInput = document.querySelector('#cameraFileInput');
const recipientInput = document.querySelector('#recipientInput');
const senderInput = document.querySelector('#senderInput');
const messageInput = document.querySelector('#messageInput');
const ecardMessagePreview = document.querySelector('#ecardMessagePreview');
const ecardRecipientPreview = document.querySelector('#ecardRecipientPreview');
const ecardSenderPreview = document.querySelector('#ecardSenderPreview');
const cameraRecipientPreview = document.querySelector('#cameraRecipientPreview');
const cameraStatus = document.querySelector('#cameraStatus');
const cameraPlaceholder = document.querySelector('#cameraPlaceholder');
const cameraLive = document.querySelector('#cameraLive');
const cameraVideo = document.querySelector('#cameraVideo');
const capturedImage = document.querySelector('#capturedImage');
const cameraCanvas = document.querySelector('#cameraCanvas');
const ecardEnvelope = document.querySelector('#ecardEnvelope');
const envelopeRecipient = document.querySelector('#envelopeRecipient');
const openEcardButton = document.querySelector('#openEcardButton');
const animatedStamp = document.querySelector('#animatedStamp');
const placedEmoji = document.querySelector('#placedEmoji');
const emojiEditor = document.querySelector('#emojiEditor');
const privacyButtons = [...document.querySelectorAll('[data-privacy]')];
const emojiSizeRange = document.querySelector('#emojiSizeRange');
const emojiSizeValue = document.querySelector('#emojiSizeValue');
const maxCoverButton = document.querySelector('#maxCoverButton');
const editorStatus = document.querySelector('#editorStatus');
const undoPrivacyButton = document.querySelector('#undoPrivacyButton');
const clearPrivacyButton = document.querySelector('#clearPrivacyButton');
const editorRetakeButton = document.querySelector('#editorRetakeButton');
const sealEcardButton = document.querySelector('#sealEcardButton');
const cameraOverlay = document.querySelector('#cameraOverlay');
const liveControls = document.querySelector('#liveControls');
const captureControls = document.querySelector('#captureControls');
const switchCameraButton = document.querySelector('#switchCameraButton');
const captureButton = document.querySelector('#captureButton');
const closeCameraButton = document.querySelector('#closeCameraButton');
const closeCaptureButton = document.querySelector('#closeCaptureButton');
const retakeButton = document.querySelector('#retakeButton');
const editCardButton = document.querySelector('#editCardButton');
const downloadPhotoButton = document.querySelector('#downloadPhotoButton');
const unlockShareButton = document.querySelector('#unlockShareButton');
const sharePhotoButton = document.querySelector('#sharePhotoButton');
const cameraMood = document.querySelector('#cameraMood');
const cameraTemperature = document.querySelector('#cameraTemperature');
const cameraDirection = document.querySelector('#cameraDirection');
const cameraRecipeTitle = document.querySelector('#cameraRecipeTitle');
const cameraRecipeBody = document.querySelector('#cameraRecipeBody');
const cameraLiveStatus = document.querySelector('#cameraLiveStatus');
const cameraView = document.querySelector('#cameraView');

let cameraStream = null;
let facingMode = 'user';
let capturedDataUrl = null;
let captureSource = null;
let ecardOpened = false;
let basePhotoDataUrl = null;
let basePhotoWidth = 0;
let basePhotoHeight = 0;
let privacyElements = [];
let activePrivacyIndex = -1;
let privacyDrag = null;
let capturedFileName = 'heartfirst-private-card.jpg';
const POLICY_URL = 'https://john91aa-ship-it.github.io/dp-master-of-romance/fair-use.html';
const POLICY_DISPLAY = POLICY_URL.replace(/^https?:\/\//, '');

function currentRecipient() {
  return recipientInput.value.trim().replace(/\s+/g, ' ') || 'Someone special';
}

function currentSender() {
  return senderInput.value.trim().replace(/\s+/g, ' ') || 'Someone who cares';
}

function currentMessage() {
  return messageInput.value.trim().replace(/\s+/g, ' ') || 'Made slowly, with care, and just for you.';
}

function photoTimestamp() {
  return new Intl.DateTimeFormat('en-GB', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date());
}

function fitStampText(context, text, maxWidth) {
  if (context.measureText(text).width <= maxWidth) return text;
  let shortened = text;
  while (shortened.length > 1 && context.measureText(`${shortened}…`).width > maxWidth) {
    shortened = shortened.slice(0, -1);
  }
  return `${shortened}…`;
}

function wrapCardText(context, text, maxWidth, maxLines = 2) {
  const words = text.split(/\s+/);
  const lines = [];
  let line = '';
  words.forEach(word => {
    const candidate = line ? `${line} ${word}` : word;
    if (context.measureText(candidate).width <= maxWidth || !line) {
      line = candidate;
      return;
    }
    lines.push(line);
    line = word;
  });
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    const visible = lines.slice(0, maxLines);
    visible[maxLines - 1] = fitStampText(context, `${visible[maxLines - 1]} ${lines.slice(maxLines).join(' ')}`, maxWidth);
    return visible;
  }
  return lines;
}

function drawPhotoStamp(context, width, height) {
  const recipient = currentRecipient();
  const sender = currentSender();
  const message = currentMessage();
  const timestamp = photoTimestamp();
  const scale = Math.min(width, height * .9);
  const padding = Math.max(20, Math.round(scale * .032));
  const titleSize = Math.max(32, Math.round(scale * .052));
  const metaSize = Math.max(15, Math.round(scale * .022));
  const messageSize = Math.max(19, Math.round(scale * .03));
  const policySize = Math.max(11, Math.round(scale * .016));
  const headerSize = Math.max(11, Math.round(scale * .015));
  const messageLineHeight = messageSize * 1.28;
  const frameInset = Math.max(12, Math.round(scale * .018));
  const textLeft = frameInset + padding;
  const textRight = width - frameInset - padding;
  const contentWidth = textRight - textLeft;
  const policyY = height - frameInset - padding * .62;
  const detailsY = policyY - policySize - padding * .5;
  const namesY = detailsY - metaSize - padding * .55;
  const dividerY = namesY - metaSize - padding * .72;

  context.save();
  context.filter = 'none';
  context.globalCompositeOperation = 'source-over';
  context.strokeStyle = 'rgba(255, 218, 183, .8)';
  context.lineWidth = Math.max(2, Math.round(scale * .003));
  context.strokeRect(frameInset, frameInset, width - frameInset * 2, height - frameInset * 2);

  const cornerLength = Math.max(28, Math.round(scale * .065));
  context.strokeStyle = 'rgba(255, 255, 255, .5)';
  context.lineWidth = Math.max(1, Math.round(scale * .0015));
  [[frameInset, frameInset, 1, 1], [width - frameInset, frameInset, -1, 1], [frameInset, height - frameInset, 1, -1], [width - frameInset, height - frameInset, -1, -1]].forEach(([x, y, dx, dy]) => {
    context.beginPath();
    context.moveTo(x, y + dy * cornerLength);
    context.lineTo(x, y);
    context.lineTo(x + dx * cornerLength, y);
    context.stroke();
  });

  context.font = `italic 500 ${messageSize}px Georgia, serif`;
  const messageLines = wrapCardText(context, message, contentWidth, 2);
  const messageLastY = dividerY - padding * .65;
  const messageFirstY = messageLastY - Math.max(0, messageLines.length - 1) * messageLineHeight;
  const titleY = messageFirstY - messageSize - padding * .62;
  const headerY = titleY - titleSize - padding * .48;
  const gradientStart = Math.max(height * .5, headerY - padding * 2.2);
  const vignette = context.createLinearGradient(0, gradientStart, 0, height);
  vignette.addColorStop(0, 'rgba(18, 9, 15, 0)');
  vignette.addColorStop(.36, 'rgba(18, 9, 15, .55)');
  vignette.addColorStop(1, 'rgba(14, 7, 12, .96)');
  context.fillStyle = vignette;
  context.fillRect(0, gradientStart, width, height - gradientStart);

  context.textAlign = 'left';
  context.textBaseline = 'alphabetic';
  context.fillStyle = '#ffb1bd';
  context.font = `900 ${headerSize}px system-ui, sans-serif`;
  context.fillText('PRIVATE PHOTO CARD  ·  HEARTFIRST', textLeft, headerY);

  context.fillStyle = '#ffe0bd';
  context.font = `700 ${titleSize}px Georgia, "Apple Color Emoji", "Segoe UI Emoji", serif`;
  context.shadowColor = 'rgba(255, 187, 157, .2)';
  context.shadowBlur = Math.max(8, scale * .018);
  context.fillText('From the heart ❤️', textLeft, titleY);
  context.shadowBlur = 0;

  context.fillStyle = '#fffaf5';
  context.font = `italic 500 ${messageSize}px Georgia, serif`;
  messageLines.forEach((line, index) => context.fillText(line, textLeft, messageFirstY + index * messageLineHeight));

  const divider = context.createLinearGradient(textLeft, 0, textRight, 0);
  divider.addColorStop(0, 'rgba(255, 208, 163, .75)');
  divider.addColorStop(.7, 'rgba(255, 208, 163, .18)');
  divider.addColorStop(1, 'rgba(255, 208, 163, 0)');
  context.fillStyle = divider;
  context.fillRect(textLeft, dividerY, contentWidth, Math.max(1, scale * .002));

  context.fillStyle = '#fffaf5';
  context.font = `800 ${metaSize}px system-ui, sans-serif`;
  context.textAlign = 'left';
  context.fillText(fitStampText(context, `For ${recipient}`, contentWidth * .46), textLeft, namesY);
  context.textAlign = 'right';
  context.fillText(fitStampText(context, `From ${sender}`, contentWidth * .46), textRight, namesY);

  context.fillStyle = '#d9cbd3';
  context.font = `500 ${metaSize}px system-ui, sans-serif`;
  context.textAlign = 'left';
  context.fillText(timestamp, textLeft, detailsY);

  context.fillStyle = '#f4d6a2';
  context.font = `600 ${policySize}px system-ui, sans-serif`;
  context.fillText(fitStampText(context, `FAIR USE  ·  ${POLICY_DISPLAY}`, contentWidth), textLeft, policyY);

  const sealRadius = Math.max(22, Math.round(scale * .042));
  const sealX = textRight - sealRadius;
  const sealY = headerY + titleSize * .65;
  context.beginPath();
  context.fillStyle = 'rgba(155, 54, 80, .94)';
  context.arc(sealX, sealY, sealRadius, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = 'rgba(255, 218, 183, .85)';
  context.lineWidth = Math.max(2, scale * .002);
  context.stroke();
  context.fillStyle = '#ffe0bd';
  context.font = `700 ${Math.round(sealRadius * .85)}px Georgia, serif`;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText('♥', sealX, sealY + sealRadius * .05);
  context.restore();

  const safeRecipient = recipient.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 28) || 'someone-special';
  capturedFileName = `heartfirst-card-for-${safeRecipient}.jpg`;
}

function loadImage(dataUrl) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.addEventListener('load', () => resolve(image), { once: true });
    image.addEventListener('error', reject, { once: true });
    image.src = dataUrl;
  });
}

function displayedPhotoBounds() {
  const width = capturedImage.clientWidth;
  const height = capturedImage.clientHeight;
  if (!width || !height || !basePhotoWidth || !basePhotoHeight) return { left: 0, top: 0, width, height };
  const imageRatio = basePhotoWidth / basePhotoHeight;
  const boxRatio = width / height;
  if (imageRatio > boxRatio) {
    const drawnHeight = width / imageRatio;
    return { left: 0, top: (height - drawnHeight) / 2, width, height: drawnHeight };
  }
  const drawnWidth = height * imageRatio;
  return { left: (width - drawnWidth) / 2, top: 0, width: drawnWidth, height };
}

function activePrivacyElement() {
  return privacyElements[activePrivacyIndex] || null;
}

function updatePrivacyControls() {
  const activeElement = activePrivacyElement();
  privacyButtons.forEach(button => {
    const active = Boolean(activeElement)
      && button.dataset.privacy === activeElement.type
      && (activeElement.type !== 'emoji' || button.dataset.value === activeElement.value);
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  undoPrivacyButton.disabled = privacyElements.length === 0;
  clearPrivacyButton.disabled = privacyElements.length === 0;
  emojiSizeRange.disabled = !activeElement;
  maxCoverButton.disabled = !activeElement || activeElement.type === 'emoji';
  if (activeElement) {
    emojiSizeRange.value = Math.round(activeElement.size * 100);
    emojiSizeValue.value = `${emojiSizeRange.value}%`;
  } else {
    emojiSizeRange.value = 22;
    emojiSizeValue.value = '—';
  }
}

function updatePrivacyPreview() {
  placedEmoji.replaceChildren();
  placedEmoji.hidden = privacyElements.length === 0 || emojiEditor.hidden;
  updatePrivacyControls();
  if (placedEmoji.hidden) return;
  const bounds = displayedPhotoBounds();
  privacyElements.forEach((element, index) => {
    const preview = document.createElement('span');
    const size = Math.max(42, bounds.width * element.size);
    preview.className = `privacy-preview ${element.type}${index === activePrivacyIndex ? ' active' : ''}`;
    preview.style.left = `${bounds.left + bounds.width * element.x}px`;
    preview.style.top = `${bounds.top + bounds.height * element.y}px`;
    preview.style.width = `${size}px`;
    preview.style.height = `${size}px`;
    if (element.type === 'emoji') {
      preview.textContent = element.value;
      preview.style.fontSize = `${size}px`;
    }
    placedEmoji.append(preview);
  });
}

function drawPixelLayer(context, basePhoto, element, width, height) {
  const diameter = Math.max(42, width * element.size);
  const radius = diameter / 2;
  const centerX = width * element.x;
  const centerY = height * element.y;
  const sourceX = Math.max(0, centerX - radius);
  const sourceY = Math.max(0, centerY - radius);
  const sourceWidth = Math.min(width - sourceX, diameter - Math.max(0, radius - centerX));
  const sourceHeight = Math.min(height - sourceY, diameter - Math.max(0, radius - centerY));
  const mosaic = document.createElement('canvas');
  mosaic.width = Math.max(4, Math.round(sourceWidth / 28));
  mosaic.height = Math.max(4, Math.round(sourceHeight / 28));
  const mosaicContext = mosaic.getContext('2d');
  mosaicContext.drawImage(basePhoto, sourceX, sourceY, sourceWidth, sourceHeight, 0, 0, mosaic.width, mosaic.height);
  context.save();
  context.beginPath();
  context.arc(centerX, centerY, radius, 0, Math.PI * 2);
  context.clip();
  context.imageSmoothingEnabled = false;
  context.drawImage(mosaic, sourceX, sourceY, sourceWidth, sourceHeight);
  context.restore();
}

function drawPrivacyEdits(context, basePhoto, width, height) {
  privacyElements.filter(element => element.type !== 'emoji').forEach(element => {
    const size = Math.max(42, width * element.size);
    const x = width * element.x;
    const y = height * element.y;
    if (element.type === 'pixel') {
      drawPixelLayer(context, basePhoto, element, width, height);
      return;
    }
    context.save();
    context.beginPath();
    context.arc(x, y, size / 2, 0, Math.PI * 2);
    context.clip();
    context.filter = `blur(${Math.max(34, width * .055)}px) saturate(.45)`;
    context.drawImage(basePhoto, 0, 0, width, height);
    context.filter = 'none';
    context.fillStyle = 'rgba(24, 13, 22, .22)';
    context.fillRect(0, 0, width, height);
    context.restore();
  });

  privacyElements.filter(element => element.type === 'emoji').forEach(element => {
    const size = Math.max(42, width * element.size);
    const x = width * element.x;
    const y = height * element.y;
    context.save();
    context.filter = 'none';
    context.globalCompositeOperation = 'source-over';
    context.beginPath();
    context.arc(x, y, size * .5, 0, Math.PI * 2);
    context.fillStyle = 'rgba(20, 12, 18, .2)';
    context.fill();
    context.font = `${size}px "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(element.value, x, y + size * .04);
    context.restore();
  });
}

function resetPrivacyEditor() {
  privacyElements = [];
  activePrivacyIndex = -1;
  privacyDrag = null;
  updatePrivacyPreview();
}

function startEmojiEditor(resetLayers = true) {
  ecardOpened = false;
  capturedDataUrl = null;
  capturedImage.src = basePhotoDataUrl;
  capturedImage.hidden = false;
  cameraVideo.hidden = true;
  cameraOverlay.hidden = true;
  liveControls.hidden = true;
  captureControls.hidden = true;
  ecardEnvelope.hidden = true;
  ecardEnvelope.classList.remove('opening');
  animatedStamp.hidden = true;
  animatedStamp.classList.remove('play');
  emojiEditor.hidden = false;
  cameraLive.classList.add('editing');
  if (resetLayers) resetPrivacyEditor();
  else updatePrivacyPreview();
  setCameraStatus('Choose a layer, then drag it anywhere on the photo. The card finish is added afterwards.');
  window.requestAnimationFrame(updatePrivacyPreview);
}

async function sealEcard() {
  if (!basePhotoDataUrl) return;
  sealEcardButton.disabled = true;
  setCameraStatus('Finishing your private Heartfirst card…');
  try {
    const basePhoto = await loadImage(basePhotoDataUrl);
    cameraCanvas.width = basePhotoWidth;
    cameraCanvas.height = basePhotoHeight;
    const context = cameraCanvas.getContext('2d');
    context.drawImage(basePhoto, 0, 0, basePhotoWidth, basePhotoHeight);
    drawPrivacyEdits(context, basePhoto, basePhotoWidth, basePhotoHeight);
    drawPhotoStamp(context, basePhotoWidth, basePhotoHeight);
    capturedDataUrl = cameraCanvas.toDataURL('image/jpeg', .92);
    capturedImage.src = capturedDataUrl;
    emojiEditor.hidden = true;
    placedEmoji.hidden = true;
    cameraLive.classList.remove('editing');
    showEnvelopeReveal();
  } catch {
    setCameraStatus('The e-card could not be sealed. Try the photo again.');
  } finally {
    sealEcardButton.disabled = false;
  }
}

function setCameraStatus(message) {
  cameraStatus.textContent = message;
  cameraLiveStatus.textContent = message;
  editorStatus.textContent = message;
}

function updateShareAvailability() {
  sharePhotoButton.disabled = !flowReady || !ecardOpened;
  unlockShareButton.hidden = flowReady;
  if (capturedDataUrl) {
    if (!ecardOpened) setCameraStatus('Your e-card is sealed. Open the envelope to review it.');
    else setCameraStatus(flowReady
      ? 'The envelope is open. You can now download or share this e-card.'
      : 'E-card ready. Complete the 15-second wait before sharing.');
  }
}

function playStampAnimation() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  animatedStamp.hidden = false;
  animatedStamp.classList.remove('play');
  void animatedStamp.offsetWidth;
  animatedStamp.classList.add('play');
}

animatedStamp.addEventListener('animationend', event => {
  if (event.animationName !== 'stamp-arrive') return;
  animatedStamp.hidden = true;
  animatedStamp.classList.remove('play');
});

function finishEcardReveal() {
  ecardOpened = true;
  ecardEnvelope.hidden = true;
  ecardEnvelope.classList.remove('opening');
  captureControls.hidden = false;
  playStampAnimation();
  updateShareAvailability();
}

function showEnvelopeReveal() {
  ecardOpened = false;
  envelopeRecipient.textContent = currentRecipient();
  ecardEnvelope.classList.remove('opening');
  ecardEnvelope.hidden = false;
  captureControls.hidden = true;
  updateShareAvailability();
}

openEcardButton.addEventListener('click', () => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    finishEcardReveal();
    return;
  }
  ecardEnvelope.classList.add('opening');
  openEcardButton.disabled = true;
});

ecardEnvelope.addEventListener('animationend', event => {
  if (event.animationName !== 'envelope-scene-away') return;
  openEcardButton.disabled = false;
  finishEcardReveal();
});

function openCameraStudio() {
  setFlowStep(1);
  cardStep.scrollIntoView({ behavior: 'smooth', block: 'start' });
  window.setTimeout(() => recipientInput.focus({ preventScroll: true }), 450);
}

function updateCameraGuide() {
  if (!cameraLive) return;
  const warmth = Number(warmthRange.value);
  const brightness = Number(brightnessRange.value);
  cameraLive.style.setProperty('--camera-guide-x', positions[state.position].x);
  cameraLive.style.setProperty('--camera-light-color', kelvinToRgb(warmth));
  cameraMood.textContent = presets[state.preset].label;
  cameraTemperature.textContent = `${warmth}K`;
  cameraDirection.textContent = positions[state.position].text.replace(/^./, letter => letter.toUpperCase());
  cameraRecipeTitle.textContent = rooms[state.room].title;
  cameraRecipeBody.textContent = `${rooms[state.room].body} Place the key light ${positions[state.position].text}.`;
  cameraVideo.style.filter = `brightness(${Math.max(.78, 1 + brightness / 55)}) saturate(1.03)`;
}

function stopCamera() {
  if (cameraStream) {
    cameraStream.getTracks().forEach(track => track.stop());
    cameraStream = null;
  }
  cameraVideo.srcObject = null;
}

async function openCamera() {
  if (!navigator.mediaDevices?.getUserMedia) {
    setCameraStatus('Live camera is unavailable here. Use “phone camera / choose photo” instead.');
    return;
  }

  stopCamera();
  setCameraStatus('Opening the private camera…');
  try {
    try {
      cameraStream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          facingMode: { ideal: facingMode },
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
      });
    } catch (preferredError) {
      if (preferredError.name === 'NotAllowedError' || preferredError.name === 'SecurityError') throw preferredError;
      cameraStream = await navigator.mediaDevices.getUserMedia({ audio: false, video: true });
    }
    cameraVideo.srcObject = cameraStream;
    if (cameraVideo.readyState < 1) {
      await new Promise(resolve => {
        const timer = window.setTimeout(resolve, 3000);
        cameraVideo.addEventListener('loadedmetadata', () => {
          window.clearTimeout(timer);
          resolve();
        }, { once: true });
      });
    }
    await cameraVideo.play();
    cameraPlaceholder.hidden = true;
    cameraLive.hidden = false;
    document.body.classList.add('camera-active');
    cameraLive.classList.toggle('mirror', facingMode === 'user');
    cameraVideo.hidden = false;
    capturedImage.hidden = true;
    emojiEditor.hidden = true;
    placedEmoji.hidden = true;
    cameraLive.classList.remove('editing');
    ecardEnvelope.hidden = true;
    ecardEnvelope.classList.remove('opening');
    ecardOpened = false;
    animatedStamp.hidden = true;
    animatedStamp.classList.remove('play');
    cameraOverlay.hidden = false;
    liveControls.hidden = false;
    captureControls.hidden = true;
    capturedDataUrl = null;
    basePhotoDataUrl = null;
    basePhotoWidth = 0;
    basePhotoHeight = 0;
    captureSource = null;
    updateCameraGuide();
    setCameraStatus('Live and local. Use the glowing marker to place your key light.');
  } catch (error) {
    stopCamera();
    setCameraStatus(error.name === 'NotAllowedError'
      ? 'Permission was not granted. Use “phone camera / choose photo” or enable camera access.'
      : 'The live camera could not open. Use “phone camera / choose photo” instead.');
  }
}

function takePhoto() {
  if (!cameraStream || !cameraVideo.videoWidth) {
    setCameraStatus('The camera image is not ready yet. Wait a moment and try again.');
    return;
  }
  const width = cameraVideo.videoWidth;
  const height = cameraVideo.videoHeight;
  cameraCanvas.width = width;
  cameraCanvas.height = height;
  const cameraContext = cameraCanvas.getContext('2d');
  cameraContext.save();
  if (facingMode === 'user') {
    cameraContext.translate(width, 0);
    cameraContext.scale(-1, 1);
  }
  const brightness = Number(brightnessRange.value);
  cameraContext.filter = `brightness(${Math.max(.78, 1 + brightness / 55)}) saturate(1.03)`;
  cameraContext.drawImage(cameraVideo, 0, 0, width, height);
  cameraContext.restore();

  const warmth = Number(warmthRange.value);
  cameraContext.save();
  cameraContext.globalCompositeOperation = 'soft-light';
  cameraContext.fillStyle = `rgba(${kelvinToRgb(warmth)}, .07)`;
  cameraContext.fillRect(0, 0, width, height);
  cameraContext.restore();

  basePhotoDataUrl = cameraCanvas.toDataURL('image/jpeg', .92);
  basePhotoWidth = width;
  basePhotoHeight = height;
  captureSource = 'live';
  startEmojiEditor();
  setFlowStep(4);
}

function readPhotoFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener('load', () => resolve(reader.result), { once: true });
    reader.addEventListener('error', () => reject(reader.error), { once: true });
    reader.readAsDataURL(file);
  });
}

async function loadPhotoFile(file) {
  if (!file || !file.type.startsWith('image/')) {
    setCameraStatus('Choose an image file to continue.');
    return;
  }

  try {
    const dataUrl = await readPhotoFile(file);
    const sourceImage = await loadImage(dataUrl);
    stopCamera();
    const maxDimension = 2400;
    const scale = Math.min(1, maxDimension / Math.max(sourceImage.naturalWidth, sourceImage.naturalHeight));
    const width = Math.max(1, Math.round(sourceImage.naturalWidth * scale));
    const height = Math.max(1, Math.round(sourceImage.naturalHeight * scale));
    cameraCanvas.width = width;
    cameraCanvas.height = height;
    const cameraContext = cameraCanvas.getContext('2d');
    cameraContext.drawImage(sourceImage, 0, 0, width, height);
    basePhotoDataUrl = cameraCanvas.toDataURL('image/jpeg', .92);
    basePhotoWidth = width;
    basePhotoHeight = height;
    captureSource = 'file';
    startEmojiEditor();
    cameraPlaceholder.hidden = true;
    cameraLive.hidden = false;
    document.body.classList.add('camera-active');
    setFlowStep(4);
  } catch {
    setCameraStatus('That photo could not be opened. Please choose another one.');
  }
}

function retakePhoto() {
  privacyDrag = null;
  const usedPhoneCamera = captureSource === 'file';
  if (usedPhoneCamera) {
    closeCamera();
    cameraFileInput.click();
    return;
  }
  capturedImage.hidden = true;
  emojiEditor.hidden = true;
  placedEmoji.hidden = true;
  cameraLive.classList.remove('editing');
  ecardEnvelope.hidden = true;
  ecardEnvelope.classList.remove('opening');
  ecardOpened = false;
  animatedStamp.hidden = true;
  animatedStamp.classList.remove('play');
  capturedImage.removeAttribute('src');
  cameraVideo.hidden = false;
  cameraOverlay.hidden = false;
  liveControls.hidden = false;
  captureControls.hidden = true;
  capturedDataUrl = null;
  basePhotoDataUrl = null;
  basePhotoWidth = 0;
  basePhotoHeight = 0;
  captureSource = null;
  setCameraStatus('Live and local. Take your time.');
}

function closeCamera() {
  stopCamera();
  privacyDrag = null;
  document.body.classList.remove('camera-active');
  capturedDataUrl = null;
  basePhotoDataUrl = null;
  basePhotoWidth = 0;
  basePhotoHeight = 0;
  captureSource = null;
  capturedFileName = 'heartfirst-private-card.jpg';
  cameraFileInput.value = '';
  capturedImage.hidden = true;
  emojiEditor.hidden = true;
  placedEmoji.hidden = true;
  cameraLive.classList.remove('editing');
  ecardEnvelope.hidden = true;
  ecardEnvelope.classList.remove('opening');
  ecardOpened = false;
  animatedStamp.hidden = true;
  animatedStamp.classList.remove('play');
  capturedImage.removeAttribute('src');
  cameraLive.hidden = true;
  cameraPlaceholder.hidden = false;
  cameraCanvas.width = 0;
  cameraCanvas.height = 0;
  setCameraStatus('Camera closed. Nothing was saved by the app.');
}

async function sharePhoto() {
  if (!capturedDataUrl) return;
  if (!flowReady) {
    setCameraStatus('Complete the 15-second wait in step 3 before sharing.');
    return;
  }
  if (!ecardOpened) {
    setCameraStatus('Open the envelope and review the e-card before sharing.');
    return;
  }

  try {
    const blob = await (await fetch(capturedDataUrl)).blob();
    const file = new File([blob], capturedFileName, { type: 'image/jpeg' });
    const shareData = {
      files: [file],
      title: 'A private Heartfirst card',
      text: `From the heart ❤️ — ${currentMessage()} For ${currentRecipient()}, from ${currentSender()}. Policy: ${POLICY_URL}`,
    };

    if (navigator.share && (!navigator.canShare || navigator.canShare(shareData))) {
      await navigator.share(shareData);
      setCameraStatus('Share sheet opened. You choose where it goes.');
      return;
    }

    const link = document.createElement('a');
    link.href = capturedDataUrl;
    link.download = file.name;
    link.click();
      setCameraStatus('Direct sharing is unavailable here, so the e-card was downloaded.');
  } catch (error) {
    if (error.name !== 'AbortError') {
      setCameraStatus('Sharing did not work. You can still download the e-card.');
    }
  }
}

reflectionChecks.forEach(input => input.addEventListener('change', updateReflectionConsent));
document.querySelectorAll('[data-camera-entry]').forEach(button => button.addEventListener('click', openCameraStudio));
document.querySelectorAll('[data-camera-jump]').forEach(button => button.addEventListener('click', openCameraStudio));
continueToCameraButton.addEventListener('click', () => {
  setFlowStep(4);
  cameraView.scrollIntoView({ behavior: 'smooth', block: 'start' });
  if (capturedDataUrl) document.body.classList.add('camera-active');
  window.setTimeout(() => cameraFileInput.focus({ preventScroll: true }), 450);
});
startCameraButton.addEventListener('click', openCamera);
cameraFileInput.addEventListener('change', () => loadPhotoFile(cameraFileInput.files?.[0]));
recipientInput.addEventListener('input', () => {
  cameraRecipientPreview.textContent = `For: ${currentRecipient()}`;
  ecardRecipientPreview.textContent = `For: ${currentRecipient()}`;
  envelopeRecipient.textContent = currentRecipient();
});
senderInput.addEventListener('input', () => {
  ecardSenderPreview.textContent = `From: ${currentSender()}`;
});
messageInput.addEventListener('input', () => {
  ecardMessagePreview.textContent = currentMessage();
});
privacyButtons.forEach(button => button.addEventListener('click', () => {
  const element = {
    type: button.dataset.privacy,
    value: button.dataset.value || '',
    x: .5,
    y: .5,
    size: button.dataset.privacy === 'emoji' ? .22 : .32,
  };
  privacyElements.push(element);
  activePrivacyIndex = privacyElements.length - 1;
  updatePrivacyPreview();
  setCameraStatus(`${element.type === 'emoji' ? 'Emoji' : element.type === 'blur' ? 'Blur' : 'Pixel layer'} added. Drag it on the photo; tap a layer to select it.`);
}));

function clampPrivacyElement(element) {
  if (element.type !== 'emoji') {
    element.x = Math.min(1, Math.max(0, element.x));
    element.y = Math.min(1, Math.max(0, element.y));
    return;
  }
  const horizontalEdge = Math.min(.48, element.size / 2);
  const bounds = displayedPhotoBounds();
  const verticalSize = bounds.height ? element.size * bounds.width / bounds.height : element.size;
  const verticalEdge = Math.min(.48, verticalSize / 2);
  element.x = Math.min(1 - horizontalEdge, Math.max(horizontalEdge, element.x));
  element.y = Math.min(1 - verticalEdge, Math.max(verticalEdge, element.y));
}

function privacyPointerPosition(event) {
  const imageRect = capturedImage.getBoundingClientRect();
  const bounds = displayedPhotoBounds();
  return {
    x: (event.clientX - imageRect.left - bounds.left) / bounds.width,
    y: (event.clientY - imageRect.top - bounds.top) / bounds.height,
    bounds,
  };
}

emojiSizeRange.addEventListener('input', () => {
  const activeElement = activePrivacyElement();
  if (!activeElement) return;
  activeElement.size = Number(emojiSizeRange.value) / 100;
  clampPrivacyElement(activeElement);
  emojiSizeValue.value = `${emojiSizeRange.value}%`;
  updatePrivacyPreview();
});
maxCoverButton.addEventListener('click', () => {
  const activeElement = activePrivacyElement();
  if (!activeElement || activeElement.type === 'emoji') return;
  activeElement.size = .9;
  activeElement.x = .5;
  activeElement.y = .5;
  clampPrivacyElement(activeElement);
  updatePrivacyPreview();
  setCameraStatus(`Maximum ${activeElement.type} coverage applied. Drag it to any edge or corner.`);
});
capturedImage.addEventListener('pointerdown', event => {
  if (emojiEditor.hidden || !privacyElements.length) return;
  event.preventDefault();
  const point = privacyPointerPosition(event);
  let selectedIndex = -1;
  for (let index = privacyElements.length - 1; index >= 0; index -= 1) {
    const element = privacyElements[index];
    const distance = Math.hypot((point.x - element.x) * point.bounds.width, (point.y - element.y) * point.bounds.height);
    if (distance <= point.bounds.width * element.size * .58) {
      selectedIndex = index;
      break;
    }
  }
  if (selectedIndex >= 0) activePrivacyIndex = selectedIndex;
  const activeElement = activePrivacyElement();
  if (selectedIndex < 0) {
    activeElement.x = point.x;
    activeElement.y = point.y;
    clampPrivacyElement(activeElement);
  }
  privacyDrag = {
    pointerId: event.pointerId,
    offsetX: selectedIndex >= 0 ? point.x - activeElement.x : 0,
    offsetY: selectedIndex >= 0 ? point.y - activeElement.y : 0,
  };
  capturedImage.setPointerCapture?.(event.pointerId);
  updatePrivacyPreview();
  setCameraStatus('Layer selected. Drag to move it, then use the size slider below.');
});
capturedImage.addEventListener('pointermove', event => {
  if (!privacyDrag || privacyDrag.pointerId !== event.pointerId) return;
  event.preventDefault();
  const point = privacyPointerPosition(event);
  const activeElement = activePrivacyElement();
  activeElement.x = point.x - privacyDrag.offsetX;
  activeElement.y = point.y - privacyDrag.offsetY;
  clampPrivacyElement(activeElement);
  updatePrivacyPreview();
});
capturedImage.addEventListener('pointerup', event => {
  if (!privacyDrag || privacyDrag.pointerId !== event.pointerId) return;
  capturedImage.releasePointerCapture?.(event.pointerId);
  privacyDrag = null;
  setCameraStatus('Position saved. Add another layer or make the e-card.');
});
capturedImage.addEventListener('pointercancel', () => {
  privacyDrag = null;
});
undoPrivacyButton.addEventListener('click', () => {
  privacyElements.pop();
  activePrivacyIndex = privacyElements.length - 1;
  updatePrivacyPreview();
  setCameraStatus(privacyElements.length ? 'Last layer removed.' : 'All privacy layers removed.');
});
clearPrivacyButton.addEventListener('click', () => {
  privacyElements = [];
  activePrivacyIndex = -1;
  updatePrivacyPreview();
  setCameraStatus('All privacy layers removed.');
});
window.addEventListener('resize', updatePrivacyPreview);
switchCameraButton.addEventListener('click', async () => {
  facingMode = facingMode === 'user' ? 'environment' : 'user';
  await openCamera();
});
captureButton.addEventListener('click', takePhoto);
editorRetakeButton.addEventListener('click', retakePhoto);
sealEcardButton.addEventListener('click', sealEcard);
retakeButton.addEventListener('click', retakePhoto);
editCardButton.addEventListener('click', () => startEmojiEditor(false));
closeCameraButton.addEventListener('click', closeCamera);
closeCaptureButton.addEventListener('click', closeCamera);
unlockShareButton.addEventListener('click', () => {
  document.body.classList.remove('camera-active');
  setFlowStep(3);
  pauseStep.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const firstUnchecked = reflectionChecks.find(input => !input.checked);
  window.setTimeout(() => (firstUnchecked || pauseButton).focus({ preventScroll: true }), 450);
});
sharePhotoButton.addEventListener('click', sharePhoto);
downloadPhotoButton.addEventListener('click', () => {
  if (!capturedDataUrl) return;
  const link = document.createElement('a');
  link.href = capturedDataUrl;
  link.download = capturedFileName;
  link.click();
  setCameraStatus('Downloaded to your device.');
});
window.addEventListener('beforeunload', stopCamera);

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}

setFlowStep(1);
updateShareAvailability();
updateReflectionConsent();
updateVisuals();
