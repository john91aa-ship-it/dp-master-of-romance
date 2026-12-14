import { t, getLanguage, onLanguageChange } from './js/i18n.js?v=35';
import {
  initLightPlan,
  roomSelect,
} from './js/light-plan.js?v=35';
import { drawPhotoCard, POLICY_URL } from './js/card-renderer.js?v=35';
import { clampPrivacyElement as clampLayerToBounds, drawPrivacyEdits } from './js/privacy-tools.js?v=35';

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
const consentInputs = [...document.querySelectorAll('[data-consent-answer]')];
const consentGroups = ['consentAdult', 'consentInvite', 'consentBoundaries', 'consentMoment', 'consentChange', 'consentRisk'];
const consentFirstChoice = document.querySelector('#consentFirstChoice');
const consentReflection = document.querySelector('#consentReflection');
const consentDecisionStatus = document.querySelector('#consentDecisionStatus');
const pausePrompts = [
  '“Would this still feel respectful if nothing romantic followed?”',
  '“Have I left room for an easy no and a change of mind?”',
  '“Am I ready to protect this privacy after sharing?”',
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
  if (flowReady || pauseTimer) return;
  const answers = consentGroups.map(name => document.querySelector(`input[name="${name}"]:checked`));
  const allAnswered = answers.every(Boolean);
  const needsPause = answers.some(input => input?.value === 'pause');
  const reflectionReady = consentReflection.value.trim().length >= 16;
  const ready = allAnswered && !needsPause && reflectionReady;

  pauseButton.disabled = !ready;
  pauseButton.textContent = ready ? 'I choose to pause before deciding' : 'Complete the decision first';

  if (needsPause) {
    consentDecisionStatus.dataset.state = 'caution';
    consentDecisionStatus.textContent = 'Pause here. Uncertainty is a reason to talk, not to continue.';
    pauseStatus.textContent = 'The guide stays locked until every answer is clear.';
  } else if (!allAnswered) {
    consentDecisionStatus.dataset.state = 'neutral';
    consentDecisionStatus.textContent = 'Choose the honest answer to each question.';
    pauseStatus.textContent = 'Complete the decision to begin.';
  } else if (!reflectionReady) {
    consentDecisionStatus.dataset.state = 'neutral';
    consentDecisionStatus.textContent = 'Write one honest sentence about why sharing is good and safe for both of you.';
    pauseStatus.textContent = 'Your reflection needs at least sixteen characters.';
  } else {
    consentDecisionStatus.dataset.state = 'ready';
    consentDecisionStatus.textContent = 'Your answers are clear. Take the pause before you make a final choice.';
    pauseStatus.textContent = 'Ready when you are. Sharing will still remain your choice.';
  }
}

continueToLightButton.addEventListener('click', () => {
  setFlowStep(2);
  lightStep.scrollIntoView({ behavior: 'smooth', block: 'start' });
  window.setTimeout(() => roomSelect.focus({ preventScroll: true }), 450);
});

continueToPauseButton.addEventListener('click', () => {
  setFlowStep(3);
  pauseStep.scrollIntoView({ behavior: 'smooth', block: 'start' });
  window.setTimeout(() => consentFirstChoice.focus({ preventScroll: true }), 450);
});

pauseButton.addEventListener('click', () => {
  if (pauseTimer) return;
  let seconds = 15;
  consentInputs.forEach(input => { input.disabled = true; });
  consentReflection.disabled = true;
  pauseButton.disabled = true;
  pauseButton.textContent = 'Stay with your decision';
  pauseFill.style.width = '0%';
  pauseStatus.textContent = 'Breathe. A thoughtful choice does not need to rush.';
  pauseTimer = setInterval(() => {
    seconds -= 1;
    pauseFill.style.width = `${(15 - seconds) / 15 * 100}%`;
    pausePrompt.textContent = pausePrompts[Math.min(2, Math.floor((15 - seconds) / 5))];
    pauseStatus.textContent = t('{seconds} seconds. No rush.', { seconds });
    if (seconds <= 0) {
      clearInterval(pauseTimer);
      pauseTimer = null;
      flowReady = true;
      updateShareAvailability();
      pausePrompt.textContent = '“The pause is complete. You can still decide not to continue.”';
      pauseStatus.textContent = 'Pause complete. You may continue, and sharing remains your choice.';
      pauseButton.textContent = 'Pause complete ♥';
      continueToCameraButton.hidden = false;
    }
  }, 1000);
});

