const fs = require('fs');
const path = require('path');
const { PDFDocument, rgb, StandardFonts, PDFDict, PDFArray, PDFStream } = require('pdf-lib');

const TEMPLATES = [
  'STANDARD.MASTER (1).pdf',
  'STANDARD.AFF MASTER.pdf',
  'FIXED. MASTER.pdf',
  'FIXED.AFF MASTER.pdf',
  '12 MAN  MASTER.pdf',
  '12 MAN.AFF MASTER.pdf',
  'HOURLY LUTON. MASTER.pdf',
  'HOURLY TRANSIT. MASTER.pdf',
  'DISPOSAL.  MASTER.pdf'
];

// Verified layout parameters per template
const TEMPLATE_CONFIGS = {
  'STANDARD.MASTER (1).pdf': {
    type: 'single',
    hasName: true,
    hasInventory: true,
    hasDelivery: true,
    isInventoryEditable: false,
    nameBox: { mask: { x: 233, y: 999, w: 140, h: 30 }, text: { x: 235, y: 1010, size: 12 } },
    priceBox: { mask: { x: 233, y: 958, w: 140, h: 35 }, text: { x: 235, y: 967, size: 14 } },
    customerBoxDivider: { x1: 225, x2: 376, y: 992.8, thickness: 1.15 },
    refBox: { mask: { x: 18, y: 927, w: 105, h: 20 }, text: { x: 25, y: 934, size: 9.5 } },
    dateVolBox: { mask: { x: 592, y: 1054, w: 158, h: 22 }, text: { x: 597, y: 1061, size: 10.5 } },
    milDurBox: { mask: { x: 466, y: 1033, w: 226, h: 20 }, text: { x: 467, y: 1040, size: 10 } },
    fromBox: { mask: { x: 465, y: 968, w: 265, h: 42 }, text: { x: 469, y: 994, size: 13.5 } },
    toBox: { mask: { x: 465, y: 888, w: 265, h: 42 }, text: { x: 469, y: 914, size: 13.5 } },
    servicesBox: { mask: { x: 20, y: 665, w: 440, h: 185 }, startY: 839.1, defaultX: 26, defaultW: 415, defaultH: 185, defaultFontSize: 13.0 },
    addServices: { startY: 658, checkX: 34, textX: 48, size: 10.5 },
    invBox: { mask: { x: 30, y: 595, w: 405, h: 32 }, text: { centerX: 203, y: 609, size: 12 }, maxLines: 1 }
  },
  'STANDARD.AFF MASTER.pdf': {
    type: 'single',
    hasName: true,
    hasInventory: true,
    hasDelivery: true,
    isInventoryEditable: false,
    nameBox: { mask: { x: 233, y: 969, w: 140, h: 30 }, text: { x: 235, y: 980, size: 12 } },
    priceBox: { mask: { x: 233, y: 928, w: 140, h: 35 }, text: { x: 235, y: 937, size: 14 } },
    customerBoxDivider: { x1: 228.5, x2: 380, y: 962.8, thickness: 1.15 },
    refBox: { mask: { x: 18, y: 895, w: 105, h: 20 }, text: { x: 27, y: 902, size: 9.5 } },
    dateVolBox: { mask: { x: 592, y: 1054, w: 158, h: 22 }, text: { x: 597, y: 1061, size: 10.5 } },
    milDurBox: { mask: { x: 466, y: 1033, w: 226, h: 20 }, text: { x: 467, y: 1040, size: 10 } },
    fromBox: { mask: { x: 465, y: 968, w: 265, h: 42 }, text: { x: 469, y: 994, size: 13.5 } },
    toBox: { mask: { x: 465, y: 888, w: 265, h: 42 }, text: { x: 469, y: 914, size: 13.5 } },
    servicesBox: { mask: { x: 20, y: 665, w: 440, h: 140 }, startY: 803.0, defaultX: 26, defaultW: 445, defaultH: 155, defaultFontSize: 13.0 },
    addServices: { startY: 658, checkX: 34, textX: 48, size: 10.5 },
    invBox: { mask: { x: 30, y: 595, w: 405, h: 32 }, text: { centerX: 203, y: 609, size: 12 }, maxLines: 1 }
  },
  'FIXED. MASTER.pdf': {
    type: 'single',
    hasName: true,
    hasInventory: true,
    hasDelivery: true,
    isInventoryEditable: true,
    nameBox: { mask: null, text: { centerX: 148, y: 974, size: 12.5 } },
    priceBox: { mask: null, text: { centerX: 347, y: 974, size: 14 } },
    refBox: { mask: { x: 16, y: 934, w: 105, h: 20 }, text: { x: 22, y: 942, size: 9.5 } },
    dateVolBox: { mask: { x: 592, y: 1054, w: 158, h: 22 }, text: { x: 597, y: 1061, size: 10.5 } },
    milDurBox: { mask: { x: 466, y: 1033, w: 226, h: 20 }, text: { x: 467, y: 1040, size: 10 } },
    fromBox: { mask: { x: 465, y: 968, w: 265, h: 42 }, text: { x: 469, y: 994, size: 13.5 } },
    toBox: { mask: { x: 465, y: 888, w: 265, h: 42 }, text: { x: 469, y: 914, size: 13.5 } },
    servicesBox: { mask: { x: 20, y: 695, w: 440, h: 185 }, startY: 868.1, defaultX: 26, defaultW: 415, defaultH: 185, defaultFontSize: 13.0 },
    addServices: { startY: 727, checkX: 34, textX: 48, size: 10.5 },
    invBox: { mask: { x: 40, y: 586, w: 380, h: 84 }, text: { x: 50, y: 655, size: 10.5 }, defaultBounds: { x: 45, y: 590, w: 375, h: 76, fontSize: 10.5, lineSpacing: 1.3 } }
  },
  'FIXED.AFF MASTER.pdf': {
    type: 'single',
    hasName: true,
    hasInventory: true,
    hasDelivery: true,
    isInventoryEditable: true,
    nameBox: { mask: null, text: { centerX: 148, y: 953, size: 12.5 } },
    priceBox: { mask: null, text: { centerX: 347, y: 952, size: 14 } },
    refBox: { mask: { x: 16, y: 911, w: 105, h: 20 }, text: { x: 21, y: 919, size: 9.5 } },
    dateVolBox: { mask: { x: 592, y: 1054, w: 158, h: 22 }, text: { x: 597, y: 1061, size: 10.5 } },
    milDurBox: { mask: { x: 466, y: 1033, w: 226, h: 20 }, text: { x: 467, y: 1040, size: 10 } },
    fromBox: { mask: { x: 465, y: 968, w: 265, h: 42 }, text: { x: 469, y: 994, size: 13.5 } },
    toBox: { mask: { x: 465, y: 888, w: 265, h: 42 }, text: { x: 469, y: 914, size: 13.5 } },
    servicesBox: { mask: { x: 20, y: 700, w: 440, h: 140 }, startY: 836.0, defaultX: 26, defaultW: 445, defaultH: 155, defaultFontSize: 13.0 },
    addServices: { startY: 727, checkX: 34, textX: 48, size: 10.5 },
    invBox: { mask: { x: 40, y: 586, w: 380, h: 84 }, text: { x: 50, y: 655, size: 10.5 }, defaultBounds: { x: 45, y: 590, w: 375, h: 76, fontSize: 10.5, lineSpacing: 1.3 } }
  },
  '12 MAN  MASTER.pdf': {
    type: 'dual',
    hasName: true,
    hasInventory: true,
    hasDelivery: true,
    isInventoryEditable: true,
    nameBox: { mask: null, text: { x: 45, y: 970, size: 11 } },
    oneManBox: { mask: null, text: { x: 200, y: 970, size: 13 } },
    twoPeopleBox: { mask: null, text: { x: 330, y: 970, size: 13 } },
    refBox: { mask: { x: 10, y: 931, w: 105, h: 20 }, text: { x: 14, y: 938, size: 9.5 } },
    dateVolBox: { mask: { x: 592, y: 1054, w: 158, h: 22 }, text: { x: 597, y: 1061, size: 10.5 } },
    milDurBox: { mask: { x: 466, y: 1033, w: 226, h: 20 }, text: { x: 467, y: 1040, size: 10 } },
    fromBox: { mask: { x: 465, y: 968, w: 265, h: 42 }, text: { x: 469, y: 994, size: 13.5 } },
    toBox: { mask: { x: 465, y: 888, w: 265, h: 42 }, text: { x: 469, y: 914, size: 13.5 } },
    servicesBox: { mask: { x: 20, y: 695, w: 440, h: 185 }, startY: 868.1, defaultX: 26, defaultW: 415, defaultH: 185, defaultFontSize: 13.0 },
    addServices: { startY: 727, checkX: 34, textX: 48, size: 10.5 },
    invBox: { mask: { x: 40, y: 586, w: 380, h: 84 }, text: { x: 50, y: 655, size: 10.5 }, defaultBounds: { x: 45, y: 590, w: 375, h: 76, fontSize: 10.5, lineSpacing: 1.3 } }
  },
  '12 MAN.AFF MASTER.pdf': {
    type: 'dual',
    hasName: true,
    hasInventory: true,
    hasDelivery: true,
    isInventoryEditable: true,
    nameBox: { mask: null, text: { x: 45, y: 950, size: 11 } },
    oneManBox: { mask: null, text: { x: 200, y: 950, size: 13 } },
    twoPeopleBox: { mask: null, text: { x: 330, y: 950, size: 13 } },
    refBox: { mask: { x: 12, y: 908, w: 105, h: 20 }, text: { x: 17, y: 915, size: 9.5 } },
    dateVolBox: { mask: { x: 610, y: 1054, w: 135, h: 22 }, text: { x: 614, y: 1061, size: 10.5 } },
    milDurBox: { mask: { x: 480, y: 1033, w: 215, h: 20 }, text: { x: 487, y: 1040, size: 10 } },
    fromBox: { mask: { x: 475, y: 968, w: 255, h: 42 }, text: { x: 479, y: 994, size: 13.5 } },
    toBox: { mask: { x: 475, y: 888, w: 255, h: 42 }, text: { x: 479, y: 914, size: 13.5 } },
    servicesBox: { mask: { x: 20, y: 700, w: 440, h: 140 }, startY: 836.0, defaultX: 26, defaultW: 445, defaultH: 155, defaultFontSize: 13.0 },
    addServices: { startY: 727, checkX: 34, textX: 48, size: 10.5 },
    invBox: { mask: { x: 40, y: 586, w: 380, h: 84 }, text: { x: 50, y: 655, size: 10.5 }, defaultBounds: { x: 45, y: 590, w: 375, h: 76, fontSize: 10.5, lineSpacing: 1.3 } }
  },
  'HOURLY LUTON. MASTER.pdf': {
    type: 'hourly',
    hasName: false,
    hasInventory: false,
    hasDelivery: true,
    isInventoryEditable: false,
    refBox: null,
    dateVolBox: { mask: { x: 610, y: 1054, w: 135, h: 22 }, text: { x: 612, y: 1061, size: 10.5 } },
    milDurBox: { mask: { x: 480, y: 1031, w: 215, h: 20 }, text: { x: 482, y: 1038, size: 10 } },
    fromBox: { mask: { x: 482, y: 960, w: 255, h: 42 }, text: { x: 486, y: 986, size: 13.5 } },
    toBox: { mask: { x: 482, y: 886, w: 255, h: 42 }, text: { x: 486, y: 912, size: 13.5 } },
    servicesBox: { mask: { x: 20, y: 690, w: 440, h: 190 }, startY: 868.1, defaultX: 26, defaultW: 415, defaultH: 190, defaultFontSize: 13.0 },
    addServices: { startY: 727, checkX: 34, textX: 48, size: 10.5 }
  },
  'HOURLY TRANSIT. MASTER.pdf': {
    type: 'hourly',
    hasName: false,
    hasInventory: false,
    hasDelivery: true,
    isInventoryEditable: false,
    refBox: null,
    dateVolBox: { mask: { x: 610, y: 1054, w: 135, h: 22 }, text: { x: 612, y: 1061, size: 10.5 } },
    milDurBox: { mask: { x: 480, y: 1031, w: 215, h: 20 }, text: { x: 482, y: 1038, size: 10 } },
    fromBox: { mask: { x: 482, y: 960, w: 255, h: 42 }, text: { x: 486, y: 986, size: 13.5 } },
    toBox: { mask: { x: 482, y: 886, w: 255, h: 42 }, text: { x: 486, y: 912, size: 13.5 } },
    servicesBox: { mask: { x: 20, y: 690, w: 440, h: 190 }, startY: 868.1, defaultX: 26, defaultW: 415, defaultH: 190, defaultFontSize: 13.0 },
    addServices: { startY: 727, checkX: 34, textX: 48, size: 10.5 }
  },
  'DISPOSAL.  MASTER.pdf': {
    type: 'disposal',
    hasName: true,
    hasInventory: true,
    hasDelivery: false,
    isInventoryEditable: true,
    nameBox: {
      mask: { x: 108, y: 768, w: 130, h: 22 },
      text: { x: 110, y: 774, size: 12.5 }
    },
    priceBox: {
      mask: { x: 322, y: 768, w: 100, h: 22 },
      text: { x: 330, y: 774, size: 13.5 }
    },
    refBox: { mask: { x: 38, y: 733, w: 100, h: 18 }, text: { x: 43, y: 740, size: 9.5 } },
    colDetailsPanel: { mask: { x: 486, y: 792, w: 80, h: 22 } },
    servicesBox: { mask: { x: 20, y: 555, w: 440, h: 135 }, startY: 660.8, defaultX: 28, defaultW: 415, defaultH: 135, defaultFontSize: 13.0 },
    invBox: { mask: { x: 138, y: 475, w: 280, h: 48 }, text: { x: 145, y: 516, size: 11 }, maxLines: 4 },
    addServices: { startY: 538, checkX: 40, textX: 56, size: 10.5 }
  }
};

