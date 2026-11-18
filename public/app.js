// Vanooo Removals Quotation Application

if (window.pdfjsLib) {
  pdfjsLib.GlobalWorkerOptions.workerSrc = 'lib/pdf.worker.min.js';
}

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

const EDITABLE_INVENTORY_TEMPLATES = [
  'FIXED. MASTER.pdf',
  'FIXED.AFF MASTER.pdf',
  '12 MAN  MASTER.pdf',
  '12 MAN.AFF MASTER.pdf',
  'DISPOSAL.  MASTER.pdf'
];

const state = {
  selectedTemplate: 'STANDARD.MASTER (1).pdf',
  currentPdfBytes: null,
  currentPdfDoc: null,
  currentPageNum: 1,
  totalPageCount: 1,
  zoomMode: 'fit', // 'fit' or 'manual'
  zoomScale: 1.0,
  servicesAnswer: null, // null (unanswered), true (Yes), false (No)
  additionalServices: [],
  useStandardTeam: true,
  teamDesc: '',
  vanSize: '',
  savedNonHourlyRef: '',
  debounceTimer: null,
  renderSeq: 0,
  activeFetchController: null,
  activeRenderTask: null,
  servicesOverrides: {
    x: null,
    y: null,
    width: null,
    height: null,
    fontSize: null,
    lineSpacing: 1.35
  },
  inventoryOverrides: {
    x: null,
    y: null,
    width: null,
    height: null,
    fontSize: null,
    lineSpacing: 1.3
  },
  activeDragTarget: null,
  activeDragHandle: null,
  dragStartX: 0,
  dragStartY: 0,
  dragStartBoxX: 0,
  dragStartBoxY: 0,
  dragStartW: 0,
  dragStartH: 0
};

const el = {
  templateSelect: document.getElementById('templateSelect'),
  groupHourlyNotice: document.getElementById('groupHourlyNotice'),
  hourlyRatesDisplay: document.getElementById('hourlyRatesDisplay'),
  groupSinglePrice: document.getElementById('groupSinglePrice'),
  labelSinglePrice: document.getElementById('labelSinglePrice'),
  groupOneManPrice: document.getElementById('groupOneManPrice'),
  groupTwoPeoplePrice: document.getElementById('groupTwoPeoplePrice'),
  groupCustomerName: document.getElementById('groupCustomerName'),
  groupReference: document.getElementById('groupReference'),
  groupDeliveryRow: document.getElementById('groupDeliveryRow'),
  groupMileage: document.getElementById('groupMileage'),
  groupHours: document.getElementById('groupHours'),
  groupMinutes: document.getElementById('groupMinutes'),
  groupVanSize: document.getElementById('groupVanSize'),
  inputVanSize: document.getElementById('inputVanSize'),
  errVanSize: document.getElementById('errVanSize'),
  cardInventory: document.getElementById('cardInventory'),

  inputPrice: document.getElementById('inputPrice'),
  inputOneManPrice: document.getElementById('inputOneManPrice'),
  inputTwoPeoplePrice: document.getElementById('inputTwoPeoplePrice'),
  inputCustomerName: document.getElementById('inputCustomerName'),
  inputReference: document.getElementById('inputReference'),
  inputDate: document.getElementById('inputDate'),
  inputColLocation: document.getElementById('inputColLocation'),
  inputColAccess: document.getElementById('inputColAccess'),
  inputDelLocation: document.getElementById('inputDelLocation'),
  inputDelAccess: document.getElementById('inputDelAccess'),
  inputVolume: document.getElementById('inputVolume'),
  inputMileage: document.getElementById('inputMileage'),
  inputDurationHours: document.getElementById('inputDurationHours'),
  inputDurationMinutes: document.getElementById('inputDurationMinutes'),
  groupStandardPropertyDesc: document.getElementById('groupStandardPropertyDesc'),
  inputPropertyDesc: document.getElementById('inputPropertyDesc'),
  groupGeneralInventory: document.getElementById('groupGeneralInventory'),
  inputInventory: document.getElementById('inputInventory'),

  errPrice: document.getElementById('errPrice'),
  errOneManPrice: document.getElementById('errOneManPrice'),
  errTwoPeoplePrice: document.getElementById('errTwoPeoplePrice'),
  errDate: document.getElementById('errDate'),
  errVolume: document.getElementById('errVolume'),
  errMileage: document.getElementById('errMileage'),
  errHours: document.getElementById('errHours'),
  errMinutes: document.getElementById('errMinutes'),

  cardTeamDesc: document.getElementById('cardTeamDesc'),
  labelTeamSection: document.getElementById('labelTeamSection'),
  questionTeamDesc: document.getElementById('questionTeamDesc'),
  btnTeamYes: document.getElementById('btnTeamYes'),
  btnTeamNo: document.getElementById('btnTeamNo'),
  teamSentencePreview: document.getElementById('teamSentencePreview'),
  textDefaultTeamSentence: document.getElementById('textDefaultTeamSentence'),
  groupCustomTeamDesc: document.getElementById('groupCustomTeamDesc'),
  labelCustomTeam: document.getElementById('labelCustomTeam'),
  inputTeamDesc: document.getElementById('inputTeamDesc'),

  btnServicesYes: document.getElementById('btnServicesYes'),
  btnServicesNo: document.getElementById('btnServicesNo'),
  servicesContainer: document.getElementById('servicesContainer'),
  servicesItems: document.getElementById('servicesItems'),
  btnAddService: document.getElementById('btnAddService'),

  btnNewQuotation: document.getElementById('btnNewQuotation'),
  btnReviewModal: document.getElementById('btnReviewModal'),
  btnDownloadPdf: document.getElementById('btnDownloadPdf'),
  btnDownloadPng: document.getElementById('btnDownloadPng'),
  btnDownloadZip: document.getElementById('btnDownloadZip'),

  errorBanner: document.getElementById('errorBanner'),
  errorBannerText: document.getElementById('errorBannerText'),
  btnCloseError: document.getElementById('btnCloseError'),

  previewViewport: document.getElementById('previewViewport'),
  canvasWrapper: document.getElementById('canvasWrapper'),
  previewCanvas: document.getElementById('previewCanvas'),
  loadingOverlay: document.getElementById('loadingOverlay'),
  pageIndicator: document.getElementById('pageIndicator'),
  btnPrevPage: document.getElementById('btnPrevPage'),
  btnNextPage: document.getElementById('btnNextPage'),
  btnZoomIn: document.getElementById('btnZoomIn'),
  btnZoomOut: document.getElementById('btnZoomOut'),
  btnZoomFit: document.getElementById('btnZoomFit'),
  zoomLevel: document.getElementById('zoomLevel'),

  reviewModal: document.getElementById('reviewModal'),
  btnCloseReview: document.getElementById('btnCloseReview'),
  btnReviewEdit: document.getElementById('btnReviewEdit'),
  btnReviewDownloadPdf: document.getElementById('btnReviewDownloadPdf'),
  btnReviewDownloadPng: document.getElementById('btnReviewDownloadPng'),
  reviewSummaryContent: document.getElementById('reviewSummaryContent'),

  // Live Services Overlay Elements
  liveServicesOverlay: document.getElementById('liveServicesOverlay'),
  liveServicesToolbar: document.getElementById('liveServicesToolbar'),
  servicesDragHandle: document.getElementById('servicesDragHandle'),
  liveServicesBox: document.getElementById('liveServicesBox'),
  liveServicesList: document.getElementById('liveServicesList'),
  btnServicesFontDec: document.getElementById('btnServicesFontDec'),
  btnServicesFontInc: document.getElementById('btnServicesFontInc'),
  servicesFontSizeDisplay: document.getElementById('servicesFontSizeDisplay'),
  btnServicesSpaceDec: document.getElementById('btnServicesSpaceDec'),
  btnServicesSpaceInc: document.getElementById('btnServicesSpaceInc'),
  servicesSpaceDisplay: document.getElementById('servicesSpaceDisplay'),
  btnServicesReset: document.getElementById('btnServicesReset'),

  // Live Inventory Overlay Elements
  liveInventoryOverlay: document.getElementById('liveInventoryOverlay'),
  liveInvToolbar: document.getElementById('liveInvToolbar'),
  invDragHandle: document.getElementById('invDragHandle'),
  liveInvBox: document.getElementById('liveInvBox'),
  liveInvEditor: document.getElementById('liveInvEditor'),
  btnInvFontDec: document.getElementById('btnInvFontDec'),
  btnInvFontInc: document.getElementById('btnInvFontInc'),
  invFontSizeDisplay: document.getElementById('invFontSizeDisplay'),
  btnInvSpaceDec: document.getElementById('btnInvSpaceDec'),
  btnInvSpaceInc: document.getElementById('btnInvSpaceInc'),
  invSpaceDisplay: document.getElementById('invSpaceDisplay'),
  btnInvReset: document.getElementById('btnInvReset')
};

