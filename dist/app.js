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
  const plan = `DP Master of Romance — my romantic lighting plan\nMood: ${presets[state.preset].label}\nRoom: ${roomSelect.options[roomSelect.selectedIndex].text}\nLight: ${positions[state.position].text}\nBrightness: ${brightnessValue.value}\nColor: ${warmthValue.value}\nSoftness: ${softnessValue.value}\n\n${rooms[state.room].title} ${rooms[state.room].body}\n\nOnly send when it has been clearly invited.`;
  try {
    await navigator.clipboard.writeText(plan);
    copyStatus.textContent = 'Your light plan is copied.';
  } catch {
    copyStatus.textContent = 'Copying is not available here. Take a screenshot of the recipe instead.';
  }
});

const flowIndicators = [...document.querySelectorAll('[data-flow-indicator]')];
const flowSections = [...document.querySelectorAll('[data-flow-section]')];
const lightStep = document.querySelector('#lightStep');
const pauseStep = document.querySelector('#pauseStep');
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
  flowSections.forEach(section => section.classList.toggle('active', Number(section.dataset.flowSection) === step));
}

function updateReflectionConsent() {
  const ready = reflectionChecks.every(input => input.checked);
  if (flowReady || pauseTimer) return;
  pauseButton.disabled = !ready;
  pauseButton.textContent = ready ? 'Begin the 15-second pause' : 'Check all three points first';
  pauseStatus.textContent = ready ? 'Ready when you are. The camera comes next.' : 'Complete the heart check to begin.';
}

continueToPauseButton.addEventListener('click', () => {
  setFlowStep(2);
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
      setCameraReady(true);
      pausePrompt.textContent = '“Now make it honest, beautiful and wanted.”';
      pauseStatus.textContent = 'Pause complete. Your camera is unlocked.';
      pauseButton.textContent = 'Pause complete ♥';
      continueToCameraButton.hidden = false;
    }
  }, 1000);
});

const startCameraButton = document.querySelector('#startCameraButton');
const fallbackCameraButton = document.querySelector('#fallbackCameraButton');
const cameraFileInput = document.querySelector('#cameraFileInput');
const cameraStatus = document.querySelector('#cameraStatus');
const cameraPlaceholder = document.querySelector('#cameraPlaceholder');
const cameraLive = document.querySelector('#cameraLive');
const cameraVideo = document.querySelector('#cameraVideo');
const capturedImage = document.querySelector('#capturedImage');
const cameraCanvas = document.querySelector('#cameraCanvas');
const cameraOverlay = document.querySelector('#cameraOverlay');
const liveControls = document.querySelector('#liveControls');
const captureControls = document.querySelector('#captureControls');
const switchCameraButton = document.querySelector('#switchCameraButton');
const captureButton = document.querySelector('#captureButton');
const closeCameraButton = document.querySelector('#closeCameraButton');
const closeCaptureButton = document.querySelector('#closeCaptureButton');
const retakeButton = document.querySelector('#retakeButton');
const downloadPhotoButton = document.querySelector('#downloadPhotoButton');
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
let capturedFile = null;

function setCameraStatus(message) {
  cameraStatus.textContent = message;
  cameraLiveStatus.textContent = message;
}

function openCameraStudio() {
  setFlowStep(1);
  lightStep.scrollIntoView({ behavior: 'smooth', block: 'start' });
  window.setTimeout(() => continueToPauseButton.focus({ preventScroll: true }), 450);
}

