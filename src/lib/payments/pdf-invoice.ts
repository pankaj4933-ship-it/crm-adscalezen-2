import { BUSINESS_INFO, type PaidServiceType } from './config';

export interface InvoiceData {
  invoiceNumber: string;
  proofId: string;
  serviceType: PaidServiceType;
  packageName: string;
  packageDurationOrUnits?: string;
  razorpayPaymentId: string;
  razorpayOrderId: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  businessName?: string;
  baseAmount: number;
  feeTaxBuffer: number;
  feePercent: number;
  gstOnFeePercent: number;
  totalPaid: number;
  currency: string;
  istTimestamp: string;
  ipAddress: string;
  userAgent: string;
  termsVersion: string;
  policyVersion?: string;
  signatureVerified?: boolean;
  consentAccepted: boolean;
}

/**
 * Escapes characters for PDF literal strings and strips non-ASCII glyphs
 * so standard Helvetica (WinAnsiEncoding) renders cleanly in all PDF viewers.
 */
function pdfText(input: string): string {
  const safe = String(input || '')
    .replace(/₹/g, 'INR ')
    .replace(/•/g, '-')
    .replace(/—|–/g, '-')
    .replace(/[^\x20-\x7E]/g, ' ');
  return safe
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapText(text: string, maxChars: number): string[] {
  const words = text.replace(/\s+/g, ' ').trim().split(' ');
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current += ` ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function fmtInrPdf(amount: number): string {
  return `INR ${Math.round(amount).toLocaleString('en-IN')}.00`;
}

function serviceLabel(serviceType: PaidServiceType): string {
  if (serviceType === 'meta_ads_setup') return 'Meta Ads Setup Service (One-Time)';
  if (serviceType === 'quality_leads') return 'Quality Leads Buying';
  return 'CRM Subscription Plan';
}

function policyNote(serviceType: PaidServiceType): string {
  if (serviceType === 'meta_ads_setup') {
    return 'Policy Notice (v2.0-2026-12): One-time Meta Ads setup only; NO recurring management. Runs for selected duration (7d/15d/1m/lifetime). User funds own ad budget directly on Meta. Strictly non-refundable once access/setup is initiated; 7-hour exception window applies ONLY for verifiable non-delivery/no-access with proof.';
  }
  if (serviceType === 'quality_leads') {
    return 'Policy Notice (v2.0-2026-12): Lead quality depends on Meta policies & buyer behavior. Strictly non-refundable once leads sheet/delivery is granted or initiated. 7-hour exception window applies ONLY for verifiable non-delivery or admin-approved undelivered lead balance with proof.';
  }
  return 'Policy Notice (v2.0-2026-12): Strictly non-refundable once access, API credentials/endpoints, or service setup is granted/initiated. 7-hour exception window applies ONLY for verifiable non-delivery/no-access with proof.';
}

/**
 * Generates a valid, dependency-free PDF 1.4 invoice as Uint8Array.
 * Safe in browser, Node.js, and Cloudflare Workers runtimes.
 */
export function generateInvoicePdfBytes(data: InvoiceData): Uint8Array {
  const W = 595; // A4 width (pt)
  const H = 842; // A4 height (pt)
  const marginX = 44;
  const contentW = W - marginX * 2;
  const ops: string[] = [];

  const drawText = (
    text: string,
    x: number,
    y: number,
    size = 10,
    font: 'F1' | 'F2' = 'F1',
    rgb = '0.1 0.12 0.16'
  ) => {
    ops.push(`${rgb} rg`);
    ops.push('BT');
    ops.push(`/${font} ${size} Tf`);
    ops.push(`1 0 0 1 ${x} ${y} Tm`);
    ops.push(`(${pdfText(text)}) Tj`);
    ops.push('ET');
  };

  const drawRect = (x: number, y: number, w: number, h: number, rgb: string) => {
    ops.push(`${rgb} rg`);
    ops.push(`${x} ${y} ${w} ${h} re f`);
  };

  const drawStrokeRect = (
    x: number,
    y: number,
    w: number,
    h: number,
    rgb: string,
    lineWidth = 0.75
  ) => {
    ops.push(`${rgb} RG`);
    ops.push(`${lineWidth} w`);
    ops.push(`${x} ${y} ${w} ${h} re S`);
  };

  const drawLine = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    rgb = '0.84 0.86 0.9',
    lineWidth = 0.75
  ) => {
    ops.push(`${rgb} RG`);
    ops.push(`${lineWidth} w`);
    ops.push(`${x1} ${y1} m ${x2} ${y2} l S`);
  };

  // Top Header Band
  drawRect(0, H - 108, W, 108, '0.17 0.11 0.36');
  drawText('AdScale Zen', marginX, H - 46, 22, 'F2', '1 1 1');
  drawText('Digital Growth - Automation - WhatsApp Solutions', marginX, H - 64, 9, 'F1', '0.84 0.82 0.96');
  drawText(
    `${BUSINESS_INFO.email} | ${BUSINESS_INFO.phone} | adscalezen.online`,
    marginX,
    H - 80,
    8.5,
    'F1',
    '0.78 0.76 0.92'
  );

  drawText('TAX / PAYMENT RECEIPT', W - marginX - 155, H - 44, 12, 'F2', '1 1 1');
  drawText(`Invoice: ${data.invoiceNumber}`, W - marginX - 155, H - 62, 9, 'F1', '0.9 0.9 0.98');
  drawText('Status: PAID (VERIFIED)', W - marginX - 155, H - 77, 9, 'F2', '0.45 0.95 0.68');

  let y = H - 140;

  // Two-column billing summary
  drawText('BILLED TO', marginX, y, 8.5, 'F2', '0.42 0.45 0.52');
  drawText('PAYMENT DETAILS', marginX + 275, y, 8.5, 'F2', '0.42 0.45 0.52');
  y -= 16;

  drawText(data.customerName || 'Valued Customer', marginX, y, 11, 'F2', '0.08 0.1 0.14');
  drawText(`Date (IST): ${data.istTimestamp}`, marginX + 275, y, 9, 'F1', '0.18 0.2 0.25');
  y -= 14;

  if (data.businessName) {
    drawText(data.businessName, marginX, y, 9, 'F1', '0.28 0.31 0.36');
    drawText(`Payment ID: ${data.razorpayPaymentId}`, marginX + 275, y, 9, 'F1', '0.18 0.2 0.25');
    y -= 14;
    drawText(data.customerEmail || '-', marginX, y, 9, 'F1', '0.28 0.31 0.36');
    drawText(`Order ID: ${data.razorpayOrderId}`, marginX + 275, y, 9, 'F1', '0.18 0.2 0.25');
    y -= 14;
  } else {
    drawText(data.customerEmail || '-', marginX, y, 9, 'F1', '0.28 0.31 0.36');
    drawText(`Payment ID: ${data.razorpayPaymentId}`, marginX + 275, y, 9, 'F1', '0.18 0.2 0.25');
    y -= 14;
    drawText(data.customerPhone || 'Phone: Not provided', marginX, y, 9, 'F1', '0.28 0.31 0.36');
    drawText(`Order ID: ${data.razorpayOrderId}`, marginX + 275, y, 9, 'F1', '0.18 0.2 0.25');
    y -= 14;
  }

  if (data.businessName && data.customerPhone) {
    drawText(data.customerPhone, marginX, y, 9, 'F1', '0.28 0.31 0.36');
  }
  drawText(`Gateway: Razorpay (INR)`, marginX + 275, y, 9, 'F1', '0.18 0.2 0.25');

  y -= 28;

  // Table Header
  drawRect(marginX, y - 6, contentW, 24, '0.94 0.94 0.97');
  drawText('DESCRIPTION', marginX + 10, y + 2, 8.5, 'F2', '0.25 0.28 0.35');
  drawText('SERVICE', marginX + 240, y + 2, 8.5, 'F2', '0.25 0.28 0.35');
  drawText('AMOUNT (INR)', W - marginX - 90, y + 2, 8.5, 'F2', '0.25 0.28 0.35');
  y -= 28;

  // Row 1: Base Price
  drawText(data.packageName, marginX + 10, y, 9.5, 'F2', '0.1 0.12 0.16');
  drawText(serviceLabel(data.serviceType), marginX + 240, y, 8.5, 'F1', '0.32 0.35 0.42');
  drawText(fmtInrPdf(data.baseAmount), W - marginX - 90, y, 9.5, 'F1', '0.1 0.12 0.16');
  y -= 22;
  drawLine(marginX, y + 8, W - marginX, y + 8, '0.9 0.91 0.94', 0.6);

  // Row 2: Platform fee + GST buffer
  drawText('Razorpay Platform Fee & Tax (GST) Buffer', marginX + 10, y, 9, 'F1', '0.18 0.2 0.25');
  drawText(
    `${data.feePercent}% fee + ${data.gstOnFeePercent}% GST`,
    marginX + 240,
    y,
    8.5,
    'F1',
    '0.35 0.38 0.44'
  );
  drawText(fmtInrPdf(data.feeTaxBuffer), W - marginX - 90, y, 9, 'F1', '0.18 0.2 0.25');
  y -= 24;

  // Total Paid Box
  drawRect(marginX + 260, y - 10, contentW - 260, 28, '0.17 0.11 0.36');
  drawText('TOTAL PAID', marginX + 272, y, 10, 'F2', '1 1 1');
  drawText(fmtInrPdf(data.totalPaid), W - marginX - 98, y, 10.5, 'F2', '1 1 1');

  y -= 52;

  // Audit Proof & Consent Box
  const proofBoxHeight = 132;
  drawRect(marginX, y - proofBoxHeight + 18, contentW, proofBoxHeight, '0.97 0.97 0.99');
  drawStrokeRect(marginX, y - proofBoxHeight + 18, contentW, proofBoxHeight, '0.82 0.8 0.92', 0.8);

  drawText('CONSENT & AUDIT PROOF RECORD', marginX + 12, y - 2, 9, 'F2', '0.26 0.16 0.52');
  y -= 20;
  drawText(`Proof ID: ${data.proofId}`, marginX + 12, y, 8.5, 'F1', '0.2 0.22 0.28');
  drawText(`Policy Version: ${data.policyVersion || data.termsVersion}`, marginX + 270, y, 8.5, 'F1', '0.2 0.22 0.28');
  y -= 15;
  drawText(
    `Consent: ${data.consentAccepted ? 'AGREED (Mandatory opt-in)' : 'NOT RECORDED'} | Sig Verified: ${data.signatureVerified !== false ? 'YES' : 'NO'}`,
    marginX + 12,
    y,
    8.5,
    'F1',
    '0.2 0.22 0.28'
  );
  y -= 15;
  drawText(`Verified Timestamp (IST): ${data.istTimestamp}`, marginX + 12, y, 8.5, 'F1', '0.2 0.22 0.28');
  y -= 15;
  drawText(`Client IP Address: ${data.ipAddress || 'unknown'}`, marginX + 12, y, 8.5, 'F1', '0.2 0.22 0.28');
  y -= 15;

  const uaLines = wrapText(`User-Agent: ${data.userAgent || 'unknown'}`, 92).slice(0, 2);
  for (const line of uaLines) {
    drawText(line, marginX + 12, y, 7.8, 'F1', '0.32 0.35 0.42');
    y -= 12;
  }

  y -= 28;

  // Policy Notice Box
  const policyLines = wrapText(policyNote(data.serviceType), 95);
  const policyHeight = 26 + policyLines.length * 13;
  drawRect(marginX, y - policyHeight + 18, contentW, policyHeight, '1 0.97 0.92');
  drawStrokeRect(marginX, y - policyHeight + 18, contentW, policyHeight, '0.94 0.8 0.56', 0.8);
  let py = y - 2;
  for (const line of policyLines) {
    drawText(line, marginX + 12, py, 8.2, 'F1', '0.45 0.28 0.08');
    py -= 13;
  }

  // Footer
  drawLine(marginX, 58, W - marginX, 58, '0.86 0.87 0.9', 0.6);
  drawText(
    `Issued by ${BUSINESS_INFO.brandName} (Founder: ${BUSINESS_INFO.founder}) - Computer-generated receipt, no signature required.`,
    marginX,
    42,
    8,
    'F1',
    '0.45 0.48 0.54'
  );
  drawText(
    `Support: ${BUSINESS_INFO.email} | ${BUSINESS_INFO.phone} | ${BUSINESS_INFO.website}`,
    marginX,
    29,
    7.8,
    'F1',
    '0.5 0.53 0.58'
  );

  const streamContent = ops.join('\n');
  const encoder = new TextEncoder();
  const streamBytes = encoder.encode(streamContent);

  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n`,
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
    `6 0 obj\n<< /Length ${streamBytes.length} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];

  for (const obj of objects) {
    offsets.push(encoder.encode(pdf).length);
    pdf += obj;
  }

  const xrefOffset = encoder.encode(pdf).length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }

  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  return encoder.encode(pdf);
}

export function triggerInvoicePdfDownload(data: InvoiceData): void {
  const bytes = generateInvoicePdfBytes(data);
  const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `AdScaleZen-Invoice-${data.razorpayPaymentId || data.invoiceNumber}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