function init() {
  populateTemplateSelect();
  bindEvents();
  initServicesOverlayEvents();
  initInventoryOverlayEvents();
  updateFieldVisibility();
  triggerPreviewUpdate(true);
}

function populateTemplateSelect() {
  el.templateSelect.innerHTML = '';
  TEMPLATES.forEach(name => {
    const opt = document.createElement('option');
    opt.value = name;
    opt.textContent = name;
    if (name === state.selectedTemplate) opt.selected = true;
    el.templateSelect.appendChild(opt);
  });
}

function showError(msg) {
  el.errorBannerText.textContent = msg;
  el.errorBanner.classList.remove('hidden');
}

function hideError() {
  el.errorBanner.classList.add('hidden');
  el.errorBannerText.textContent = '';
}

function updateFieldVisibility() {
  const t = state.selectedTemplate;
  const isHourly = t.includes('HOURLY');
  const isLuton = t.includes('LUTON');
  const isTransit = t.includes('TRANSIT');
  const isDisposal = t.includes('DISPOSAL');
  const isDualPrice = t.includes('12 MAN');

  // Price inputs
  if (isHourly) {
    el.groupSinglePrice.classList.add('hidden');
    el.groupOneManPrice.classList.add('hidden');
    el.groupTwoPeoplePrice.classList.add('hidden');
    el.groupHourlyNotice.classList.remove('hidden');
    if (isLuton) {
      el.hourlyRatesDisplay.innerHTML = '<span>0-Man: £40/hr</span><span>1-Man: £55/hr</span><span>2-Man: £70/hr</span>';
    } else if (isTransit) {
      el.hourlyRatesDisplay.innerHTML = '<span>0-Man: £35/hr</span><span>1-Man: £50/hr</span><span>2-Man: £65/hr</span>';
    }
  } else if (isDualPrice) {
    el.groupSinglePrice.classList.add('hidden');
    el.groupOneManPrice.classList.remove('hidden');
    el.groupTwoPeoplePrice.classList.remove('hidden');
    el.groupHourlyNotice.classList.add('hidden');
  } else {
    el.groupSinglePrice.classList.remove('hidden');
    el.groupOneManPrice.classList.add('hidden');
    el.groupTwoPeoplePrice.classList.add('hidden');
    el.groupHourlyNotice.classList.add('hidden');
    el.labelSinglePrice.textContent = isDisposal
      ? 'Total disposal price (£)'
      : 'Removal Service price (£)';
  }

  // Customer name & Reference (hidden on hourly)
  el.groupCustomerName.classList.toggle('hidden', isHourly);
  if (el.groupReference) el.groupReference.classList.toggle('hidden', isHourly);

  if (isHourly) {
    if (el.inputReference && el.inputReference.value) {
      state.savedNonHourlyRef = el.inputReference.value;
      el.inputReference.value = '';
    }
  } else {
    if (state.savedNonHourlyRef && el.inputReference && !el.inputReference.value) {
      el.inputReference.value = state.savedNonHourlyRef;
    }
  }

  // Delivery & Mileage & Duration (hidden on disposal)
  el.groupDeliveryRow.classList.toggle('hidden', isDisposal);
  el.groupMileage.classList.toggle('hidden', isDisposal);
  el.groupHours.classList.toggle('hidden', isDisposal);
  el.groupMinutes.classList.toggle('hidden', isDisposal);

  // Inventory vs Property Description
  el.cardInventory.classList.toggle('hidden', isHourly);
  const isStandard = state.selectedTemplate.startsWith('STANDARD');
  if (el.groupStandardPropertyDesc && el.groupGeneralInventory) {
    el.groupStandardPropertyDesc.classList.toggle('hidden', !isStandard);
    el.groupGeneralInventory.classList.toggle('hidden', isStandard);
  }

  // Van size & Team description (Hidden on Hourly, visible on all 7 non-hourly)
  if (el.groupVanSize) el.groupVanSize.classList.toggle('hidden', isHourly);
  if (el.cardTeamDesc) {
    el.cardTeamDesc.classList.toggle('hidden', isHourly);
    if (!isHourly) {
      if (isDisposal) {
        if (el.labelTeamSection) el.labelTeamSection.textContent = 'Team/staff description';
        if (el.questionTeamDesc) el.questionTeamDesc.textContent = 'Use the standard team/staff description?';
        if (el.labelCustomTeam) el.labelCustomTeam.textContent = 'Team/staff description';
        if (el.inputTeamDesc) el.inputTeamDesc.placeholder = 'e.g. 2 Porters';
        updateDisposalDefaultSentenceDisplay();
      } else {
        if (el.labelTeamSection) el.labelTeamSection.textContent = 'Team description';
        if (el.questionTeamDesc) el.questionTeamDesc.textContent = 'Use the standard team description?';
        if (el.labelCustomTeam) el.labelCustomTeam.textContent = 'Team description';
        if (el.inputTeamDesc) el.inputTeamDesc.placeholder = 'e.g. Team of movers including two supervisors.';
        if (el.textDefaultTeamSentence) el.textDefaultTeamSentence.textContent = 'Team of movers including a supervisor.';
      }
    }
  }
}

function updateDisposalDefaultSentenceDisplay() {
  if (!el.textDefaultTeamSentence) return;
  const vs = el.inputVanSize ? el.inputVanSize.value.trim() : '';
  const vp = vs ? `Large removal van (${vs} m³)` : `Large removal van`;
  el.textDefaultTeamSentence.textContent = `Staff and ${vp}, fits all the items`;
}

// Validate supplied values only; blank inputs are always valid
function validateInputs() {
  let valid = true;

  function checkMoney(input, errEl, label) {
    const v = input.value.trim();
    errEl.textContent = '';
    input.classList.remove('input-invalid');
    if (v === '') return true;
    const n = Number(v);
    if (isNaN(n) || n < 0 || !/^\d+(\.\d{1,2})?$/.test(v)) {
      errEl.textContent = `${label} must be non-negative with up to 2 decimal places.`;
      input.classList.add('input-invalid');
      return false;
    }
    return true;
  }

  function checkNonNegNumber(input, errEl, label) {
    const v = input.value.trim();
    errEl.textContent = '';
    input.classList.remove('input-invalid');
    if (v === '') return true;
    const n = Number(v);
    if (isNaN(n) || n < 0) {
      errEl.textContent = `${label} must be a non-negative number.`;
      input.classList.add('input-invalid');
      return false;
    }
    return true;
  }

  function checkWholeNumber(input, errEl, label, max = null) {
    const v = input.value.trim();
    errEl.textContent = '';
    input.classList.remove('input-invalid');
    if (v === '') return true;
    const n = Number(v);
    if (!/^\d+$/.test(v) || isNaN(n) || n < 0 || (max !== null && n > max)) {
      errEl.textContent = max !== null
        ? `${label} must be a whole number from 0 to ${max}.`
        : `${label} must be a non-negative whole number.`;
      input.classList.add('input-invalid');
      return false;
    }
    return true;
  }

  if (!el.groupSinglePrice.classList.contains('hidden')) {
    if (!checkMoney(el.inputPrice, el.errPrice, 'Price')) valid = false;
  }
  if (!el.groupOneManPrice.classList.contains('hidden')) {
    if (!checkMoney(el.inputOneManPrice, el.errOneManPrice, 'ONE MAN price')) valid = false;
  }
  if (!el.groupTwoPeoplePrice.classList.contains('hidden')) {
    if (!checkMoney(el.inputTwoPeoplePrice, el.errTwoPeoplePrice, 'TWO PEOPLE price')) valid = false;
  }
  if (el.inputVanSize && !el.groupVanSize.classList.contains('hidden')) {
    if (!checkNonNegNumber(el.inputVanSize, el.errVanSize, 'Van size')) valid = false;
  }
  if (!checkNonNegNumber(el.inputVolume, el.errVolume, 'Volume')) valid = false;
  if (!el.groupMileage.classList.contains('hidden')) {
    if (!checkNonNegNumber(el.inputMileage, el.errMileage, 'Mileage')) valid = false;
  }
  if (!el.groupHours.classList.contains('hidden')) {
    if (!checkWholeNumber(el.inputDurationHours, el.errHours, 'Hours')) valid = false;
  }
  if (!el.groupMinutes.classList.contains('hidden')) {
    if (!checkWholeNumber(el.inputDurationMinutes, el.errMinutes, 'Minutes', 59)) valid = false;
  }

  return valid;
}

