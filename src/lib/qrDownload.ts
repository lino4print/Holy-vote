export function downloadEventQrPng(
  sourceCanvas: HTMLCanvasElement | null,
  eventCode: string,
  eventTitle: string
): void {
  if (!sourceCanvas) return;

  const width = 800;
  const height = 960;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);

  // Subtle outer border
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 4;
  ctx.strokeRect(20, 20, width - 40, height - 40);

  // Title
  ctx.fillStyle = '#0F172A';
  ctx.font = 'bold 34px "IBM Plex Sans Arabic", "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const trimmedTitle =
    eventTitle.length > 36 ? `${eventTitle.slice(0, 35)}…` : eventTitle;
  ctx.fillText(trimmedTitle, width / 2, 100);

  // QR Code
  const qrSize = 540;
  const qrX = (width - qrSize) / 2;
  const qrY = 175;
  ctx.drawImage(sourceCanvas, qrX, qrY, qrSize, qrSize);

  // Room Code
  ctx.fillStyle = '#64748B';
  ctx.font = '600 22px "IBM Plex Sans Arabic", "Plus Jakarta Sans", sans-serif';
  ctx.fillText('CODE', width / 2, 775);

  ctx.fillStyle = '#3730A3';
  ctx.font = 'bold 56px "JetBrains Mono", monospace';
  ctx.fillText(eventCode, width / 2, 845);

  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = `sawtna-qr-${eventCode}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
