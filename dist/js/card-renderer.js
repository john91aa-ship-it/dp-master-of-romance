import { t } from './i18n.js?v=33';

export const POLICY_URL = 'https://john91aa-ship-it.github.io/dp-master-of-romance/fair-use.html';
const POLICY_DISPLAY = POLICY_URL.replace(/^https?:\/\//, '');

function fitText(context, text, maxWidth) {
  if (context.measureText(text).width <= maxWidth) return text;
  let shortened = text;
  while (shortened.length > 1 && context.measureText(`${shortened}…`).width > maxWidth) {
    shortened = shortened.slice(0, -1);
  }
  return `${shortened}…`;
}

function wrapText(context, text, maxWidth, maxLines = 2) {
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
  if (lines.length <= maxLines) return lines;
  const visible = lines.slice(0, maxLines);
  visible[maxLines - 1] = fitText(context, `${visible[maxLines - 1]} ${lines.slice(maxLines).join(' ')}`, maxWidth);
  return visible;
}

export function drawPhotoCard(context, width, height, card) {
  const { recipient, sender, message, timestamp } = card;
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
  const messageLines = wrapText(context, message, contentWidth, 2);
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
  context.fillText(t('HEARTFIRST  ·  INTIMATE PHOTO GUIDE'), textLeft, headerY);
  context.fillStyle = '#ffe0bd';
  context.font = `700 ${titleSize}px Georgia, "Apple Color Emoji", "Segoe UI Emoji", serif`;
  context.shadowColor = 'rgba(255, 187, 157, .2)';
  context.shadowBlur = Math.max(8, scale * .018);
  context.fillText(t('From the heart ❤️'), textLeft, titleY);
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
  context.fillText(fitText(context, t('For {recipient}', { recipient }), contentWidth * .46), textLeft, namesY);
  context.textAlign = 'right';
  context.fillText(fitText(context, t('From {sender}', { sender }), contentWidth * .46), textRight, namesY);
  context.fillStyle = '#d9cbd3';
  context.font = `500 ${metaSize}px system-ui, sans-serif`;
  context.textAlign = 'left';
  context.fillText(timestamp, textLeft, detailsY);
  context.fillStyle = '#f4d6a2';
  context.font = `600 ${policySize}px system-ui, sans-serif`;
  context.fillText(fitText(context, t('FAIR USE  ·  {policy}', { policy: POLICY_DISPLAY }), contentWidth), textLeft, policyY);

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
  return `heartfirst-card-for-${safeRecipient}.jpg`;
}