function bindEvents() {
  el.templateSelect.addEventListener('change', () => {
    state.selectedTemplate = el.templateSelect.value;
    state.currentPageNum = 1;
    // Reset layout overrides so each template's verified default position applies cleanly immediately
    state.servicesOverrides = { x: null, y: null, width: null, height: null, fontSize: null, lineSpacing: 1.35 };
    state.inventoryOverrides = { x: null, y: null, width: null, height: null, fontSize: null, lineSpacing: 1.3 };
    selectBox(null);
    updateFieldVisibility();
    triggerPreviewUpdate(true);
  });

  const formInputs = [
    el.inputPrice, el.inputOneManPrice, el.inputTwoPeoplePrice,
    el.inputCustomerName, el.inputReference, el.inputDate,
    el.inputColLocation, el.inputColAccess, el.inputDelLocation, el.inputDelAccess,
    el.inputVanSize, el.inputVolume, el.inputMileage, el.inputDurationHours, el.inputDurationMinutes,
    el.inputInventory, el.inputPropertyDesc
  ];

  formInputs.forEach(input => {
    if (!input) return;
    input.addEventListener('input', () => {
      if (input === el.inputVanSize && state.selectedTemplate.includes('DISPOSAL')) {
        updateDisposalDefaultSentenceDisplay();
      }
      if (input === el.inputVanSize) {
        updateLiveServicesOverlayPosition();
      }
      if (validateInputs()) {
        triggerPreviewUpdate(false);
      }
    });
  });

  if (el.btnTeamYes) {
    el.btnTeamYes.addEventListener('click', () => {
      state.useStandardTeam = true;
      el.btnTeamYes.classList.add('active');
      el.btnTeamNo.classList.remove('active');
      if (el.groupCustomTeamDesc) el.groupCustomTeamDesc.classList.add('hidden');
      updateLiveServicesOverlayPosition();
      triggerPreviewUpdate(true);
    });
  }

  if (el.btnTeamNo) {
    el.btnTeamNo.addEventListener('click', () => {
      state.useStandardTeam = false;
      el.btnTeamNo.classList.add('active');
      el.btnTeamYes.classList.remove('active');
      if (el.groupCustomTeamDesc) {
        el.groupCustomTeamDesc.classList.remove('hidden');
        if (el.inputTeamDesc) el.inputTeamDesc.focus();
      }
      updateLiveServicesOverlayPosition();
      triggerPreviewUpdate(true);
    });
  }

  if (el.inputTeamDesc) {
    el.inputTeamDesc.addEventListener('input', () => {
      updateLiveServicesOverlayPosition();
      triggerPreviewUpdate(false);
    });
  }

  document.querySelectorAll('.chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const targetId = chip.getAttribute('data-target');
      const targetInput = document.getElementById(targetId);
      if (targetInput) {
        targetInput.value = chip.textContent.trim();
        triggerPreviewUpdate(true);
      }
    });
  });

  el.btnServicesYes.addEventListener('click', () => {
    state.servicesAnswer = true;
    el.btnServicesYes.classList.add('active');
    el.btnServicesNo.classList.remove('active');
    el.servicesContainer.classList.remove('hidden');
    if (el.servicesItems.children.length === 0) {
      addServiceRow('');
    }
    updateLiveServicesOverlayPosition();
    triggerPreviewUpdate(false);
  });

  el.btnServicesNo.addEventListener('click', () => {
    state.servicesAnswer = false;
    state.additionalServices = [];
    el.btnServicesNo.classList.add('active');
    el.btnServicesYes.classList.remove('active');
    el.servicesContainer.classList.add('hidden');
    updateLiveServicesOverlayPosition();
    triggerPreviewUpdate(true);
  });

  el.btnAddService.addEventListener('click', () => {
    addServiceRow('');
  });

  el.btnNewQuotation.addEventListener('click', () => {
    const hasData = formInputs.some(i => i.value.trim() !== '') ||
      (state.servicesAnswer === true && state.additionalServices.length > 0);
    if (hasData) {
      if (!confirm('Are you sure you want to start a new quotation? Current entries will be cleared.')) {
        return;
      }
    }
    resetForm();
  });

  el.btnCloseError.addEventListener('click', hideError);

  el.btnReviewModal.addEventListener('click', showReviewModal);
  el.btnCloseReview.addEventListener('click', () => el.reviewModal.classList.add('hidden'));
  el.btnReviewEdit.addEventListener('click', () => el.reviewModal.classList.add('hidden'));

  el.btnDownloadPdf.addEventListener('click', downloadCurrentPdf);
  el.btnReviewDownloadPdf.addEventListener('click', downloadCurrentPdf);

  el.btnDownloadPng.addEventListener('click', downloadCurrentPng);
  el.btnReviewDownloadPng.addEventListener('click', downloadCurrentPng);

  el.btnDownloadZip.addEventListener('click', downloadAllPagesZip);

  el.btnPrevPage.addEventListener('click', () => {
    if (state.currentPageNum > 1) {
      state.currentPageNum--;
      renderCurrentPage();
    }
  });

  el.btnNextPage.addEventListener('click', () => {
    if (state.currentPageNum < state.totalPageCount) {
      state.currentPageNum++;
      renderCurrentPage();
    }
  });

  el.btnZoomIn.addEventListener('click', () => {
    if (state.zoomMode === 'fit') {
      state.zoomScale = getFitScale();
    }
    state.zoomMode = 'manual';
    state.zoomScale = Math.min(state.zoomScale + 0.15, 2.5);
    updateZoomDisplay();
    renderCurrentPage();
  });

  el.btnZoomOut.addEventListener('click', () => {
    if (state.zoomMode === 'fit') {
      state.zoomScale = getFitScale();
    }
    state.zoomMode = 'manual';
    state.zoomScale = Math.max(state.zoomScale - 0.15, 0.35);
    updateZoomDisplay();
    renderCurrentPage();
  });

  el.btnZoomFit.addEventListener('click', () => {
    state.zoomMode = 'fit';
    updateZoomDisplay();
    renderCurrentPage();
  });

  window.addEventListener('resize', () => {
    if (state.zoomMode === 'fit' && state.currentPdfDoc) {
      renderCurrentPage();
    }
  });
}

function updateZoomDisplay() {
  if (state.zoomMode === 'fit') {
    el.zoomLevel.textContent = 'Fit';
    el.btnZoomFit.classList.add('active');
  } else {
    el.zoomLevel.textContent = `${Math.round(state.zoomScale * 100)}%`;
    el.btnZoomFit.classList.remove('active');
  }
}

function getFitScale(pageWidth = 768) {
  const availWidth = Math.max(300, el.previewViewport.clientWidth - 40);
  return availWidth / pageWidth;
}

function resetForm() {
  document.getElementById('quotationForm').reset();
  state.savedNonHourlyRef = '';
  state.servicesAnswer = null;
  state.additionalServices = [];
  state.useStandardTeam = true;
  state.teamDesc = '';
  if (el.btnTeamYes) el.btnTeamYes.classList.add('active');
  if (el.btnTeamNo) el.btnTeamNo.classList.remove('active');
  if (el.groupCustomTeamDesc) el.groupCustomTeamDesc.classList.add('hidden');
  if (el.inputTeamDesc) el.inputTeamDesc.value = '';
  if (el.inputVanSize) el.inputVanSize.value = '';
  state.currentPageNum = 1;
  state.servicesOverrides = {
    x: null,
    y: null,
    width: null,
    height: null,
    fontSize: null,
    lineSpacing: 1.35
  };
  state.inventoryOverrides = {
    x: null,
    y: null,
    fontSize: null,
    lineSpacing: 1.3,
    width: null,
    height: null
  };
  selectBox(null);
  if (el.liveInvEditor) el.liveInvEditor.innerText = '';
  el.servicesItems.innerHTML = '';
  el.btnServicesNo.classList.remove('active');
  el.btnServicesYes.classList.remove('active');
  el.servicesContainer.classList.add('hidden');
  validateInputs();
  hideError();
  triggerPreviewUpdate(true);
}

function addServiceRow(initialValue = '') {
  const row = document.createElement('div');
  row.className = 'service-row';
  row.innerHTML = `
    <input type="text" class="service-item-input" placeholder="Enter included service description" value="${initialValue}">
    <button type="button" class="btn-remove-service" title="Remove service">&times;</button>
  `;

  const input = row.querySelector('input');
  input.addEventListener('input', () => {
    collectServices();
    updateLiveServicesOverlayPosition();
    triggerPreviewUpdate(false);
  });

  row.querySelector('.btn-remove-service').addEventListener('click', () => {
    row.remove();
    collectServices();
    updateLiveServicesOverlayPosition();
    triggerPreviewUpdate(true);
  });

  el.servicesItems.appendChild(row);
  input.focus();
  collectServices();
  updateLiveServicesOverlayPosition();
}