const cameraFileInput = document.querySelector('#cameraFileInput');
const recipientInput = document.querySelector('#recipientInput');
const senderInput = document.querySelector('#senderInput');
const messageInput = document.querySelector('#messageInput');
const ecardMessagePreview = document.querySelector('#ecardMessagePreview');
const ecardRecipientPreview = document.querySelector('#ecardRecipientPreview');
const ecardSenderPreview = document.querySelector('#ecardSenderPreview');
const copyConsentButton = document.querySelector('#copyConsentButton');
const consentCopyStatus = document.querySelector('#consentCopyStatus');
const cameraStatus = document.querySelector('#cameraStatus');
const cameraPlaceholder = document.querySelector('#cameraPlaceholder');
const cameraLive = document.querySelector('#cameraLive');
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
const savePhotoButton = document.querySelector('#savePhotoButton');
const sealEcardButton = document.querySelector('#sealEcardButton');
const captureControls = document.querySelector('#captureControls');
const closeCaptureButton = document.querySelector('#closeCaptureButton');
const retakeButton = document.querySelector('#retakeButton');
const editCardButton = document.querySelector('#editCardButton');
const downloadPhotoButton = document.querySelector('#downloadPhotoButton');
const unlockShareButton = document.querySelector('#unlockShareButton');
const sharePhotoButton = document.querySelector('#sharePhotoButton');
const cameraLiveStatus = document.querySelector('#cameraLiveStatus');
const cameraView = document.querySelector('#cameraView');
const preShareCheck = document.querySelector('#preShareCheck');
const identityPrivacyCheck = document.querySelector('#identityPrivacyCheck');
const recipientPrivacyCheck = document.querySelector('#recipientPrivacyCheck');
const invitationPrivacyCheck = document.querySelector('#invitationPrivacyCheck');
const senderSafetyCheck = document.querySelector('#senderSafetyCheck');
const finalPrivacyChecks = [identityPrivacyCheck, recipientPrivacyCheck, invitationPrivacyCheck, senderSafetyCheck];
const installAppButton = document.querySelector('#installAppButton');

let capturedDataUrl = null;
let ecardOpened = false;
let finishMode = null;
let basePhotoDataUrl = null;
let basePhotoWidth = 0;
let basePhotoHeight = 0;
let privacyElements = [];
let activePrivacyIndex = -1;
let privacyDrag = null;
let capturedFileName = 'heartfirst-intimate-photo.jpg';
let deferredInstallPrompt = null;

function currentRecipient() {
  return recipientInput.value.trim().replace(/\s+/g, ' ') || t('Someone special');
}

function currentSender() {
  return senderInput.value.trim().replace(/\s+/g, ' ') || t('Someone who cares');
}

function currentMessage() {
  return messageInput.value.trim().replace(/\s+/g, ' ') || t('Made slowly, with care, and just for you.');
}

