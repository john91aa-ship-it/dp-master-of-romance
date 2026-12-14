import { t, onLanguageChange } from './js/i18n.js?v=36';

const SCENARIO_KEY = 'heartfirst.help.scenario.v1';
const EVIDENCE_KEY = 'heartfirst.help.evidence.v1';

const routes = {
  threat: {
    title: 'Your first route: reduce the pressure',
    steps: [
      'Stop responding. Do not pay, meet or send anything else.',
      'Preserve the entire conversation and account details.',
      'Bring in a trusted person and contact Offlimits or the police.',
    ],
    link: '#threat',
  },
  online: {
    title: 'Your first route: preserve and report',
    steps: [
      'Save exact addresses and screenshots before requesting removal.',
      'Report the content to the platform and the website hosting it.',
      'Use the correct removal tool and ask someone trusted to help search.',
    ],
    link: '#online',
  },
  account: {
    title: 'Your first route: secure access',
    steps: [
      'Secure your email first and change affected passwords.',
      'Turn on two factor authentication and sign out unknown sessions.',
      'Preserve evidence before removing access or changing public profiles.',
    ],
    link: '#account',
  },
  bystander: {
    title: 'Your first route: stop the chain',
    steps: [
      'Do not save, forward, post or joke about the image.',
      'Tell the person depicted privately and without blame if it is safe.',
      'Report the sender and content, then delete it after reporting steps.',
    ],
    link: '#bystander',
  },
};

const scenarioButtons = [...document.querySelectorAll('[data-help-scenario]')];
const routeResult = document.querySelector('#helpRouteResult');
const routeTitle = document.querySelector('#helpRouteTitle');
const routeSteps = document.querySelector('#helpRouteSteps');
const routeLink = document.querySelector('#helpRouteLink');
const evidenceItems = [...document.querySelectorAll('[data-evidence-item]')];
const evidenceProgress = document.querySelector('#evidenceProgress');
const evidenceStatus = document.querySelector('#evidenceChecklistStatus');
const copyEvidenceSummary = document.querySelector('#copyEvidenceSummary');
const resetEvidenceChecklist = document.querySelector('#resetEvidenceChecklist');
const quickExitButton = document.querySelector('#quickExitButton');

let selectedScenario = '';
let evidenceState = {};

function readSession(key, fallback) {
  try {
    const value = sessionStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function writeSession(key, value) {
  try { sessionStorage.setItem(key, JSON.stringify(value)); } catch {}
}

function renderRoute(scenario) {
  const route = routes[scenario];
  if (!route) return;
  selectedScenario = scenario;
  scenarioButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.helpScenario === scenario)));
  routeTitle.textContent = t(route.title);
  routeSteps.replaceChildren(...route.steps.map(step => {
    const item = document.createElement('li');
    item.textContent = t(step);
    return item;
  }));
  routeLink.href = route.link;
  routeLink.textContent = t('Open detailed steps');
  routeResult.hidden = false;
  writeSession(SCENARIO_KEY, scenario);
}

function renderEvidence() {
  const done = evidenceItems.filter(input => evidenceState[input.dataset.evidenceItem]).length;
  evidenceProgress.textContent = t('{done} of {total} completed', { done, total: evidenceItems.length });
  evidenceItems.forEach(input => { input.checked = Boolean(evidenceState[input.dataset.evidenceItem]); });
}

function clearHelpSession() {
  try {
    sessionStorage.removeItem(SCENARIO_KEY);
    sessionStorage.removeItem(EVIDENCE_KEY);
  } catch {}
}

scenarioButtons.forEach(button => button.addEventListener('click', () => renderRoute(button.dataset.helpScenario)));

evidenceState = readSession(EVIDENCE_KEY, {});
evidenceItems.forEach(input => input.addEventListener('change', () => {
  evidenceState[input.dataset.evidenceItem] = input.checked;
  writeSession(EVIDENCE_KEY, evidenceState);
  renderEvidence();
  evidenceStatus.textContent = '';
}));

copyEvidenceSummary.addEventListener('click', async () => {
  const lines = [
    t('Heartfirst evidence checklist'),
    '',
    ...evidenceItems.map(input => {
      const label = input.closest('label')?.querySelector('span')?.textContent?.trim() || '';
      return `${input.checked ? '✓' : '○'} ${label}: ${input.checked ? t('Complete') : t('Not yet complete')}`;
    }),
  ];
  try {
    await navigator.clipboard.writeText(lines.join('\n'));
    evidenceStatus.textContent = t('Evidence checklist copied.');
  } catch {
    evidenceStatus.textContent = t('Copying did not work. The checklist remains available on this page.');
  }
});

resetEvidenceChecklist.addEventListener('click', () => {
  evidenceState = {};
  try { sessionStorage.removeItem(EVIDENCE_KEY); } catch {}
  renderEvidence();
  evidenceStatus.textContent = t('Checklist reset.');
});

quickExitButton.addEventListener('click', () => {
  clearHelpSession();
  window.location.replace('https://www.google.com/');
});

onLanguageChange(() => {
  if (selectedScenario) renderRoute(selectedScenario);
  renderEvidence();
});

const storedScenario = readSession(SCENARIO_KEY, '');
if (routes[storedScenario]) renderRoute(storedScenario);
renderEvidence();