function collectServices() {
  if (state.servicesAnswer !== true) {
    state.additionalServices = [];
    return;
  }
  const rows = el.servicesItems.querySelectorAll('input');
  const services = [];
  rows.forEach((input, idx) => {
    input.dataset.index = String(idx);
    const val = input.value.trim();
    if (val) services.push(val);
  });
  state.additionalServices = services;
}

function getFormData() {
  collectServices();

  const priceVal = el.inputPrice.value.trim();
  const oneManVal = el.inputOneManPrice.value.trim();
  const twoPeopleVal = el.inputTwoPeoplePrice.value.trim();
  const volVal = el.inputVolume.value.trim();
  const milVal = el.inputMileage.value.trim();
  const durHVal = el.inputDurationHours.value.trim();
  const durMVal = el.inputDurationMinutes.value.trim();
  const isHourly = state.selectedTemplate.includes('HOURLY');

  return {
    template: state.selectedTemplate,
    customerName: isHourly ? '' : el.inputCustomerName.value.trim(),
    reference: isHourly ? '' : el.inputReference.value.trim(),
    price: priceVal !== '' ? priceVal : null,
    oneManPrice: oneManVal !== '' ? oneManVal : null,
    twoPeoplePrice: twoPeopleVal !== '' ? twoPeopleVal : null,
    date: el.inputDate.value.trim(),
    volume: volVal !== '' ? volVal : null,
    vanSize: el.inputVanSize ? el.inputVanSize.value.trim() : '',
    useStandardTeam: state.useStandardTeam,
    teamDesc: el.inputTeamDesc ? el.inputTeamDesc.value.trim() : '',
    mileage: milVal !== '' ? milVal : null,
    durationHours: durHVal !== '' ? durHVal : null,
    durationMinutes: durMVal !== '' ? durMVal : null,
    collectionLocation: el.inputColLocation.value.trim(),
    collectionAccess: el.inputColAccess.value.trim(),
    deliveryLocation: el.inputDelLocation.value.trim(),
    deliveryAccess: el.inputDelAccess.value.trim(),
    propertyDescription: el.inputPropertyDesc ? el.inputPropertyDesc.value.trim() : '',
    inventory: state.selectedTemplate.startsWith('STANDARD')
      ? (el.inputPropertyDesc ? el.inputPropertyDesc.value.trim() : '')
      : el.inputInventory.value,
    additionalServices: state.additionalServices,
    servicesLayout: {
      x: state.servicesOverrides.x,
      y: state.servicesOverrides.y,
      w: state.servicesOverrides.width,
      h: state.servicesOverrides.height,
      fontSize: state.servicesOverrides.fontSize,
      lineSpacing: state.servicesOverrides.lineSpacing
    },
    inventoryLayout: {
      x: state.inventoryOverrides.x,
      y: state.inventoryOverrides.y,
      w: state.inventoryOverrides.width,
      h: state.inventoryOverrides.height,
      fontSize: state.inventoryOverrides.fontSize,
      lineSpacing: state.inventoryOverrides.lineSpacing
    },
    inventoryFontSize: state.inventoryOverrides.fontSize,
    inventoryLineSpacing: state.inventoryOverrides.lineSpacing,
    inventoryWidth: state.inventoryOverrides.width,
    inventoryHeight: state.inventoryOverrides.height
  };
}

function triggerPreviewUpdate(immediate = false) {
  if (state.debounceTimer) clearTimeout(state.debounceTimer);
  if (immediate) {
    updatePreview();
  } else {
    state.debounceTimer = setTimeout(updatePreview, 220);
  }
}

function isPdfBytesValid(bytes) {
  if (!bytes || bytes.length < 100) return false;
  // Check %PDF- header (0x25 0x50 0x44 0x46 0x2D)
  return bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46 && bytes[4] === 0x2D;
}

async function fetchQuotationPdfBytes(payload, signal) {
  const response = await fetch('/api/generate-pdf', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal
  });

  const contentType = response.headers.get('content-type') || '';
  if (!response.ok || !contentType.includes('application/pdf')) {
    let errText = `PDF generation failed (HTTP ${response.status}).`;
    try {
      const json = await response.json();
      if (json && json.error) errText = json.error;
    } catch (_) {}
    throw new Error(errText);
  }

  const arrayBuffer = await response.arrayBuffer();
  const bytes = new Uint8Array(arrayBuffer);
  if (!isPdfBytesValid(bytes)) {
    throw new Error('Server returned invalid or empty PDF data.');
  }
  return bytes;
}

async function updatePreview() {
  const seq = ++state.renderSeq;
  if (state.activeFetchController) {
    state.activeFetchController.abort();
  }
  state.activeFetchController = new AbortController();

  el.loadingOverlay.classList.remove('hidden');
  hideError();

  try {
    const payload = getFormData();
    payload.forPreview = true;
    const pdfBytes = await fetchQuotationPdfBytes(payload, state.activeFetchController.signal);

    if (seq !== state.renderSeq) return; // Stale response superseded

    // Keep an independent copy for download so PDF.js worker transfer cannot detach it
    state.currentPdfBytes = new Uint8Array(pdfBytes);

    const loadingTask = pdfjsLib.getDocument({
      data: new Uint8Array(pdfBytes),
      cMapUrl: 'lib/cmaps/',
      cMapPacked: true,
      standardFontDataUrl: 'lib/standard_fonts/'
    });

    const pdfDoc = await loadingTask.promise;
    if (seq !== state.renderSeq) return;

    state.currentPdfDoc = pdfDoc;
    state.totalPageCount = pdfDoc.numPages;

    if (state.currentPageNum > state.totalPageCount) {
      state.currentPageNum = 1;
    }

    el.pageIndicator.textContent = `${state.currentPageNum} / ${state.totalPageCount}`;
    el.btnDownloadZip.classList.toggle('hidden', state.totalPageCount <= 1);

    await renderCurrentPage();
  } catch (err) {
    if (err.name === 'AbortError') return;
    console.error('Preview update error:', err);
    showError(`Preview error: ${err.message}`);
  } finally {
    if (seq === state.renderSeq) {
      el.loadingOverlay.classList.add('hidden');
    }
  }
}

async function renderCurrentPage() {
  if (!state.currentPdfDoc) return;

  if (state.activeRenderTask) {
    try {
      state.activeRenderTask.cancel();
      await state.activeRenderTask.promise;
    } catch (_) {}
    state.activeRenderTask = null;
  }

  const page = await state.currentPdfDoc.getPage(state.currentPageNum);
  const unscaledViewport = page.getViewport({ scale: 1.0 });

  const scale = state.zoomMode === 'fit'
    ? getFitScale(unscaledViewport.width)
    : state.zoomScale;

  const viewport = page.getViewport({ scale });
  const canvas = el.previewCanvas;
  const context = canvas.getContext('2d');

  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.floor(viewport.width * dpr);
  canvas.height = Math.floor(viewport.height * dpr);
  canvas.style.width = `${Math.floor(viewport.width)}px`;
  canvas.style.height = `${Math.floor(viewport.height)}px`;

  context.setTransform(dpr, 0, 0, dpr, 0, 0);
  context.direction = 'ltr';

  const renderTask = page.render({
    canvasContext: context,
    viewport: viewport
  });
  state.activeRenderTask = renderTask;

  try {
    await renderTask.promise;
  } catch (err) {
    if (err.name !== 'RenderingCancelledException') throw err;
  } finally {
    if (state.activeRenderTask === renderTask) {
      state.activeRenderTask = null;
    }
  }

  el.pageIndicator.textContent = `${state.currentPageNum} / ${state.totalPageCount}`;
  updateLiveServicesOverlayPosition();
  updateLiveInventoryOverlayPosition();
}