function setCameraReady(ready) {
  startCameraButton.disabled = !ready;
  fallbackCameraButton.disabled = !ready;
  setCameraStatus(ready
    ? 'Unlocked. Take a photo with your phone, or use the live light overlay.'
    : 'Complete step 2 to unlock both camera options.');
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
  if (!flowReady) return;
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
    cameraLive.classList.toggle('mirror', facingMode === 'user');
    cameraVideo.hidden = false;
    capturedImage.hidden = true;
    cameraOverlay.hidden = false;
    liveControls.hidden = false;
    captureControls.hidden = true;
    capturedDataUrl = null;
    capturedFile = null;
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

  capturedDataUrl = cameraCanvas.toDataURL('image/jpeg', .92);
  capturedFile = null;
  capturedImage.src = capturedDataUrl;
  capturedImage.hidden = false;
  cameraVideo.hidden = true;
  cameraOverlay.hidden = true;
  liveControls.hidden = true;
  captureControls.hidden = false;
  setFlowStep(3);
  setCameraStatus('Looks good? Download it or open your device share sheet.');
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
    stopCamera();
    capturedFile = file;
    capturedDataUrl = dataUrl;
    capturedImage.src = dataUrl;
    capturedImage.hidden = false;
    cameraVideo.hidden = true;
    cameraOverlay.hidden = true;
    liveControls.hidden = true;
    captureControls.hidden = false;
    cameraPlaceholder.hidden = true;
    cameraLive.hidden = false;
    setFlowStep(3);
    setCameraStatus('Photo ready. Review it, then download or share when it feels right.');
  } catch {
    setCameraStatus('That photo could not be opened. Please choose another one.');
  }
}

function retakePhoto() {
  const usedPhoneCamera = Boolean(capturedFile) && !cameraStream;
  if (usedPhoneCamera) {
    closeCamera();
    cameraFileInput.click();
    return;
  }
  capturedImage.hidden = true;
  capturedImage.removeAttribute('src');
  cameraVideo.hidden = false;
  cameraOverlay.hidden = false;
  liveControls.hidden = false;
  captureControls.hidden = true;
  capturedDataUrl = null;
  capturedFile = null;
  setCameraStatus('Live and local. Take your time.');
}

function closeCamera() {
  stopCamera();
  capturedDataUrl = null;
  capturedFile = null;
  cameraFileInput.value = '';
  capturedImage.hidden = true;
  capturedImage.removeAttribute('src');
  cameraLive.hidden = true;
  cameraPlaceholder.hidden = false;
  cameraCanvas.width = 0;
  cameraCanvas.height = 0;
  setCameraStatus('Camera closed. Nothing was saved by the app.');
}

async function sharePhoto() {
  if (!capturedDataUrl) return;

  try {
    const blob = capturedFile || await (await fetch(capturedDataUrl)).blob();
    const file = capturedFile || new File([blob], 'dp-master-of-romance.jpg', { type: 'image/jpeg' });
    const shareData = {
      files: [file],
      title: 'DP Master of Romance',
      text: 'Made with care and a thoughtful light plan.',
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
    setCameraStatus('Direct sharing is unavailable here, so the photo was downloaded.');
  } catch (error) {
    if (error.name !== 'AbortError') {
      setCameraStatus('Sharing did not work. You can still download the photo.');
    }
  }
}

reflectionChecks.forEach(input => input.addEventListener('change', updateReflectionConsent));
document.querySelectorAll('[data-camera-entry]').forEach(button => button.addEventListener('click', openCameraStudio));
continueToCameraButton.addEventListener('click', () => {
  setFlowStep(3);
  cameraView.scrollIntoView({ behavior: 'smooth', block: 'start' });
  window.setTimeout(() => fallbackCameraButton.focus({ preventScroll: true }), 450);
});
startCameraButton.addEventListener('click', openCamera);
fallbackCameraButton.addEventListener('click', () => cameraFileInput.click());
cameraFileInput.addEventListener('change', () => loadPhotoFile(cameraFileInput.files?.[0]));
switchCameraButton.addEventListener('click', async () => {
  facingMode = facingMode === 'user' ? 'environment' : 'user';
  await openCamera();
});
captureButton.addEventListener('click', takePhoto);
retakeButton.addEventListener('click', retakePhoto);
closeCameraButton.addEventListener('click', closeCamera);
closeCaptureButton.addEventListener('click', closeCamera);
sharePhotoButton.addEventListener('click', sharePhoto);
downloadPhotoButton.addEventListener('click', () => {
  if (!capturedDataUrl) return;
  const link = document.createElement('a');
  link.href = capturedDataUrl;
  link.download = capturedFile?.name || 'dp-master-of-romance.jpg';
  link.click();
  setCameraStatus('Downloaded to your device.');
});
window.addEventListener('beforeunload', stopCamera);

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}

setFlowStep(1);
setCameraReady(false);
updateReflectionConsent();
updateVisuals();
