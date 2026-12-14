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

export function drawPrivacyEdits(context, basePhoto, elements, width, height) {
  elements.filter(element => element.type !== 'emoji').forEach(element => {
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

  elements.filter(element => element.type === 'emoji').forEach(element => {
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

export function clampPrivacyElement(element, photoBounds) {
  if (element.type !== 'emoji') {
    element.x = Math.min(1, Math.max(0, element.x));
    element.y = Math.min(1, Math.max(0, element.y));
    return;
  }
  const horizontalEdge = Math.min(.48, element.size / 2);
  const verticalSize = photoBounds.height ? element.size * photoBounds.width / photoBounds.height : element.size;
  const verticalEdge = Math.min(.48, verticalSize / 2);
  element.x = Math.min(1 - horizontalEdge, Math.max(horizontalEdge, element.x));
  element.y = Math.min(1 - verticalEdge, Math.max(verticalEdge, element.y));
}