const TEMPLATE_DEFAULT_SERVICES_APP = {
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
    { text: 'Regular arrival time updates on moving day', bold: false, color: 'navy' },
    { text: 'Items placed in your designated rooms and positioned as requested', bold: false, color: 'navy' },
    { text: 'Free 72-hour cancellation', bold: false, color: 'navy' }
  ],
  'HOURLY LUTON. MASTER.pdf': [
    { text: 'Team of movers including a supervisor.', bold: false, color: 'navy' },
    { text: 'Large Removals Van (25 m³)', bold: false, color: 'navy' },
    { text: 'Fully insured service', bold: true, color: 'green', italic: true },
    { text: 'Basic furniture protection (covers, blankets, straps)', bold: true, color: 'green', italic: true },
    { text: 'Regular arrival time updates on moving day', bold: false, color: 'navy' },
    { text: 'Items placed in your designated rooms and positioned as requested', bold: false, color: 'navy' },
    { text: 'Free 72-hour cancellation', bold: false, color: 'navy' }
  ],
  'HOURLY TRANSIT. MASTER.pdf': [
    { text: 'Team of movers including a supervisor.', bold: false, color: 'navy' },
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

function buildDynamicDefaultServicesApp(templateName, vanSize, useStandardTeam, customTeamText) {
  if (templateName.includes('HOURLY')) {
    return (TEMPLATE_DEFAULT_SERVICES_APP[templateName] || []).map(s => ({ ...s }));
  }

  const isDisposal = templateName.includes('DISPOSAL');
  const vs = (vanSize !== undefined && vanSize !== null) ? String(vanSize).trim() : '';
  const standardTeam = useStandardTeam !== false;
  const customTeam = (customTeamText || '').trim();

  if (isDisposal) {
    const vanPart = vs ? `Large removal van (${vs} m³)` : `Large removal van`;
    let firstRowText = '';
    if (standardTeam) {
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
  if (standardTeam) {
    services.push({ text: 'Team of movers including a supervisor.', bold: false, color: 'navy' });
  } else if (customTeam) {
    services.push({ text: customTeam, bold: false, color: 'navy' });
  }

  // 2. Van sentence
  const vanText = vs ? `Large Removals Van (${vs} m³)` : `Large Removals Van`;
  services.push({ text: vanText, bold: false, color: 'navy' });

  // 3. Fully insured & basic furniture protection (Non-affordable only)
  if (!isAffordable) {
    services.push({ text: 'Fully insured service', bold: true, color: 'green', italic: true });
    services.push({ text: 'Basic furniture protection (covers, blankets, straps)', bold: true, color: 'green', italic: true });
  }

  // 4. Remaining standard items
  services.push({ text: 'Regular arrival time updates on moving day', bold: false, color: 'navy' });
  services.push({ text: 'Items placed in your designated rooms and positioned as requested', bold: false, color: 'navy' });
  services.push({ text: 'Free 72-hour cancellation', bold: false, color: 'navy' });

  return services;
}

const TEMPLATE_SERVICES_DEFAULTS = {
  'STANDARD.MASTER (1).pdf': { x: 26, y: 839.1, w: 415, h: 185, fontSize: 13.0 },
  'STANDARD.AFF MASTER.pdf': { x: 26, y: 786.0, w: 415, h: 140, fontSize: 13.0 },
  'FIXED. MASTER.pdf': { x: 26, y: 868.1, w: 415, h: 185, fontSize: 13.0 },
  'FIXED.AFF MASTER.pdf': { x: 26, y: 826.5, w: 415, h: 140, fontSize: 13.0 },
  '12 MAN  MASTER.pdf': { x: 26, y: 868.1, w: 415, h: 185, fontSize: 13.0 },
  '12 MAN.AFF MASTER.pdf': { x: 26, y: 826.5, w: 415, h: 140, fontSize: 13.0 },
  'HOURLY LUTON. MASTER.pdf': { x: 26, y: 868.1, w: 415, h: 190, fontSize: 13.0 },
  'HOURLY TRANSIT. MASTER.pdf': { x: 26, y: 868.1, w: 415, h: 190, fontSize: 13.0 },
  'DISPOSAL.  MASTER.pdf': { x: 28, y: 660.8, w: 415, h: 135, fontSize: 13.0 }
};

function getInventoryBoxPdfCoords() {
  const t = state.selectedTemplate;
  const isDisposal = t.includes('DISPOSAL');
  if (isDisposal) {
    const pdfX = state.inventoryOverrides.x !== null ? state.inventoryOverrides.x : 145;
    const pdfYTop = state.inventoryOverrides.y !== null ? state.inventoryOverrides.y : 522;
    return { pdfX, pdfYTop };
  }
  const defaultPdfX = 45;
  const defaultPdfYTop = 660;
  const pdfX = state.inventoryOverrides.x !== null ? state.inventoryOverrides.x : defaultPdfX;
  const pdfYTop = state.inventoryOverrides.y !== null ? state.inventoryOverrides.y : defaultPdfYTop;
  return { pdfX, pdfYTop };
}

function updateLiveInventoryOverlayPosition() {
  if (!EDITABLE_INVENTORY_TEMPLATES.includes(state.selectedTemplate) || state.currentPageNum !== 1 || !state.currentPdfDoc) {
    el.liveInventoryOverlay.classList.add('hidden');
    return;
  }

  const canvas = el.previewCanvas;
  if (!canvas || canvas.offsetWidth === 0) return;

  const isDisposal = state.selectedTemplate.includes('DISPOSAL');
  const pageHeight = isDisposal ? 1152 : 1179;
  const { pdfX, pdfYTop } = getInventoryBoxPdfCoords();
  const pdfW = state.inventoryOverrides.width || (isDisposal ? 275 : 380);
  const pdfH = state.inventoryOverrides.height || (isDisposal ? 48 : 74);

  const scale = canvas.offsetWidth / 768;

  const screenLeft = Math.round(pdfX * scale);
  const screenTop = Math.round((pageHeight - pdfYTop) * scale);
  const screenWidth = Math.round(pdfW * scale);
  const screenHeight = Math.round(pdfH * scale);

  el.liveInventoryOverlay.style.left = `${screenLeft}px`;
  el.liveInventoryOverlay.style.top = `${screenTop}px`;
  el.liveInventoryOverlay.style.width = `${screenWidth}px`;
  el.liveInventoryOverlay.style.height = `${screenHeight}px`;

  const baseSize = state.inventoryOverrides.fontSize || (el.inputInventory.value.length > 80 ? 10 : (isDisposal ? 11 : 10.5));
  const screenFontSize = Math.max(9, Math.round(baseSize * scale));
  el.liveInvEditor.style.fontSize = `${screenFontSize}px`;
  el.liveInvEditor.style.lineHeight = `${state.inventoryOverrides.lineSpacing || 1.3}`;

  el.invFontSizeDisplay.textContent = `${baseSize}pt`;
  el.invSpaceDisplay.textContent = `${(state.inventoryOverrides.lineSpacing || 1.3).toFixed(1)}`;

  if (document.activeElement !== el.liveInvEditor) {
    el.liveInvEditor.innerText = el.inputInventory.value;
  }

  el.liveInventoryOverlay.classList.remove('hidden');
}

function updateLiveServicesOverlayPosition() {
  if (state.currentPageNum !== 1 || !state.currentPdfDoc) {
    el.liveServicesOverlay.classList.add('hidden');
    return;
  }

  const canvas = el.previewCanvas;
  if (!canvas || canvas.offsetWidth === 0) return;

  const isDisposal = state.selectedTemplate.includes('DISPOSAL');
  const pageHeight = isDisposal ? 1152 : 1179;
  const cfgSvc = TEMPLATE_SERVICES_DEFAULTS[state.selectedTemplate] || {
    x: isDisposal ? 28 : 26,
    y: isDisposal ? 660.8 : 839.1,
    w: 415,
    h: isDisposal ? 135 : 185,
    fontSize: 13.0
  };

  // Default font size & line spacing: fixed at 13pt per user specification
  const defaultList = buildDynamicDefaultServicesApp(
    state.selectedTemplate,
    el.inputVanSize ? el.inputVanSize.value.trim() : '',
    state.useStandardTeam,
    el.inputTeamDesc ? el.inputTeamDesc.value.trim() : ''
  );
  const totalCount = defaultList.length + (state.additionalServices || []).length;
  const autoSize = 13.0;
  const autoLineSpacing = 1.35;

  const baseSize = state.servicesOverrides.fontSize || autoSize;
  const baseSpacing = state.servicesOverrides.lineSpacing || autoLineSpacing;
  const autoH = Math.max(cfgSvc.h, Math.round(totalCount * baseSize * baseSpacing * 1.5) + 12);

  const pdfX = state.servicesOverrides.x !== null ? state.servicesOverrides.x : cfgSvc.x;
  const pdfYTop = state.servicesOverrides.y !== null ? state.servicesOverrides.y : cfgSvc.y;
  const pdfW = state.servicesOverrides.width || cfgSvc.w;
  const pdfH = state.servicesOverrides.height || autoH;

  const scale = canvas.offsetWidth / 768;

  const screenLeft = Math.round(pdfX * scale);
  const screenTop = Math.round((pageHeight - pdfYTop) * scale);
  const screenWidth = Math.round(pdfW * scale);
  const screenHeight = Math.round(pdfH * scale);

  el.liveServicesOverlay.style.left = `${screenLeft}px`;
  el.liveServicesOverlay.style.top = `${screenTop}px`;
  el.liveServicesOverlay.style.width = `${screenWidth}px`;
  el.liveServicesOverlay.style.height = `${screenHeight}px`;

  const screenFontSize = Math.max(8.5, Math.round(baseSize * scale));
  el.servicesFontSizeDisplay.textContent = `${baseSize}pt`;
  el.servicesSpaceDisplay.textContent = `${baseSpacing.toFixed(2)}`;

  renderServicesOverlayList(screenFontSize, baseSpacing, isDisposal);
  el.liveServicesOverlay.classList.remove('hidden');
}

function renderServicesOverlayList(fontSize, lineSpacing, isDisposal) {
  const defaultList = buildDynamicDefaultServicesApp(
    state.selectedTemplate,
    el.inputVanSize ? el.inputVanSize.value.trim() : '',
    state.useStandardTeam,
    el.inputTeamDesc ? el.inputTeamDesc.value.trim() : ''
  );
  const added = state.additionalServices || [];

  el.liveServicesList.innerHTML = '';
  el.liveServicesList.style.fontSize = `${fontSize}px`;
  el.liveServicesList.style.lineHeight = `${lineSpacing}`;

  // Default services (read-only rows, Enter adds first custom service)
  defaultList.forEach((item) => {
    const row = document.createElement('div');
    row.className = 'live-service-row default-service-row';

    const check = document.createElement('span');
    check.className = isDisposal ? 'live-service-check disp-circle-check' : 'live-service-check';
    check.textContent = isDisposal ? '✔' : '✓';

    const text = document.createElement('span');
    text.className = 'live-service-text';
    text.textContent = item.text;
    if (item.color === 'green') {
      text.style.color = '#2ea043';
      text.style.fontWeight = item.bold ? 'bold' : 'normal';
      text.style.fontStyle = item.italic ? 'italic' : 'normal';
    }

    row.appendChild(check);
    row.appendChild(text);

    // Clicking anywhere in the row selects the services box
    row.addEventListener('click', (e) => {
      e.stopPropagation();
      selectBox('services');
    });

    el.liveServicesList.appendChild(row);
  });

  // Additional services (fully editable rows with Enter/Backspace support)
  added.forEach((svcText, idx) => {
    const row = document.createElement('div');
    row.className = 'live-service-row added-service-row';

    const check = document.createElement('span');
    check.className = isDisposal ? 'live-service-check disp-circle-check' : 'live-service-check';
    check.textContent = isDisposal ? '✔' : '✓';

    const text = document.createElement('div');
    text.className = 'live-service-text added-text';
    text.contentEditable = 'true';
    text.spellcheck = false;
    text.textContent = svcText;
    text.dataset.index = String(idx);

    text.addEventListener('input', () => {
      state.additionalServices[idx] = text.innerText.trim();
      // Sync to form input on left
      const formInput = document.querySelector(`.service-item-input[data-index="${idx}"]`);
      if (formInput) formInput.value = text.innerText;
      triggerPreviewUpdate(false);
    });

    text.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        // Add new service row
        state.servicesAnswer = true;
        el.btnServicesYes.classList.add('active');
        el.btnServicesNo.classList.remove('active');
        el.servicesContainer.classList.remove('hidden');
        addServiceRow('');
        // Focus the newly created row in overlay
        setTimeout(() => {
          const addedRows = el.liveServicesList.querySelectorAll('.added-text');
          if (addedRows.length > 0) {
            addedRows[addedRows.length - 1].focus();
          }
        }, 50);
      } else if (e.key === 'Backspace' && text.innerText.trim() === '') {
        e.preventDefault();
        // Remove row if empty
        const formInput = document.querySelector(`.service-item-input[data-index="${idx}"]`);
        if (formInput && formInput.closest('.service-row')) {
          formInput.closest('.service-row').remove();
        }
        collectServices();
        updateLiveServicesOverlayPosition();
        triggerPreviewUpdate(true);
      }
    });

    row.appendChild(check);
    row.appendChild(text);
    el.liveServicesList.appendChild(row);
  });
}