function photoTimestamp() {
  return new Intl.DateTimeFormat(getLanguage() === 'nl' ? 'nl-NL' : 'en-GB', {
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
    emojiSizeRange.max = activeElement.type === 'emoji' ? 90 : 250;
    emojiSizeRange.value = Math.round(activeElement.size * 100);
    emojiSizeValue.value = `${emojiSizeRange.value}%`;
  } else {
    emojiSizeRange.max = 250;
    emojiSizeRange.value = 22;
    emojiSizeValue.value = 'None';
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
  finishMode = null;
  capturedDataUrl = null;
  capturedImage.src = basePhotoDataUrl;
  capturedImage.hidden = false;
  captureControls.hidden = true;
  preShareCheck.hidden = true;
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

function finalPrivacyReady() {
  return finalPrivacyChecks.every(input => input.checked);
}

function resetFinalPrivacyChecks() {
  finalPrivacyChecks.forEach(input => { input.checked = false; });
  preShareCheck.hidden = true;
}

function showFinishedPhoto() {
  emojiEditor.hidden = true;
  placedEmoji.hidden = true;
  cameraLive.classList.remove('editing');
  captureControls.hidden = false;
  preShareCheck.hidden = false;
  updateShareAvailability();
}

async function savePrivatePhoto() {
  if (!basePhotoDataUrl) return;
  savePhotoButton.disabled = true;
  setCameraStatus('Creating a fresh private JPEG without the original metadata…');
  try {
    const basePhoto = await loadImage(basePhotoDataUrl);
    cameraCanvas.width = basePhotoWidth;
    cameraCanvas.height = basePhotoHeight;
    const context = cameraCanvas.getContext('2d');
    context.drawImage(basePhoto, 0, 0, basePhotoWidth, basePhotoHeight);
    drawPrivacyEdits(context, basePhoto, privacyElements, basePhotoWidth, basePhotoHeight);
    capturedDataUrl = cameraCanvas.toDataURL('image/jpeg', .92);
    capturedFileName = 'heartfirst-private-photo.jpg';
    capturedImage.src = capturedDataUrl;
    finishMode = 'photo';
    ecardOpened = false;
    resetFinalPrivacyChecks();
    showFinishedPhoto();
  } catch {
    setCameraStatus('The private photo could not be finished. Try again.');
  } finally {
    savePhotoButton.disabled = false;
  }
}

async function sealEcard() {
  if (!basePhotoDataUrl) return;
  sealEcardButton.disabled = true;
  setCameraStatus('Finishing the optional private card…');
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
    finishMode = 'ecard';
    emojiEditor.hidden = true;
    placedEmoji.hidden = true;
    cameraLive.classList.remove('editing');
    showEnvelopeReveal();
  } catch {
    setCameraStatus('The card could not be sealed. Try the photo again.');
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
  const finishReady = finishMode === 'photo' || (finishMode === 'ecard' && ecardOpened);
  const privacyReady = finalPrivacyReady();
  sharePhotoButton.disabled = !flowReady || !finishReady || !privacyReady;
  unlockShareButton.hidden = flowReady;
  if (capturedDataUrl) {
    if (finishMode === 'ecard' && !ecardOpened) {
      setCameraStatus('Your card is sealed. Open the envelope to review it.');
    } else if (!privacyReady) {
      setCameraStatus('Photo ready. Complete the four final safety checks before sharing.');
    } else {
      setCameraStatus(flowReady
        ? 'Final checks complete. You can now download or share.'
        : 'Photo ready. Complete the 15 second wait before sharing.');
    }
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
  preShareCheck.hidden = false;
  playStampAnimation();
  updateShareAvailability();
}

function showEnvelopeReveal() {
  ecardOpened = false;
  resetFinalPrivacyChecks();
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
    startEmojiEditor();
    cameraPlaceholder.hidden = true;
    cameraLive.hidden = false;
    document.body.classList.add('camera-active');
    setFlowStep(4);
    setCameraStatus('Photo opened locally. Add privacy layers, then save a private photo or make an optional card.');
  } catch {
    setCameraStatus('That photo could not be opened. Please choose another one.');
  }
}

function retakePhoto() {
  closeCamera();
  cameraFileInput.click();
}

function closeCamera() {
  privacyDrag = null;
  document.body.classList.remove('camera-active');
  capturedDataUrl = null;
  basePhotoDataUrl = null;
  basePhotoWidth = 0;
  basePhotoHeight = 0;
  finishMode = null;
  capturedFileName = 'heartfirst-intimate-photo.jpg';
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
  resetFinalPrivacyChecks();
  capturedImage.removeAttribute('src');
  cameraLive.hidden = true;
  cameraPlaceholder.hidden = false;
  cameraCanvas.width = 0;
  cameraCanvas.height = 0;
  setCameraStatus('Editor closed. Nothing was saved by the guide.');
}

async function sharePhoto() {
  if (!capturedDataUrl) return;
  if (!flowReady) {
    setCameraStatus('Complete the 15 second wait in step 3 before sharing.');
    return;
  }
  if (!finishMode) {
    setCameraStatus('Save the private photo or make the optional card before sharing.');
    return;
  }
  if (finishMode === 'ecard' && !ecardOpened) {
    setCameraStatus('Open the envelope and review the card before sharing.');
    return;
  }
  if (!finalPrivacyReady()) {
    setCameraStatus('Complete the four final safety checks before sharing.');
    return;
  }

  try {
    const [metadata, encoded] = capturedDataUrl.split(',');
    const mimeType = metadata.match(/^data:([^;]+)/)?.[1] || 'image/jpeg';
    const bytes = Uint8Array.from(atob(encoded), character => character.charCodeAt(0));
    const blob = new Blob([bytes], { type: mimeType });
    const file = new File([blob], capturedFileName, { type: mimeType });
    const shareData = finishMode === 'ecard'
      ? {
          files: [file],
          title: t('A private card from Heartfirst'),
          text: t('From the heart ❤️. {message} For {recipient}, from {sender}. Policy: {policy}', { message: currentMessage(), recipient: currentRecipient(), sender: currentSender(), policy: POLICY_URL }),
        }
      : {
          files: [file],
          title: t('A private photo from Heartfirst'),
          text: t('Made with care. Policy: {policy}', { policy: POLICY_URL }),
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

consentInputs.forEach(input => input.addEventListener('change', updateReflectionConsent));
consentReflection.addEventListener('input', updateReflectionConsent);
document.querySelectorAll('[data-camera-entry]').forEach(button => button.addEventListener('click', openCameraStudio));
document.querySelectorAll('[data-camera-jump]').forEach(button => button.addEventListener('click', openCameraStudio));
continueToCameraButton.addEventListener('click', () => {
  setFlowStep(4);
  cameraView.scrollIntoView({ behavior: 'smooth', block: 'start' });
  if (capturedDataUrl) document.body.classList.add('camera-active');
  window.setTimeout(() => cameraFileInput.focus({ preventScroll: true }), 450);
});
cameraFileInput.addEventListener('change', () => loadPhotoFile(cameraFileInput.files?.[0]));
recipientInput.addEventListener('input', () => {
  ecardRecipientPreview.textContent = t('For: {name}', { name: currentRecipient() });
  envelopeRecipient.textContent = currentRecipient();
});
senderInput.addEventListener('input', () => {
  ecardSenderPreview.textContent = t('From: {name}', { name: currentSender() });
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
  const layerType = element.type === 'emoji' ? t('Emoji') : element.type === 'blur' ? t('Blur') : t('Pixel layer');
  setCameraStatus(t('{type} added. Drag it on the photo; tap a layer to select it.', { type: layerType }));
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
  activeElement.size = 2.5;
  activeElement.x = .5;
  activeElement.y = .5;
  constrainPrivacyElement(activeElement);
  updatePrivacyPreview();
  setCameraStatus(t('Full {type} coverage applied. The complete photo is covered.', { type: t(activeElement.type === 'blur' ? 'Blur' : 'Pixel') }));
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
  setCameraStatus('Position saved. Add another layer, save the private photo or make an optional card.');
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
editorRetakeButton.addEventListener('click', retakePhoto);
savePhotoButton.addEventListener('click', savePrivatePhoto);
sealEcardButton.addEventListener('click', sealEcard);
retakeButton.addEventListener('click', retakePhoto);
editCardButton.addEventListener('click', () => {
  resetFinalPrivacyChecks();
  startEmojiEditor(false);
});
closeCaptureButton.addEventListener('click', closeCamera);
unlockShareButton.addEventListener('click', () => {
  document.body.classList.remove('camera-active');
  setFlowStep(3);
  pauseStep.scrollIntoView({ behavior: 'smooth', block: 'start' });
  window.setTimeout(() => pauseButton.focus({ preventScroll: true }), 450);
});
sharePhotoButton.addEventListener('click', sharePhoto);
finalPrivacyChecks.forEach(input => input.addEventListener('change', updateShareAvailability));
downloadPhotoButton.addEventListener('click', () => {
  if (!capturedDataUrl) return;
  const link = document.createElement('a');
  link.href = capturedDataUrl;
  link.download = capturedFileName;
  link.click();
  setCameraStatus('Downloaded to your device.');
});
copyConsentButton.addEventListener('click', async () => {
  const consentQuestion = t('Would you like an intimate photo from me right now? What feels comfortable, and may it be saved? No pressure. You can say no or change your mind. Please don’t forward it.');
  try {
    await navigator.clipboard.writeText(consentQuestion);
    consentCopyStatus.textContent = 'Consent question copied.';
  } catch {
    consentCopyStatus.textContent = 'Copying is unavailable. Press and hold the message above.';
  }
});

window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  deferredInstallPrompt = event;
  installAppButton.hidden = false;
});

installAppButton.addEventListener('click', async () => {
  if (!deferredInstallPrompt) return;
  await deferredInstallPrompt.prompt();
  deferredInstallPrompt = null;
  installAppButton.hidden = true;
});

window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  installAppButton.hidden = true;
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}

onLanguageChange(() => {
  ecardRecipientPreview.textContent = t('For: {name}', { name: currentRecipient() });
  ecardSenderPreview.textContent = t('From: {name}', { name: currentSender() });
  ecardMessagePreview.textContent = currentMessage();
  envelopeRecipient.textContent = currentRecipient();
  updateReflectionConsent();
  updateShareAvailability();
});

setFlowStep(1);
updateShareAvailability();
updateReflectionConsent();
initLightPlan();