function formatDate(dateStr) {
  if (!dateStr || !String(dateStr).trim()) return '';
  const parts = String(dateStr).trim().split('-');
  if (parts.length === 3) {
    const year = parseInt(parts[0], 10);
    const monthIdx = parseInt(parts[1], 10) - 1;
    const day = parseInt(parts[2], 10);
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    if (!isNaN(year) && monthIdx >= 0 && monthIdx < 12 && !isNaN(day)) {
      return `${day} ${months[monthIdx]} ${year}`;
    }
  }
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return String(dateStr).trim();
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

function drawCheckmark(page, x, y, color) {
  const c = color || rgb(0.18, 0.55, 0.34);
  page.drawLine({
    start: { x: x, y: y + 3.5 },
    end: { x: x + 3.5, y: y },
    thickness: 1.6,
    color: c
  });
  page.drawLine({
    start: { x: x + 3.5, y: y },
    end: { x: x + 9.5, y: y + 8.5 },
    thickness: 1.6,
    color: c
  });
}

function drawDisposalCheck(page, x, y, navyColor) {
  page.drawCircle({
    x: x + 4.5,
    y: y + 4.5,
    size: 5.5,
    color: navyColor
  });
  page.drawLine({
    start: { x: x + 2.2, y: y + 4.2 },
    end: { x: x + 3.8, y: y + 2.3 },
    thickness: 1.2,
    color: rgb(1, 1, 1)
  });
  page.drawLine({
    start: { x: x + 3.8, y: y + 2.3 },
    end: { x: x + 7.0, y: y + 6.8 },
    thickness: 1.2,
    color: rgb(1, 1, 1)
  });
}

const TEMPLATE_DEFAULT_SERVICES = {
  'STANDARD.MASTER (1).pdf': [
    { text: 'Team of movers including a supervisor.', bold: false, color: 'navy' },
    { text: 'Large Removals Van (25 m³)', bold: false, color: 'navy' },
    { text: 'Fully insured service', bold: true, color: 'green', italic: true },
    { text: 'Basic furniture protection (covers, blankets, straps)', bold: true, color: 'green', italic: true },
    { text: 'Regular arrival time updates on moving day', bold: false, color: 'navy' },
    { text: 'Items placed in your designated rooms and positioned as requested', bold: false, color: 'navy' },
    { text: 'Free 72-hour cancellation', bold: false, color: 'navy' }
  ],
  'STANDARD.AFF MASTER.pdf': [
    { text: 'Team of movers including a supervisor.', bold: false, color: 'navy' },
    { text: 'Large Removals Van (25 m³)', bold: false, color: 'navy' },
    { text: 'Insured service', bold: false, color: 'navy' },
    { text: 'Regular arrival time updates on moving day', bold: false, color: 'navy' },
    { text: 'Items placed in your designated rooms and positioned as requested', bold: false, color: 'navy' },
    { text: 'Free 72-hour cancellation', bold: false, color: 'navy' }
  ],
  'FIXED. MASTER.pdf': [
    { text: 'Team of movers including a supervisor.', bold: false, color: 'navy' },
    { text: 'Large Removals Van (25 m³)', bold: false, color: 'navy' },
    { text: 'Fully insured service', bold: true, color: 'green', italic: true },
    { text: 'Basic furniture protection (covers, blankets, straps)', bold: true, color: 'green', italic: true },
    { text: 'Regular arrival time updates on moving day', bold: false, color: 'navy' },
    { text: 'Items placed in your designated rooms and positioned as requested', bold: false, color: 'navy' },
    { text: 'Free 72-hour cancellation', bold: false, color: 'navy' }
  ],
  'FIXED.AFF MASTER.pdf': [
    { text: 'Team of movers including a supervisor.', bold: false, color: 'navy' },
    { text: 'Large Removals Van (25 m³)', bold: false, color: 'navy' },
    { text: 'Insured service', bold: false, color: 'navy' },
    { text: 'Regular arrival time updates on moving day', bold: false, color: 'navy' },
    { text: 'Items placed in your designated rooms and positioned as requested', bold: false, color: 'navy' },
    { text: 'Free 72-hour cancellation', bold: false, color: 'navy' }
  ],
  '12 MAN  MASTER.pdf': [
    { text: 'Team of movers including a supervisor.', bold: false, color: 'navy' },
    { text: 'Large Removals Van (25 m³)', bold: false, color: 'navy' },
    { text: 'Fully insured service', bold: true, color: 'green', italic: true },
    { text: 'Basic furniture protection (covers, blankets, straps)', bold: true, color: 'green', italic: true },
    { text: 'Regular arrival time updates on moving day', bold: false, color: 'navy' },
    { text: 'Items placed in your designated rooms and positioned as requested', bold: false, color: 'navy' },
    { text: 'Free 72-hour cancellation', bold: false, color: 'navy' }
  ],
  '12 MAN.AFF MASTER.pdf': [
    { text: 'Team of movers including a supervisor.', bold: false, color: 'navy' },
    { text: 'Large Removals Van (25 m³)', bold: false, color: 'navy' },
    { text: 'Insured service', bold: false, color: 'navy' },
    { text: 'Regular arrival time updates on moving day', bold: false, color: 'navy' },
    { text: 'Items placed in your designated rooms and positioned as requested', bold: false, color: 'navy' },
    { text: 'Free 72-hour cancellation', bold: false, color: 'navy' }
  ],
  'HOURLY LUTON. MASTER.pdf': [
    { text: 'Large Removals Van (25 m³)', bold: false, color: 'navy' },
    { text: 'Fully insured service', bold: true, color: 'green', italic: true },
    { text: 'Basic furniture protection (covers, blankets, straps)', bold: true, color: 'green', italic: true },
    { text: 'Regular arrival time updates on moving day', bold: false, color: 'navy' },
    { text: 'Items placed in your designated rooms and positioned as requested', bold: false, color: 'navy' },
    { text: 'Free 72-hour cancellation', bold: false, color: 'navy' }
  ],
  'HOURLY TRANSIT. MASTER.pdf': [
    { text: 'Large Removals Van (10 m³)', bold: false, color: 'navy' },
    { text: 'Fully insured service', bold: true, color: 'green', italic: true },
    { text: 'Basic furniture protection (covers, blankets, straps)', bold: true, color: 'green', italic: true },
    { text: 'Regular arrival time updates on moving day', bold: false, color: 'navy' },
    { text: 'Items placed in your designated rooms and positioned as requested', bold: false, color: 'navy' },
    { text: 'Free 72-hour cancellation', bold: false, color: 'navy' }
  ],
  'DISPOSAL.  MASTER.pdf': [
    { text: 'Staff and Large removal van, fits all the items', bold: false, color: 'navy' },
    { text: 'Regular arrival time updates on moving day', bold: false, color: 'navy' },
    { text: 'Disposal of the items', bold: false, color: 'navy' },
    { text: 'Free 72-hour cancellation', bold: false, color: 'navy' }
  ]
};

function buildTemplateDefaultServices(templateName, data = {}) {
  // Hourly templates retain their static defaults untouched
  if (templateName.includes('HOURLY')) {
    return (TEMPLATE_DEFAULT_SERVICES[templateName] || []).map(s => ({ ...s }));
  }

  const isDisposal = templateName.includes('DISPOSAL');
  const vanSize = (data.vanSize !== undefined && data.vanSize !== null) ? String(data.vanSize).trim() : '';
  const useStandardTeam = data.useStandardTeam !== false && data.useStandardTeam !== 'false';
  const customTeam = (data.teamDesc || '').trim();

  if (isDisposal) {
    const vanPart = vanSize ? `Large removal van (${vanSize} m³)` : `Large removal van`;
    let firstRowText = '';
    if (useStandardTeam) {
      firstRowText = `Staff and ${vanPart}, fits all the items`;
    } else if (customTeam) {
      firstRowText = `${customTeam} and ${vanPart}, fits all the items`;
    } else {
      const capVan = vanPart.charAt(0).toUpperCase() + vanPart.slice(1);
      firstRowText = `${capVan}, fits all the items`;
    }

    const services = [];
    if (firstRowText) {
      services.push({ text: firstRowText, bold: false, color: 'navy' });
    }
    services.push(
      { text: 'Regular arrival time updates on moving day', bold: false, color: 'navy' },
      { text: 'Disposal of the items', bold: false, color: 'navy' },
      { text: 'Free 72-hour cancellation', bold: false, color: 'navy' }
    );
    return services;
  }

  // 6 Non-Hourly Removals templates
  const isAffordable = templateName.includes('AFF');
  const services = [];

  // 1. Team sentence
  if (useStandardTeam) {
    services.push({ text: 'Team of movers including a supervisor.', bold: false, color: 'navy' });
  } else if (customTeam) {
    services.push({ text: customTeam, bold: false, color: 'navy' });
  }
  // If useStandardTeam is false and customTeam is empty, team row is cleanly omitted

  // 2. Van sentence
  const vanText = vanSize ? `Large Removals Van (${vanSize} m³)` : `Large Removals Van`;
  services.push({ text: vanText, bold: false, color: 'navy' });

  // 3. Fully insured & basic furniture protection
  if (!isAffordable) {
    services.push({ text: 'Fully insured service', bold: true, color: 'green', italic: true });
    services.push({ text: 'Basic furniture protection (covers, blankets, straps)', bold: true, color: 'green', italic: true });
  } else {
    const insuredEntry = { text: 'Insured service', bold: false, color: 'navy' };
    const existingIdx = services.findIndex(s => /^(fully )?insured service$/i.test(s.text.trim()));
    if (existingIdx !== -1) {
      services[existingIdx] = insuredEntry;
    } else {
      services.push(insuredEntry);
    }
  }

  // 4. Remaining standard items
  services.push({ text: 'Regular arrival time updates on moving day', bold: false, color: 'navy' });
  services.push({ text: 'Items placed in your designated rooms and positioned as requested', bold: false, color: 'navy' });
  services.push({ text: 'Free 72-hour cancellation', bold: false, color: 'navy' });

  return services;
}

function wrapText(text, maxWidth, font, fontSize) {
  if (!text) return [];
  const words = text.split(' ');
  const lines = [];
  let currentLine = '';

  for (const word of words) {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    const testWidth = font.widthOfTextAtSize(testLine, fontSize);
    if (testWidth > maxWidth && currentLine) {
      lines.push(currentLine);
      currentLine = word;
    } else {
      currentLine = testLine;
    }
  }
  if (currentLine) lines.push(currentLine);
  return lines;
}

function formatMoney(val) {
  if (val === undefined || val === null || String(val).trim() === '') return null;
  const rawStr = String(val).trim().replace(/,/g, '');
  const num = parseFloat(rawStr);
  if (isNaN(num) || num < 0) return null;

  if (rawStr.includes('.')) {
    const parts = rawStr.split('.');
    const dec = parts[1];
    if (dec === '' || /^0+$/.test(dec)) {
      return String(Math.round(num));
    }
    if (dec.length === 1) {
      return `${parts[0]}.${dec}0`;
    }
    return `${parts[0]}.${dec}`;
  }

  return num % 1 === 0 ? String(Math.round(num)) : num.toFixed(2);
}

// In-memory template buffer cache to avoid repeated synchronous disk reads
const TEMPLATE_BUFFERS = new Map();

function findTemplateFile(templateDir, templateName) {
  if (!fs.existsSync(templateDir)) return null;
  const files = fs.readdirSync(templateDir);
  if (files.includes(templateName)) return templateName;
  const normTarget = templateName.replace(/\s+/g, ' ').toLowerCase();
  for (const f of files) {
    if (f.replace(/\s+/g, ' ').toLowerCase() === normTarget) {
      return f;
    }
  }
  return null;
}

function getTemplateBuffer(templateDir, templateName) {
  const actualFile = findTemplateFile(templateDir, templateName);
  if (!actualFile) {
    throw new Error(`Template PDF file not found: ${templateName}`);
  }
  if (!TEMPLATE_BUFFERS.has(actualFile)) {
    const templatePath = path.join(templateDir, actualFile);
    TEMPLATE_BUFFERS.set(actualFile, fs.readFileSync(templatePath));
  }
  return TEMPLATE_BUFFERS.get(actualFile);
}

// ISO 32000-1 §7.3.8.1: A PDF stream must always be an indirect object.
// Promote any direct PDFStream nested inside a dictionary or array to a registered indirect PDFRef
// so spec-compliant viewers (Chrome PDFium, Edge, Adobe Acrobat, Preview) render all page content.
function ensureIndirectStreams(pdfDoc) {
  const entries = Array.from(pdfDoc.context.enumerateIndirectObjects());
  const walk = (container) => {
    if (container instanceof PDFDict) {
      for (const [key, val] of container.entries()) {
        if (val instanceof PDFStream) {
          const ref = pdfDoc.context.register(val);
          container.set(key, ref);
          if (val.dict) walk(val.dict);
        } else if (val instanceof PDFDict || val instanceof PDFArray) {
          walk(val);
        }
      }
    } else if (container instanceof PDFArray) {
      for (let i = 0; i < container.size(); i++) {
        const val = container.get(i);
        if (val instanceof PDFStream) {
          const ref = pdfDoc.context.register(val);
          container.set(i, ref);
          if (val.dict) walk(val.dict);
        } else if (val instanceof PDFDict || val instanceof PDFArray) {
          walk(val);
        }
      }
    }
  };
  for (const [, obj] of entries) {
    walk(obj);
  }
}

async function generateQuotation(data, templateDir = './templates_pdf') {
  const templateName = data.template || 'STANDARD.MASTER (1).pdf';
  const cfg = TEMPLATE_CONFIGS[templateName];
  if (!cfg) {
    throw new Error(`Unknown template identifier: ${templateName}`);
  }

  const pdfBytes = getTemplateBuffer(templateDir, templateName);
  const pdfDoc = await PDFDocument.load(pdfBytes);
  ensureIndirectStreams(pdfDoc);
  const page = pdfDoc.getPages()[0];
  const { width, height } = page.getSize();

  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const navyColor = rgb(0.09, 0.05, 0.36);
  const tableTextColor = rgb(0.08, 0.08, 0.12);
  const isAff = templateName.includes('AFF');
  const orangeColor = isAff ? rgb(1.0, 145 / 255, 59 / 255) : rgb(0.851, 0.533, 0.184);
  const purpleLineColor = rgb(114 / 255, 101 / 255, 192 / 255);
  const white = rgb(1, 1, 1);
  const moveCardBg = rgb(236 / 255, 232 / 255, 245 / 255);

  let overflowServices = [];
  let overflowInventory = [];

  // 1. OPTIONAL SERVICES TABLE CORRECTION (All 8 removal templates)
  // Triple wardrobe dismantling — £35
  if (cfg.type !== 'disposal') {
    page.drawRectangle({
      x: 61,
      y: 323,
      width: 175,
      height: 17,
      color: white
    });
    page.drawText('Triple wardrobe dismantling', {
      x: 64,
      y: 327.5,
      size: 11.0,
      font: fontRegular,
      color: tableTextColor
    });
  }

  // 2. ONLINE CUSTOMER SUPPORT: The original text in source PDFs is preserved untouched.

  // 3. CUSTOMER NAME & UNDERLINES
  if (cfg.hasName && cfg.nameBox) {
    if (cfg.nameBox.mask) {
      const m = cfg.nameBox.mask;
      page.drawRectangle({ x: m.x, y: m.y, width: m.w, height: m.h, color: white });
    }

    const custName = (data.customerName || '').trim();
    if (custName) {
      const t = cfg.nameBox.text;
      let fontSize = t.size;
      const maxNameW = (cfg.nameBox.mask ? cfg.nameBox.mask.w : 140) - 8;
      if (fontBold.widthOfTextAtSize(custName, fontSize) > maxNameW) {
        while (fontSize > 8 && fontBold.widthOfTextAtSize(custName, fontSize) > maxNameW) {
          fontSize -= 0.5;
        }
      }
      let textX = t.x;
      if (t.centerX) {
        textX = Math.round(t.centerX - fontBold.widthOfTextAtSize(custName, fontSize) / 2);
      }
      page.drawText(custName, { x: textX, y: t.y, size: fontSize, font: fontBold, color: navyColor });
    }

    if (cfg.nameBox.underline) {
      const u = cfg.nameBox.underline;
      page.drawLine({ start: { x: u.x1, y: u.y }, end: { x: u.x2, y: u.y }, thickness: 1.2, color: purpleLineColor });
    }
  }

  // 4. PRICES & UNDERLINES
  if (cfg.type === 'single' || cfg.type === 'disposal') {
    if (cfg.priceBox && cfg.priceBox.mask) {
      const m = cfg.priceBox.mask;
      page.drawRectangle({ x: m.x, y: m.y, width: m.w, height: m.h, color: white });
    }
    if (cfg.customerBoxDivider) {
      const cbd = cfg.customerBoxDivider;
      page.drawLine({
        start: { x: cbd.x1, y: cbd.y },
        end: { x: cbd.x2, y: cbd.y },
        thickness: cbd.thickness || 1.1,
        color: cbd.color || rgb(209 / 255, 202 / 255, 227 / 255)
      });
    }
    const formatted = formatMoney(data.price);
    if (formatted !== null) {
      const t = cfg.priceBox.text;
      const priceStr = `£${formatted}`;
      let textX = t.x;
      if (t.centerX) {
        textX = Math.round(t.centerX - fontBold.widthOfTextAtSize(priceStr, t.size) / 2);
      }
      page.drawText(priceStr, { x: textX, y: t.y, size: t.size, font: fontBold, color: orangeColor });
    }
    if (cfg.priceBox.rightBorder) {
      const rb = cfg.priceBox.rightBorder;
      page.drawLine({ start: { x: rb.x, y: rb.y1 }, end: { x: rb.x, y: rb.y2 }, thickness: 1.2, color: purpleLineColor });
    }
    if (cfg.priceBox.bottomLine) {
      const bl = cfg.priceBox.bottomLine;
      page.drawLine({ start: { x: bl.x1, y: bl.y }, end: { x: bl.x2, y: bl.y }, thickness: 1.2, color: purpleLineColor });
    }
  } else if (cfg.type === 'dual') {
    if (cfg.oneManBox && cfg.oneManBox.mask) {
      const m1 = cfg.oneManBox.mask;
      page.drawRectangle({ x: m1.x, y: m1.y, width: m1.w, height: m1.h, color: white });
    }
    if (cfg.twoPeopleBox && cfg.twoPeopleBox.mask) {
      const m2 = cfg.twoPeopleBox.mask;
      page.drawRectangle({ x: m2.x, y: m2.y, width: m2.w, height: m2.h, color: white });
    }

    const f1 = formatMoney(data.oneManPrice);
    if (f1 !== null) {
      page.drawText(`£${f1}`, {
        x: cfg.oneManBox.text.x,
        y: cfg.oneManBox.text.y,
        size: cfg.oneManBox.text.size,
        font: fontBold,
        color: orangeColor
      });
    }

    const f2 = formatMoney(data.twoPeoplePrice);
    if (f2 !== null) {
      page.drawText(`£${f2}`, {
        x: cfg.twoPeopleBox.text.x,
        y: cfg.twoPeopleBox.text.y,
        size: cfg.twoPeopleBox.text.size,
        font: fontBold,
        color: orangeColor
      });
    }

    if (cfg.oneManBox.underline) {
      const u = cfg.oneManBox.underline;
      page.drawLine({ start: { x: u.x1, y: u.y }, end: { x: u.x2, y: u.y }, thickness: 1.2, color: purpleLineColor });
    }
    if (cfg.twoPeopleBox.underline) {
      const u = cfg.twoPeopleBox.underline;
      page.drawLine({ start: { x: u.x1, y: u.y }, end: { x: u.x2, y: u.y }, thickness: 1.2, color: purpleLineColor });
    }
  }

  // 5. REFERENCE (All non-hourly templates)
  if (cfg.type !== 'hourly' && cfg.refBox && cfg.refBox.text) {
    if (cfg.refBox.mask) {
      const m = cfg.refBox.mask;
      page.drawRectangle({ x: m.x, y: m.y, width: m.w, height: m.h, color: white });
    }
    const refVal = (data.reference || '').trim();
    if (refVal) {
      page.drawText(`Ref: ${refVal}`, {
        x: cfg.refBox.text.x,
        y: cfg.refBox.text.y,
        size: cfg.refBox.text.size,
        font: fontRegular,
        color: navyColor
      });
    }
  }

  // 6. REMOVAL MOVE DETAILS (Date, Volume, Mileage, Duration, FROM, TO)
  if (cfg.type !== 'disposal') {
    // Date & Volume
    const dvm = cfg.dateVolBox.mask;
    page.drawRectangle({ x: dvm.x, y: dvm.y, width: dvm.w, height: dvm.h, color: moveCardBg });

    const formattedDate = formatDate(data.date);
    const hasVol = data.volume !== undefined && data.volume !== null && String(data.volume).trim() !== '';
    const volText = hasVol ? `${String(data.volume).trim()} m³` : '';

    let dvCombined = '';
    if (formattedDate && volText) dvCombined = `${formattedDate} | ${volText}`;
    else if (formattedDate) dvCombined = formattedDate;
    else if (volText) dvCombined = volText;

    if (dvCombined) {
      let dvSize = cfg.dateVolBox.text.size;
      const maxDvW = 745 - cfg.dateVolBox.text.x;
      while (dvSize > 7.5 && fontBold.widthOfTextAtSize(dvCombined, dvSize) > maxDvW) {
        dvSize -= 0.5;
      }
      page.drawText(dvCombined, {
        x: cfg.dateVolBox.text.x,
        y: cfg.dateVolBox.text.y,
        size: dvSize,
        font: fontBold,
        color: navyColor
      });
    }

    // Mileage & Duration
    const mdm = cfg.milDurBox.mask;
    page.drawRectangle({ x: mdm.x, y: mdm.y, width: mdm.w, height: mdm.h, color: moveCardBg });

    const hasMileage = data.mileage !== undefined && data.mileage !== null && String(data.mileage).trim() !== '';
    const milVal = hasMileage ? Number(data.mileage) : null;
    const milText = hasMileage ? `(${String(data.mileage).trim()} ${milVal === 1 ? 'mile' : 'miles'})` : '';

    const hasHours = data.durationHours !== undefined && data.durationHours !== null && String(data.durationHours).trim() !== '';
    const hasMinutes = data.durationMinutes !== undefined && data.durationMinutes !== null && String(data.durationMinutes).trim() !== '';

    let durText = '';
    if (hasHours && hasMinutes) durText = `${String(data.durationHours).trim()}h ${String(data.durationMinutes).trim()}min`;
    else if (hasHours) durText = `${String(data.durationHours).trim()}h`;
    else if (hasMinutes) durText = `${String(data.durationMinutes).trim()}min`;

    let mdCombined = '';
    if (milText && durText) mdCombined = `${milText} ${durText}`;
    else if (milText) mdCombined = milText;
    else if (durText) mdCombined = durText;

    if (mdCombined) {
      page.drawText(mdCombined, {
        x: cfg.milDurBox.text.x,
        y: cfg.milDurBox.text.y,
        size: cfg.milDurBox.text.size,
        font: fontRegular,
        color: navyColor
      });
    }

    // FROM (Collection Location + Access) - Bold, same size as FROM label (13.5pt)
    const fm = cfg.fromBox.mask;
    page.drawRectangle({ x: fm.x, y: fm.y, width: fm.w, height: fm.h, color: moveCardBg });
    const fromLoc = (data.collectionLocation || '').trim();
    const fromAcc = (data.collectionAccess || '').trim();
    let fromCombined = '';
    if (fromLoc && fromAcc) fromCombined = `${fromLoc} — ${fromAcc}`;
    else if (fromLoc) fromCombined = fromLoc;
    else if (fromAcc) fromCombined = fromAcc;

    if (fromCombined) {
      const lines = wrapText(fromCombined, fm.w - 10, fontBold, cfg.fromBox.text.size);
      let cy = cfg.fromBox.text.y;
      for (const l of lines.slice(0, 2)) {
        page.drawText(l, { x: cfg.fromBox.text.x, y: cy, size: cfg.fromBox.text.size, font: fontBold, color: navyColor });
        cy -= 16;
      }
    }

    // TO (Delivery Location + Access) - Bold, same size as TO label (13.5pt)
    const tm = cfg.toBox.mask;
    page.drawRectangle({ x: tm.x, y: tm.y, width: tm.w, height: tm.h, color: moveCardBg });
    const toLoc = (data.deliveryLocation || '').trim();
    const toAcc = (data.deliveryAccess || '').trim();
    let toCombined = '';
    if (toLoc && toAcc) toCombined = `${toLoc} — ${toAcc}`;
    else if (toLoc) toCombined = toLoc;
    else if (toAcc) toCombined = toAcc;

    if (toCombined) {
      const lines = wrapText(toCombined, tm.w - 10, fontBold, cfg.toBox.text.size);
      let cy = cfg.toBox.text.y;
      for (const l of lines.slice(0, 2)) {
        page.drawText(l, { x: cfg.toBox.text.x, y: cy, size: cfg.toBox.text.size, font: fontBold, color: navyColor });
        cy -= 16;
      }
    }
  }

  // 7. DISPOSAL SPECIFIC FIELDS
  if (cfg.type === 'disposal') {
    const dispCardBg = rgb(244 / 255, 241 / 255, 252 / 255);
    // Clear ONLY the original "NR" placeholder (x=495.4, y=796.9) seamlessly without touching line at y=782
    page.drawRectangle({ x: 486, y: 792, width: 80, height: 22, color: dispCardBg });

    const colLoc = (data.collectionLocation || '').trim();
    const colAcc = (data.collectionAccess || '').trim();
    let colCombined = '';
    if (colLoc && colAcc) colCombined = `${colLoc} — ${colAcc}`;
    else if (colLoc) colCombined = colLoc;
    else if (colAcc) colCombined = colAcc;

    let cy = 854;
    if (colCombined) {
      // Bold, same font size as POSTCODE: label (13.5pt), directly below POSTCODE:
      const lines = wrapText(colCombined, 225, fontBold, 13.5);
      for (const l of lines.slice(0, 2)) {
        page.drawText(l, { x: 486, y: cy, size: 13.5, font: fontBold, color: navyColor });
        cy -= 17;
      }
    } else {
      cy -= 17;
    }

    const hasVol = data.volume !== undefined && data.volume !== null && String(data.volume).trim() !== '';
    if (hasVol) {
      cy -= 3;
      page.drawText(`Estimated Volume: ${String(data.volume).trim()} m³`, {
        x: 486,
        y: cy,
        size: 11,
        font: fontBold,
        color: navyColor
      });
      cy -= 16;
    }

    const formattedDate = formatDate(data.date);
    if (formattedDate) {
      if (!hasVol) cy -= 3;
      page.drawText(`Date: ${formattedDate}`, {
        x: 486,
        y: cy,
        size: 10.5,
        font: fontBold,
        color: navyColor
      });
      cy -= 16;
    }

    // Repair 1: Reconnect the customer details card bottom border directly above Ref
    page.drawLine({
      start: { x: 26, y: 751.5 },
      end: { x: 425, y: 751.5 },
      thickness: 1.2,
      color: purpleLineColor
    });

    // Repair 2: Restore the Collection Details horizontal line across its full intended length
    page.drawLine({
      start: { x: 492, y: 782 },
      end: { x: 723, y: 782 },
      thickness: 1.2,
      color: purpleLineColor
    });
  }

  // 8. UNIFIED INCLUDED SERVICES (Default services + Additional included services)
  const defaultServicesList = buildTemplateDefaultServices(templateName, data);
  const rawAdditionalServices = (data.additionalServices || [])
    .map(s => (typeof s === 'string' ? s : s.text || '').trim())
    .filter(s => s.length > 0);
  // Avoid duplicate "Insured service" entry on AFF templates if already present in default list
  const additionalServices = isAff
    ? rawAdditionalServices.filter(s => !/^(fully )?insured service$/i.test(s))
    : rawAdditionalServices;

  const isDisposal = cfg.type === 'disposal';
  const sBox = cfg.servicesBox || {
    mask: { x: 20, y: isDisposal ? 555 : 665, w: 440, h: isDisposal ? 115 : 185 },
    startY: isDisposal ? 660.8 : 839.1,
    defaultX: isDisposal ? 28 : 26,
    defaultW: 415,
    defaultH: isDisposal ? 115 : 185
  };

  // Cleanly mask the default services area in the template PDF
  page.drawRectangle({
    x: sBox.mask.x,
    y: sBox.mask.y,
    width: sBox.mask.w,
    height: sBox.mask.h,
    color: white
  });

  const unifiedList = [
    ...defaultServicesList.map(s => ({ ...s, isDefault: true })),
    ...additionalServices.map(s => ({ text: s, bold: false, color: 'navy', isDefault: false }))
  ];

  // In Live Preview, the HTML overlay renders the services box cleanly so we don't draw duplicate text underneath.
  // For downloads/exports (!data.forPreview), render the full unified list into the PDF.
  if (!data.forPreview) {
    const sL = data.servicesLayout || {};

    const defaultFontSize = 13.0;
    const defaultSpacing = 1.35;

    const fSize = (sL.fontSize !== undefined && sL.fontSize !== null) ? Number(sL.fontSize) : defaultFontSize;
    const lineSpacingMult = (sL.lineSpacing !== undefined && sL.lineSpacing !== null) ? Number(sL.lineSpacing) : defaultSpacing;
    const startX = (sL.x !== undefined && sL.x !== null) ? Number(sL.x) : sBox.defaultX;
    const boxW = (sL.w !== undefined && sL.w !== null) ? Number(sL.w) : sBox.defaultW;
    const checkX = startX;
    const textX = startX + (isDisposal ? 18 : 17);
    const maxTextW = boxW - 25;

    let cy = (sL.y !== undefined && sL.y !== null) ? Number(sL.y) : sBox.startY;
    const rowStep = Math.max(16, Math.round(fSize * lineSpacingMult * 1.45));

    for (const item of unifiedList) {
      const isGreen = item.color === 'green';
      const itemFont = item.bold ? fontBold : fontRegular;
      const itemColor = isGreen ? rgb(0.18, 0.55, 0.34) : navyColor;

      if (isDisposal) {
        drawDisposalCheck(page, checkX, cy - 1, navyColor);
      } else {
        drawCheckmark(page, checkX, cy - 1, rgb(0.18, 0.55, 0.34));
      }

      const lines = wrapText(item.text, maxTextW, itemFont, fSize);
      let lineY = cy;
      for (const line of lines) {
        page.drawText(line, {
          x: textX,
          y: lineY,
          size: fSize,
          font: itemFont,
          color: itemColor
        });
        lineY -= Math.round(fSize * lineSpacingMult);
      }
      cy -= Math.max(rowStep, (cy - lineY) + 3);
    }
  }

  // 9. INVENTORY (Standard, Standard.AFF, Disposal, and Interactive 4 Templates)
  if (cfg.hasInventory) {
    const rawInv = (data.inventory || '').trim();

    if (cfg.isInventoryEditable) {
      const isDisposal = cfg.type === 'disposal';
      const defaultInvX = isDisposal ? 145 : 45;
      const defaultInvTopY = isDisposal ? 522 : 660;
      const defaultInvW = isDisposal ? 275 : 380;
      const defaultInvH = isDisposal ? 45 : 74;

      const rawL = data.inventoryLayout || {};
      const invX = (rawL.x !== null && rawL.x !== undefined) ? Number(rawL.x) : defaultInvX;
      const invTopY = (rawL.y !== null && rawL.y !== undefined) ? Number(rawL.y) : defaultInvTopY;
      const invW = (rawL.w !== null && rawL.w !== undefined) ? Number(rawL.w) : (data.inventoryWidth || defaultInvW);
      const invH = (rawL.h !== null && rawL.h !== undefined) ? Number(rawL.h) : (data.inventoryHeight || defaultInvH);
      const fSize = (rawL.fontSize !== null && rawL.fontSize !== undefined) ? Number(rawL.fontSize) : (data.inventoryFontSize || (isDisposal ? 11 : 10.5));
      const lSpacing = (rawL.lineSpacing !== null && rawL.lineSpacing !== undefined) ? Number(rawL.lineSpacing) : (data.inventoryLineSpacing || 1.3);

      if (isDisposal) {
        page.drawRectangle({ x: cfg.invBox.mask.x, y: cfg.invBox.mask.y, width: cfg.invBox.mask.w, height: cfg.invBox.mask.h, color: white });
      } else {
        const bottomY = Math.max(576, invTopY - invH);
        const maskH = Math.min(invH + 6, 672 - bottomY);
        page.drawRectangle({ x: Math.max(35, invX - 5), y: bottomY, width: Math.min(420, invW + 10), height: maskH, color: white });
      }

      // In Live Preview, the HTML editor overlay displays the inventory so do not draw duplicate text on canvas.
      // For downloads/exports (!data.forPreview), render the inventory text onto the PDF.
      if (!data.forPreview && rawInv) {
        const lineH = fSize * lSpacing;
        const invFont = isDisposal ? fontBold : fontRegular;
        const invLines = rawInv.split(/\r?\n/).flatMap(line => {
          const trimmed = line.trim();
          return trimmed ? wrapText(trimmed, invW - 10, invFont, fSize) : [];
        });

        const maxVisibleLines = Math.max(1, Math.floor(invH / lineH));
        let curY = isDisposal ? (cfg.invBox.text.y) : (invTopY - fSize + 2);

        for (const line of invLines.slice(0, maxVisibleLines)) {
          page.drawText(line, {
            x: isDisposal ? invX : (invX + 4),
            y: curY,
            size: fSize,
            font: invFont,
            color: navyColor
          });
          curY -= lineH;
        }

        if (invLines.length > maxVisibleLines) {
          overflowInventory = invLines.slice(maxVisibleLines);
        }
      }
    } else if (templateName.startsWith('STANDARD')) {
      // Standard & Standard.AFF:
      // Mask ONLY the placeholder area (y=595..627) safely below Inventory (y=642.9) and above Optional Services (y=570.3).
      page.drawRectangle({ x: 30, y: 595, width: 405, height: 32, color: white });

      let sentence = '';
      let rawDesc = (data.propertyDescription !== undefined ? data.propertyDescription : (data.inventory || '')).trim();
      rawDesc = rawDesc.replace(/[\r\n]+/g, ', ').replace(/\s+/g, ' ').trim();
      if (rawDesc) {
        if (/^standard items for\s+/i.test(rawDesc)) {
          sentence = rawDesc;
        } else {
          sentence = `Standard items for ${rawDesc}`;
        }
      }

      if (sentence) {
        let fSize = (cfg.invBox && cfg.invBox.text && cfg.invBox.text.size) || 12;
        const inventoryCenterX = (cfg.invBox && cfg.invBox.text && cfg.invBox.text.centerX) || 203;
        const maxW = 390;
        let textWidth = fontBold.widthOfTextAtSize(sentence, fSize);
        if (textWidth > maxW) {
          while (fSize > 8 && fontBold.widthOfTextAtSize(sentence, fSize) > maxW) {
            fSize -= 0.5;
          }
          textWidth = fontBold.widthOfTextAtSize(sentence, fSize);
        }
        const textX = Math.round(inventoryCenterX - textWidth / 2);
        page.drawText(sentence, {
          x: textX,
          y: (cfg.invBox && cfg.invBox.text && cfg.invBox.text.y) || 609,
          size: fSize,
          font: fontBold,
          color: navyColor
        });
      }
    }
  }

  // 10. CONTINUATION PAGE (If overflow exists)
  if (overflowServices.length > 0 || overflowInventory.length > 0) {
    const contPage = pdfDoc.addPage([width, height]);

    contPage.drawRectangle({ x: 0, y: height - 80, width: width, height: 80, color: navyColor });
    contPage.drawText('VANOOO REMOVALS', { x: 40, y: height - 48, size: 22, font: fontBold, color: white });
    contPage.drawText('QUOTATION CONTINUATION PAGE', { x: 40, y: height - 68, size: 11, font: fontRegular, color: rgb(0.85, 0.85, 0.95) });

    let headerInfoX = width - 260;
    let headerInfoY = height - 35;
    if (cfg.hasName && data.customerName && data.customerName.trim()) {
      contPage.drawText(`Customer: ${data.customerName.trim()}`, { x: headerInfoX, y: headerInfoY, size: 10, font: fontBold, color: white });
      headerInfoY -= 14;
    }
    if (cfg.type !== 'hourly' && data.reference && data.reference.trim()) {
      contPage.drawText(`Reference: ${data.reference.trim()}`, { x: headerInfoX, y: headerInfoY, size: 10, font: fontBold, color: white });
      headerInfoY -= 14;
    }
    if (data.date && data.date.trim()) {
      contPage.drawText(`Date: ${formatDate(data.date)}`, { x: headerInfoX, y: headerInfoY, size: 9.5, font: fontRegular, color: rgb(0.9, 0.9, 0.95) });
    }

    let curY = height - 120;

    if (overflowServices.length > 0) {
      contPage.drawRectangle({ x: 40, y: curY - 5, width: width - 80, height: 25, color: rgb(0.93, 0.94, 0.98) });
      contPage.drawText('ADDITIONAL INCLUDED SERVICES (CONTINUED)', { x: 50, y: curY + 2, size: 11, font: fontBold, color: navyColor });
      curY -= 25;

      for (const s of overflowServices) {
        const svcLines = wrapText(s, width - 130, fontBold, 10);
        drawCheckmark(contPage, 50, curY, rgb(0.18, 0.55, 0.34));
        for (const sl of svcLines) {
          contPage.drawText(sl, { x: 68, y: curY, size: 10, font: fontBold, color: navyColor });
          curY -= 15;
        }
        curY -= 4;
      }
      curY -= 16;
    }

    if (overflowInventory.length > 0) {
      contPage.drawRectangle({ x: 40, y: curY - 5, width: width - 80, height: 25, color: rgb(0.93, 0.94, 0.98) });
      contPage.drawText('INVENTORY (CONTINUED)', { x: 50, y: curY + 2, size: 11, font: fontBold, color: navyColor });
      curY -= 25;

      for (const line of overflowInventory) {
        contPage.drawText(line, { x: 55, y: curY, size: 10, font: fontRegular, color: navyColor });
        curY -= 15;
      }
    }

    contPage.drawRectangle({ x: 0, y: 0, width: width, height: 40, color: navyColor });
    contPage.drawText('vanooo.co.uk  |  +44 7366 617592  |  Info@vanooo.co.uk', { x: 40, y: 15, size: 9.5, font: fontRegular, color: white });
    contPage.drawText('13 Kingfisher Close, Cringleford, Norwich', { x: width - 240, y: 15, size: 9.5, font: fontRegular, color: white });
  }

  ensureIndirectStreams(pdfDoc);
  const savedBytes = await pdfDoc.save({ useObjectStreams: false });
  if (!savedBytes || savedBytes.length < 100) {
    throw new Error('Generated PDF buffer is unexpectedly empty.');
  }
  return savedBytes;
}

module.exports = {
  TEMPLATES,
  TEMPLATE_CONFIGS,
  generateQuotation,
  formatDate,
  buildTemplateDefaultServices,
  getTemplateBuffer,
  findTemplateFile
};