function selectBox(target) {
  state.selectedBox = target;
  if (target === 'services') {
    el.liveServicesOverlay.classList.add('selected');
    el.liveInventoryOverlay.classList.remove('selected');
  } else if (target === 'inventory') {
    el.liveInventoryOverlay.classList.add('selected');
    el.liveServicesOverlay.classList.remove('selected');
  } else {
    el.liveServicesOverlay.classList.remove('selected');
    el.liveInventoryOverlay.classList.remove('selected');
  }
}

function initServicesOverlayEvents() {
  el.liveServicesOverlay.addEventListener('click', (e) => {
    e.stopPropagation();
    selectBox('services');
  });

  el.btnServicesFontDec.addEventListener('click', (e) => {
    e.stopPropagation();
    let cur = state.servicesOverrides.fontSize || 13.0;
    state.servicesOverrides.fontSize = Math.max(7.5, +(cur - 0.5).toFixed(1));
    updateLiveServicesOverlayPosition();
    triggerPreviewUpdate(true);
  });

  el.btnServicesFontInc.addEventListener('click', (e) => {
    e.stopPropagation();
    let cur = state.servicesOverrides.fontSize || 13.0;
    state.servicesOverrides.fontSize = Math.min(18.0, +(cur + 0.5).toFixed(1));
    updateLiveServicesOverlayPosition();
    triggerPreviewUpdate(true);
  });

  el.btnServicesSpaceDec.addEventListener('click', (e) => {
    e.stopPropagation();
    let cur = state.servicesOverrides.lineSpacing || 1.35;
    state.servicesOverrides.lineSpacing = Math.max(1.0, +(cur - 0.05).toFixed(2));
    updateLiveServicesOverlayPosition();
    triggerPreviewUpdate(true);
  });

  el.btnServicesSpaceInc.addEventListener('click', (e) => {
    e.stopPropagation();
    let cur = state.servicesOverrides.lineSpacing || 1.35;
    state.servicesOverrides.lineSpacing = Math.min(2.0, +(cur + 0.05).toFixed(2));
    updateLiveServicesOverlayPosition();
    triggerPreviewUpdate(true);
  });

  el.btnServicesReset.addEventListener('click', (e) => {
    e.stopPropagation();
    state.servicesOverrides = {
      x: null,
      y: null,
      width: null,
      height: null,
      fontSize: 13.0,
      lineSpacing: 1.35
    };
    updateLiveServicesOverlayPosition();
    triggerPreviewUpdate(true);
  });

  // Services move drag handle
  const moveTargets = [el.servicesDragHandle, el.liveServicesToolbar];
  moveTargets.forEach(target => {
    if (!target) return;
    target.addEventListener('mousedown', (e) => {
      if (e.target.tagName === 'BUTTON' || e.target.classList.contains('btn-services-tool')) return;
      e.preventDefault();
      e.stopPropagation();
      selectBox('services');
      state.activeDragTarget = 'services';
      state.activeDragHandle = 'move';
      state.dragStartX = e.clientX;
      state.dragStartY = e.clientY;

      const isDisposal = state.selectedTemplate.includes('DISPOSAL');
      const cfgSvc = TEMPLATE_SERVICES_DEFAULTS[state.selectedTemplate] || {
        x: isDisposal ? 28 : 26,
        y: isDisposal ? 660.8 : 839.1,
        w: 415,
        h: isDisposal ? 115 : 185
      };
      state.dragStartBoxX = state.servicesOverrides.x !== null ? state.servicesOverrides.x : cfgSvc.x;
      state.dragStartBoxY = state.servicesOverrides.y !== null ? state.servicesOverrides.y : cfgSvc.y;

      const onMouseMove = (ev) => {
        if (state.activeDragTarget !== 'services' || state.activeDragHandle !== 'move') return;
        const scale = (el.previewCanvas.offsetWidth || 768) / 768;
        const deltaX = (ev.clientX - state.dragStartX) / scale;
        const deltaY = (ev.clientY - state.dragStartY) / scale;

        state.servicesOverrides.x = Math.round(state.dragStartBoxX + deltaX);
        state.servicesOverrides.y = Math.round(state.dragStartBoxY - deltaY);
        updateLiveServicesOverlayPosition();
      };

      const onMouseUp = () => {
        if (state.activeDragTarget === 'services') {
          state.activeDragTarget = null;
          state.activeDragHandle = null;
          window.removeEventListener('mousemove', onMouseMove);
          window.removeEventListener('mouseup', onMouseUp);
          triggerPreviewUpdate(true);
        }
      };

      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);
    });
  });

  // Services resize handles
  const handles = el.liveServicesOverlay.querySelectorAll('.services-handle');
  handles.forEach(h => {
    h.addEventListener('mousedown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      selectBox('services');
      state.activeDragTarget = 'services';
      state.activeDragHandle = h.dataset.handle;
      state.dragStartX = e.clientX;
      state.dragStartY = e.clientY;

      const isDisposal = state.selectedTemplate.includes('DISPOSAL');
      const cfgSvc = TEMPLATE_SERVICES_DEFAULTS[state.selectedTemplate] || {
        x: isDisposal ? 28 : 26,
        y: isDisposal ? 660.8 : 839.1,
        w: 415,
        h: isDisposal ? 115 : 185
      };
      state.dragStartW = state.servicesOverrides.width || cfgSvc.w;
      state.dragStartH = state.servicesOverrides.height || cfgSvc.h;

      const onMouseMove = (ev) => {
        if (state.activeDragTarget !== 'services' || !state.activeDragHandle) return;
        const scale = (el.previewCanvas.offsetWidth || 768) / 768;
        const deltaX = (ev.clientX - state.dragStartX) / scale;
        const deltaY = (ev.clientY - state.dragStartY) / scale;

        if (state.activeDragHandle === 'r' || state.activeDragHandle === 'br') {
          state.servicesOverrides.width = Math.min(Math.max(Math.round(state.dragStartW + deltaX), 240), 460);
        }
        if (state.activeDragHandle === 'b' || state.activeDragHandle === 'br') {
          state.servicesOverrides.height = Math.min(Math.max(Math.round(state.dragStartH + deltaY), 60), 320);
        }
        updateLiveServicesOverlayPosition();
      };

      const onMouseUp = () => {
        if (state.activeDragTarget === 'services') {
          state.activeDragTarget = null;
          state.activeDragHandle = null;
          window.removeEventListener('mousemove', onMouseMove);
          window.removeEventListener('mouseup', onMouseUp);
          triggerPreviewUpdate(true);
        }
      };

      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);
    });
  });
}

