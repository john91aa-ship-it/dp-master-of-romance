import {
  brightnessRange,
  initLightPlan,
  kelvinToRgb,
  positions,
  presets,
  rooms,
  state,
  warmthRange,
} from './js/light-plan.js?v=24';
import { drawPhotoCard, POLICY_URL } from './js/card-renderer.js?v=24';
import { clampPrivacyElement as clampLayerToBounds, drawPrivacyEdits } from './js/privacy-tools.js?v=24';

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
const exposureMeter = document.querySelector('#exposureMeter');
const exposureLabel = document.querySelector('#exposureLabel');
const exposureHint = document.querySelector('#exposureHint');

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
let capturedFileName = 'ethical-dick-pic-guide.jpg';
let exposureTimer = null;
const exposureCanvas = document.createElement('canvas');
exposureCanvas.width = 32;
exposureCanvas.height = 32;
const exposureContext = exposureCanvas.getContext('2d', { willReadFrequently: true });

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
  setCameraStatus('Choose a privacy layer, then drag it anywhere on the photo. The optional card finish comes afterwards.');
  window.requestAnimationFrame(updatePrivacyPreview);
}

async function sealEcard() {
  if (!basePhotoDataUrl) return;
  sealEcardButton.disabled = true;
  setCameraStatus('Finishing the optional private e-card…');
  try {
    const basePhoto = await loadImage(basePhotoDataUrl);
    cameraCanvas.width = basePhotoWidth;
    cameraCanvas.height = basePhotoHeight;
    const context = cameraCanvas.getContext('2d');
    context.drawImage(basePhoto, 0, 0, basePhotoWidth, basePhotoHeight);
    drawPrivacyEdits(context, basePhoto, privacyElements, basePhotoWidth, basePhotoHeight);
    capturedFileName = drawPhotoCard(context, basePhotoWidth, basePhotoHeight, {
      recipient: currentRecipient(),
      sender: currentSender(),
      message: currentMessage(),
      timestamp: photoTimestamp(),
    });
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
  cameraRecipeBody.textContent = `${rooms[state.room].body} Put the light ${positions[state.position].text}.`;
  cameraVideo.style.filter = `brightness(${Math.max(.78, 1 + brightness / 55)}) saturate(1.03)`;
}

function showExposureState(stateName, label, hint) {
  exposureMeter.className = `exposure-meter ${stateName}`;
  exposureLabel.textContent = label;
  exposureHint.textContent = hint;
}

function updateExposureMeter() {
  if (!cameraStream || cameraVideo.readyState < 2 || !cameraVideo.videoWidth || !exposureContext) return;
  const width = cameraVideo.videoWidth;
  const height = cameraVideo.videoHeight;
  const sampleWidth = width * .42;
  const sampleHeight = height * .42;
  exposureContext.drawImage(
    cameraVideo,
    (width - sampleWidth) / 2,
    (height - sampleHeight) / 2,
    sampleWidth,
    sampleHeight,
    0,
    0,
    exposureCanvas.width,
    exposureCanvas.height,
  );
  const pixels = exposureContext.getImageData(0, 0, exposureCanvas.width, exposureCanvas.height).data;
  let total = 0;
  let clippedHighlights = 0;
  for (let index = 0; index < pixels.length; index += 4) {
    const luminance = pixels[index] * .2126 + pixels[index + 1] * .7152 + pixels[index + 2] * .0722;
    total += luminance;
    if (luminance > 238) clippedHighlights += 1;
  }
  const pixelCount = pixels.length / 4;
  const average = total / pixelCount;
  const highlightRatio = clippedHighlights / pixelCount;
  if (average < 62) {
    showExposureState('too-dark', 'TOO DARK', 'Move the light closer to the subject.');
  } else if (average > 196 || highlightRatio > .16) {
    showExposureState('too-bright', 'TOO BRIGHT', 'Step away from the light until detail returns.');
  } else {
    showExposureState('balanced', 'LIGHT BALANCED', 'Good detail in the centre of the frame.');
  }
}

function stopExposureMeter() {
  if (exposureTimer) window.clearInterval(exposureTimer);
  exposureTimer = null;
  showExposureState('checking', 'Checking light…', 'Keep the subject inside the center grid.');
}

function startExposureMeter() {
  stopExposureMeter();
  updateExposureMeter();
  exposureTimer = window.setInterval(updateExposureMeter, 500);
}

function stopCamera() {
  stopExposureMeter();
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
    startExposureMeter();
    setCameraStatus('Live and local. The glowing marker shows where to put the light.');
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
  stopExposureMeter();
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
  startExposureMeter();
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
  capturedFileName = 'ethical-dick-pic-guide.jpg';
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
    const [metadata, encoded] = capturedDataUrl.split(',');
    const mimeType = metadata.match(/^data:([^;]+)/)?.[1] || 'image/jpeg';
    const bytes = Uint8Array.from(atob(encoded), character => character.charCodeAt(0));
    const blob = new Blob([bytes], { type: mimeType });
    const file = new File([blob], capturedFileName, { type: mimeType });
    const shareData = {
      files: [file],
      title: 'A private card from The Ethical Dick Pic Guide',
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

function constrainPrivacyElement(element) {
  clampLayerToBounds(element, displayedPhotoBounds());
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
  constrainPrivacyElement(activeElement);
  emojiSizeValue.value = `${emojiSizeRange.value}%`;
  updatePrivacyPreview();
});
maxCoverButton.addEventListener('click', () => {
  const activeElement = activePrivacyElement();
  if (!activeElement || activeElement.type === 'emoji') return;
  activeElement.size = .9;
  activeElement.x = .5;
  activeElement.y = .5;
  constrainPrivacyElement(activeElement);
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
    constrainPrivacyElement(activeElement);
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
  constrainPrivacyElement(activeElement);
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
initLightPlan(updateCameraGuide);