function initInventoryOverlayEvents() {
  el.liveInventoryOverlay.addEventListener('click', (e) => {
    e.stopPropagation();
    selectBox('inventory');
  });

  // Deselect boxes when clicking outside them
  document.addEventListener('mousedown', (e) => {
    if (
      !e.target.closest('#liveServicesOverlay') &&
      !e.target.closest('#liveInventoryOverlay') &&
      !e.target.closest('.chip') &&
      !e.target.closest('#quotationForm') &&
      !e.target.closest('.preview-toolbar') &&
      !e.target.closest('.header')
    ) {
      selectBox(null);
    }
  });
  el.liveInvEditor.addEventListener('input', () => {
    el.inputInventory.value = el.liveInvEditor.innerText;
    triggerPreviewUpdate(false);
  });

  el.inputInventory.addEventListener('input', () => {
    if (document.activeElement !== el.liveInvEditor) {
      el.liveInvEditor.innerText = el.inputInventory.value;
    }
  });

  el.btnInvFontDec.addEventListener('click', (e) => {
    e.stopPropagation();
    let cur = state.inventoryOverrides.fontSize || (el.inputInventory.value.length > 80 ? 10 : 12);
    state.inventoryOverrides.fontSize = Math.max(8, cur - 1);
    updateLiveInventoryOverlayPosition();
    triggerPreviewUpdate(true);
  });

  el.btnInvFontInc.addEventListener('click', (e) => {
    e.stopPropagation();
    let cur = state.inventoryOverrides.fontSize || (el.inputInventory.value.length > 80 ? 10 : 12);
    state.inventoryOverrides.fontSize = Math.min(16, cur + 1);
    updateLiveInventoryOverlayPosition();
    triggerPreviewUpdate(true);
  });

  el.btnInvSpaceDec.addEventListener('click', (e) => {
    e.stopPropagation();
    let cur = state.inventoryOverrides.lineSpacing || 1.3;
    state.inventoryOverrides.lineSpacing = Math.max(1.0, +(cur - 0.1).toFixed(1));
    updateLiveInventoryOverlayPosition();
    triggerPreviewUpdate(true);
  });

  el.btnInvSpaceInc.addEventListener('click', (e) => {
    e.stopPropagation();
    let cur = state.inventoryOverrides.lineSpacing || 1.3;
    state.inventoryOverrides.lineSpacing = Math.min(2.0, +(cur + 0.1).toFixed(1));
    updateLiveInventoryOverlayPosition();
    triggerPreviewUpdate(true);
  });

  el.btnInvReset.addEventListener('click', (e) => {
    e.stopPropagation();
    state.inventoryOverrides = {
      x: null,
      y: null,
      fontSize: null,
      lineSpacing: 1.3,
      width: state.selectedTemplate.includes('DISPOSAL') ? 275 : 380,
      height: state.selectedTemplate.includes('DISPOSAL') ? 45 : 74
    };
    updateLiveInventoryOverlayPosition();
    triggerPreviewUpdate(true);
  });

  // Inventory move drag handle
  const invMoveTargets = [el.invDragHandle, el.liveInvToolbar];
  invMoveTargets.forEach(target => {
    if (!target) return;
    target.addEventListener('mousedown', (e) => {
      if (e.target.tagName === 'BUTTON' || e.target.classList.contains('btn-inv-tool')) return;
      e.preventDefault();
      e.stopPropagation();
      state.activeDragTarget = 'inventory';
      state.activeDragHandle = 'move';
      state.dragStartX = e.clientX;
      state.dragStartY = e.clientY;

      const { pdfX, pdfYTop } = getInventoryBoxPdfCoords();
      state.dragStartBoxX = pdfX;
      state.dragStartBoxY = pdfYTop;

      const onMouseMove = (ev) => {
        if (state.activeDragTarget !== 'inventory' || state.activeDragHandle !== 'move') return;
        const scale = (el.previewCanvas.offsetWidth || 768) / 768;
        const deltaX = (ev.clientX - state.dragStartX) / scale;
        const deltaY = (ev.clientY - state.dragStartY) / scale;

        state.inventoryOverrides.x = Math.round(state.dragStartBoxX + deltaX);
        state.inventoryOverrides.y = Math.round(state.dragStartBoxY - deltaY);
        updateLiveInventoryOverlayPosition();
      };

      const onMouseUp = () => {
        if (state.activeDragTarget === 'inventory') {
          state.activeDragTarget = null;
          state.activeDragHandle = null;
          window.removeEventListener('mousemove', onMouseMove);
          window.removeEventListener('mouseup', onMouseUp);
          triggerPreviewUpdate(true);
        }
      };

      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);
    });
  });

  const handles = el.liveInventoryOverlay.querySelectorAll('.inv-handle');
  handles.forEach(h => {
    h.addEventListener('mousedown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      state.activeDragHandle = h.dataset.handle;
      state.dragStartX = e.clientX;
      state.dragStartY = e.clientY;
      state.dragStartW = state.inventoryOverrides.width || 380;
      state.dragStartH = state.inventoryOverrides.height || 74;

      const onMouseMove = (ev) => {
        if (!state.activeDragHandle) return;
        const scale = (el.previewCanvas.offsetWidth || 768) / 768;
        const deltaX = (ev.clientX - state.dragStartX) / scale;
        const deltaY = (ev.clientY - state.dragStartY) / scale;

        if (state.activeDragHandle === 'r' || state.activeDragHandle === 'br') {
          state.inventoryOverrides.width = Math.min(Math.max(Math.round(state.dragStartW + deltaX), 200), 420);
        }
        if (state.activeDragHandle === 'b' || state.activeDragHandle === 'br') {
          state.inventoryOverrides.height = Math.min(Math.max(Math.round(state.dragStartH + deltaY), 35), 130);
        }
        updateLiveInventoryOverlayPosition();
      };

      const onMouseUp = () => {
        if (state.activeDragHandle) {
          state.activeDragHandle = null;
          window.removeEventListener('mousemove', onMouseMove);
          window.removeEventListener('mouseup', onMouseUp);
          triggerPreviewUpdate(true);
        }
      };

      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);
    });
  });
}

// ============================================================================
// DOWNLOADS
// ============================================================================
function getDownloadBaseName() {
  const isHourly = state.selectedTemplate.includes('HOURLY');
  const cust = isHourly ? '' : el.inputCustomerName.value.trim();
  const ref = isHourly ? '' : el.inputReference.value.trim();

  const parts = [];
  if (cust) parts.push(cust);
  if (ref) parts.push(ref);

  if (parts.length === 0) return 'Vanooo-Quotation';
  return parts.join('_').replace(/[/\\?%*:|"<>]/g, '-').replace(/\s+/g, '_');
}

function triggerSafeBlobDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  // Delay revoking URL by 60 seconds so Chrome completes writing the file before URL expires
  setTimeout(() => {
    if (link.parentNode) document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, 60000);
}

async function downloadCurrentPdf() {
  if (!validateInputs()) {
    showError('Please fix the highlighted validation errors before downloading.');
    return;
  }

  hideError();
  try {
    const payload = getFormData();
    const freshBytes = await fetchQuotationPdfBytes(payload);
    if (!isPdfBytesValid(freshBytes)) {
      throw new Error('Generated PDF bytes failed validation.');
    }

    const blob = new Blob([freshBytes], { type: 'application/pdf' });
    if (blob.size < 100) {
      throw new Error('Generated PDF file is empty.');
    }

    triggerSafeBlobDownload(blob, `${getDownloadBaseName()}.pdf`);
  } catch (err) {
    console.error('PDF Download failed:', err);
    showError(`PDF download failed: ${err.message}`);
  }
}

async function downloadCurrentPng() {
  if (!validateInputs()) {
    showError('Please fix the highlighted validation errors before downloading.');
    return;
  }

  hideError();
  try {
    const payload = getFormData();
    payload.forPreview = false;
    const freshBytes = await fetchQuotationPdfBytes(payload);
    if (!isPdfBytesValid(freshBytes)) {
      throw new Error('Generated PDF bytes failed validation.');
    }

    const loadingTask = pdfjsLib.getDocument({
      data: new Uint8Array(freshBytes),
      cMapUrl: 'lib/cmaps/',
      cMapPacked: true,
      standardFontDataUrl: 'lib/standard_fonts/'
    });

    const exportDoc = await loadingTask.promise;
    const page = await exportDoc.getPage(state.currentPageNum);
    const offscreenCanvas = document.createElement('canvas');
    const offCtx = offscreenCanvas.getContext('2d');
    const viewport = page.getViewport({ scale: 2.5 });

    offscreenCanvas.width = viewport.width;
    offscreenCanvas.height = viewport.height;
    offCtx.direction = 'ltr';

    await page.render({
      canvasContext: offCtx,
      viewport: viewport
    }).promise;

    const base = getDownloadBaseName();
    const filename = exportDoc.numPages > 1
      ? `${base}_Page${state.currentPageNum}.png`
      : `${base}.png`;

    offscreenCanvas.toBlob(blob => {
      if (!blob || blob.size === 0) {
        showError('Failed to encode PNG image.');
        return;
      }
      triggerSafeBlobDownload(blob, filename);
    }, 'image/png');
  } catch (err) {
    console.error('PNG Download failed:', err);
    showError(`PNG download failed: ${err.message}`);
  }
}

async function downloadAllPagesZip() {
  if (!window.JSZip) return;
  if (!validateInputs()) {
    showError('Please fix the highlighted validation errors before downloading.');
    return;
  }

  hideError();
  try {
    const payload = getFormData();
    payload.forPreview = false;
    const freshBytes = await fetchQuotationPdfBytes(payload);
    if (!isPdfBytesValid(freshBytes)) {
      throw new Error('Generated PDF bytes failed validation.');
    }

    const loadingTask = pdfjsLib.getDocument({
      data: new Uint8Array(freshBytes),
      cMapUrl: 'lib/cmaps/',
      cMapPacked: true,
      standardFontDataUrl: 'lib/standard_fonts/'
    });

    const exportDoc = await loadingTask.promise;
    const zip = new JSZip();
    const base = getDownloadBaseName();

    for (let p = 1; p <= exportDoc.numPages; p++) {
      const page = await exportDoc.getPage(p);
      const offscreenCanvas = document.createElement('canvas');
      const offCtx = offscreenCanvas.getContext('2d');
      const viewport = page.getViewport({ scale: 2.5 });

      offscreenCanvas.width = viewport.width;
      offscreenCanvas.height = viewport.height;
      offCtx.direction = 'ltr';

      await page.render({
        canvasContext: offCtx,
        viewport: viewport
      }).promise;

      const dataUrl = offscreenCanvas.toDataURL('image/png');
      const base64Data = dataUrl.replace(/^data:image\/png;base64,/, '');
      zip.file(`${base}_Page${p}.png`, base64Data, { base64: true });
    }

    const content = await zip.generateAsync({ type: 'blob' });
    triggerSafeBlobDownload(content, `${base}_PNG_Pages.zip`);
  } catch (err) {
    console.error('ZIP Download failed:', err);
    showError(`ZIP download failed: ${err.message}`);
  }
}

// ============================================================================
// REVIEW MODAL
// ============================================================================
function showReviewModal() {
  const d = getFormData();
  const t = d.template;
  const isHourly = t.includes('HOURLY');
  const isDisposal = t.includes('DISPOSAL');
  const isDual = t.includes('12 MAN');

  function escapeHtml(str) {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function renderVal(v, prefix = '', suffix = '') {
    if (v === null || v === undefined || String(v).trim() === '') {
      return '<span class="val-blank">Blank (not provided)</span>';
    }
    return `<span class="val-present">${prefix}${escapeHtml(String(v))}${suffix}</span>`;
  }

  let priceRows = '';
  if (isHourly) {
    priceRows = `<tr><th>Pricing</th><td><span class="val-present">Fixed hourly rates (as shown on template)</span></td></tr>`;
  } else if (isDual) {
    priceRows = `
      <tr><th>ONE MAN price</th><td>${renderVal(d.oneManPrice, '£')}</td></tr>
      <tr><th>TWO PEOPLE price</th><td>${renderVal(d.twoPeoplePrice, '£')}</td></tr>
    `;
  } else {
    priceRows = `<tr><th>${isDisposal ? 'Total disposal price' : 'Removal Service price'}</th><td>${renderVal(d.price, '£')}</td></tr>`;
  }

  let durationText = '';
  if (d.durationHours !== null && d.durationMinutes !== null) durationText = `${d.durationHours}h ${d.durationMinutes}min`;
  else if (d.durationHours !== null) durationText = `${d.durationHours}h`;
  else if (d.durationMinutes !== null) durationText = `${d.durationMinutes}min`;

  let servicesHtml = '';
  if (d.additionalServices && d.additionalServices.length > 0) {
    servicesHtml = d.additionalServices.map(s => `<div>✔ ${escapeHtml(s)}</div>`).join('');
  } else {
    servicesHtml = '<span class="val-blank">None</span>';
  }

  const html = `
    <table class="review-table">
      <tr><th>Quotation template</th><td><strong>${escapeHtml(d.template)}</strong></td></tr>
      ${!isHourly ? `<tr><th>Customer name</th><td>${renderVal(d.customerName)}</td></tr>` : ''}
      ${!isHourly ? `<tr><th>Reference</th><td>${renderVal(d.reference)}</td></tr>` : ''}
      ${priceRows}
      <tr><th>Date</th><td>${renderVal(d.date)}</td></tr>
      ${!isHourly ? `<tr><th>Van size</th><td>${renderVal(d.vanSize, '', ' m³')}</td></tr>` : ''}
      ${!isHourly ? `<tr><th>Team description</th><td>${
        d.useStandardTeam !== false
          ? '<span class="val-present">Standard (' + escapeHtml(isDisposal ? (d.vanSize ? `Staff and Large removal van (${d.vanSize} m³), fits all the items` : 'Staff and Large removal van, fits all the items') : 'Team of movers including a supervisor.') + ')</span>'
          : (d.teamDesc && d.teamDesc.trim() ? `<span class="val-present">Custom: ${escapeHtml(d.teamDesc.trim())}</span>` : '<span class="val-blank">Omitted (blank)</span>')
      }</td></tr>` : ''}
      <tr><th>Volume</th><td>${renderVal(d.volume, '', ' m³')}</td></tr>
      ${!isDisposal ? `
      <tr><th>Mileage</th><td>${renderVal(d.mileage, '', ' miles')}</td></tr>
      <tr><th>Duration</th><td>${renderVal(durationText)}</td></tr>` : ''}
      <tr><th>Collection postcode</th><td>${renderVal(d.collectionLocation)}</td></tr>
      <tr><th>Collection property access</th><td>${renderVal(d.collectionAccess)}</td></tr>
      ${!isDisposal ? `
      <tr><th>Delivery postcode</th><td>${renderVal(d.deliveryLocation)}</td></tr>
      <tr><th>Delivery property access</th><td>${renderVal(d.deliveryAccess)}</td></tr>` : ''}
      ${!isHourly ? `
      <tr><th>${t.startsWith('STANDARD') ? 'Property description' : 'Inventory'}</th><td>${
        t.startsWith('STANDARD')
          ? (d.propertyDescription && d.propertyDescription.trim() ? `<span class="val-present">Standard items for ${escapeHtml(d.propertyDescription.trim())}</span>` : '<span class="val-blank">Blank (not provided)</span>')
          : (d.inventory && d.inventory.trim() ? `<pre style="font-family:inherit;margin:0;white-space:pre-wrap;">${escapeHtml(d.inventory.trim())}</pre>` : '<span class="val-blank">Blank (not provided)</span>')
      }</td></tr>` : ''}
      <tr><th>Additional included services</th><td>${servicesHtml}</td></tr>
    </table>
  `;

  el.reviewSummaryContent.innerHTML = html;
  el.reviewModal.classList.remove('hidden');
}

document.addEventListener('DOMContentLoaded', init);
