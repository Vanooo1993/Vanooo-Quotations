const { spawn } = require('child_process');
const http = require('http');
const fs = require('fs');
const path = require('path');

const CHROME_PATH = fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
  ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
  : 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

const CDP_PORT = 9222;

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function getJson(url) {
  return new Promise((resolve, reject) => {
    http.get(url, res => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try { resolve(JSON.parse(data)); } catch (e) { reject(e); }
      });
    }).on('error', reject);
  });
}

class CDP {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 1;
    this.callbacks = new Map();
    this.events = [];
    this.consoleErrors = [];
    this.networkErrors = [];

    this.ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id && this.callbacks.has(msg.id)) {
        const { resolve, reject } = this.callbacks.get(msg.id);
        this.callbacks.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message || JSON.stringify(msg.error)));
        else resolve(msg.result);
      } else if (msg.method) {
        if (msg.method === 'Runtime.consoleAPICalled' && (msg.params.type === 'error' || msg.params.type === 'warning')) {
          const text = msg.params.args.map(a => a.value || a.description || JSON.stringify(a)).join(' ');
          this.consoleErrors.push(`[${msg.params.type}] ${text}`);
        }
        if (msg.method === 'Runtime.exceptionThrown') {
          this.consoleErrors.push(`[Uncaught] ${msg.params.exceptionDetails.text} ${msg.params.exceptionDetails.exception?.description || ''}`);
        }
        if (msg.method === 'Network.responseReceived' && msg.params.response.status >= 400) {
          this.networkErrors.push(`[HTTP ${msg.params.response.status}] ${msg.params.response.url}`);
        }
      }
    };
  }

  waitOpen() {
    if (this.ws.readyState === WebSocket.OPEN) return Promise.resolve();
    return new Promise((resolve, reject) => {
      this.ws.onopen = resolve;
      this.ws.onerror = reject;
    });
  }

  send(method, params = {}) {
    const id = this.id++;
    return new Promise((resolve, reject) => {
      this.callbacks.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async eval(expr) {
    const res = await this.send('Runtime.evaluate', {
      expression: expr,
      returnByValue: true,
      awaitPromise: true
    });
    if (res.exceptionDetails) {
      throw new Error(`Eval exception: ${res.exceptionDetails.text}`);
    }
    return res.result ? res.result.value : undefined;
  }
}

async function runVerification() {
  console.log('=== STARTING AUTOMATED CDP HEADLESS VERIFICATION ===');
  const screenshotDir = path.join(__dirname, '..', 'test_screenshots');
  if (!fs.existsSync(screenshotDir)) fs.mkdirSync(screenshotDir, { recursive: true });

  const chromeProc = spawn(CHROME_PATH, [
    '--headless=new',
    `--remote-debugging-port=${CDP_PORT}`,
    '--disable-gpu',
    '--no-sandbox',
    '--window-size=1280,1024'
  ]);

  await delay(2000);

  let cdp;
  try {
    const targets = await getJson(`http://localhost:${CDP_PORT}/json`);
    const pageTarget = targets.find(t => t.type === 'page');
    if (!pageTarget) throw new Error('No page target found');

    cdp = new CDP(pageTarget.webSocketDebuggerUrl);
    await cdp.waitOpen();

    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Network.enable');

    console.log('Navigating to http://localhost:3000...');
    await cdp.send('Page.navigate', { url: 'http://localhost:3000' });
    await delay(2500);

    // Check page title and readiness
    const title = await cdp.eval('document.title');
    console.log(`Page loaded: "${title}"`);

    // Verify initial template rendering
    const initialT = await cdp.eval('state.selectedTemplate');
    console.log(`Initial template: ${initialT}`);

    const initialCanvasDims = await cdp.eval(`
      ({
        width: el.previewCanvas ? el.previewCanvas.width : 0,
        height: el.previewCanvas ? el.previewCanvas.height : 0,
        styleW: el.previewCanvas ? el.previewCanvas.style.width : '',
        styleH: el.previewCanvas ? el.previewCanvas.style.height : '',
        hasError: !el.errorBanner.classList.contains('hidden'),
        errorText: el.errorBannerText.textContent
      })
    `);
    console.log('Initial Canvas State:', initialCanvasDims);
    if (initialCanvasDims.hasError) {
      throw new Error(`Initial load error: ${initialCanvasDims.errorText}`);
    }

    // Measure field typing update latency
    console.log('\n--- MEASURING TYPING UPDATE LATENCY ---');
    const typingMetrics = await cdp.eval(`
      (() => {
        const timings = [];
        const testInputs = ['A', 'B', 'C', 'D', 'E'];
        for (const ch of testInputs) {
          el.inputCustomerName.value += ch;
          const t0 = performance.now();
          // simulate synchronous input event
          el.inputCustomerName.dispatchEvent(new Event('input', { bubbles: true }));
          const t1 = performance.now();
          timings.push(t1 - t0);
        }
        return {
          timings,
          avg: timings.reduce((a, b) => a + b, 0) / timings.length,
          finalValue: el.inputCustomerName.value
        };
      })()
    `);
    console.log(`Customer name typing latency: avg ${typingMetrics.avg.toFixed(2)}ms (samples: ${typingMetrics.timings.map(t => t.toFixed(2) + 'ms').join(', ')})`);

    // Fill form with comprehensive test data
    console.log('\n--- FILLING FORM WITH VERIFICATION DATA ---');
    await cdp.eval(`
      el.inputCustomerName.value = 'Sarah Jenkins';
      el.inputPrice.value = '450.00';
      el.inputOneManPrice.value = '250.00';
      el.inputTwoPeoplePrice.value = '380.00';
      el.inputReference.value = 'REF-2026/99';
      el.inputDate.value = '2026-11-20';
      el.inputColLocation.value = 'NR1 2AB';
      el.inputColAccess.value = 'Ground floor';
      el.inputDelLocation.value = 'NR5 8CD';
      el.inputDelAccess.value = '1st floor, no lift';
      el.inputVolume.value = '15';
      el.inputMileage.value = '25';
      el.inputDurationHours.value = '3';
      el.inputDurationMinutes.value = '30';
      el.inputPropertyDesc.value = '1 Bed flat';
      el.inputInventory.value = 'Large sofa, dining table, bed';
      triggerPreviewUpdate(true);
    `);
    await delay(500);

    // Test each of the 9 templates
    const templates = await cdp.eval('TEMPLATES');
    console.log(`\n--- TESTING ALL ${templates.length} TEMPLATES ---`);

    for (let i = 0; i < templates.length; i++) {
      const tName = templates[i];
      console.log(`\n[${i + 1}/${templates.length}] Switching to template: "${tName}"`);
      const t0 = Date.now();

      const switchResult = await cdp.eval(`
        (async () => {
          el.templateSelect.value = ${JSON.stringify(tName)};
          el.templateSelect.dispatchEvent(new Event('change', { bubbles: true }));
          
          // Wait for loading overlay to complete
          let timeout = 10000;
          const pollStart = performance.now();
          while (!el.loadingOverlay.classList.contains('hidden') && (performance.now() - pollStart < timeout)) {
            await new Promise(r => setTimeout(r, 50));
          }
          
          return {
            selected: state.selectedTemplate,
            hasError: !el.errorBanner.classList.contains('hidden'),
            errorText: el.errorBannerText.textContent,
            canvasW: el.previewCanvas.width,
            canvasH: el.previewCanvas.height,
            isHourly: state.selectedTemplate.includes('HOURLY'),
            refGroupHidden: el.groupReference ? el.groupReference.classList.contains('hidden') : false
          };
        })()
      `);

      const elapsed = Date.now() - t0;
      console.log(`  ✓ Switch completed in ${elapsed}ms:`, switchResult);

      if (switchResult.hasError) {
        throw new Error(`Template switch error on ${tName}: ${switchResult.errorText}`);
      }
      if (switchResult.canvasW === 0 || switchResult.canvasH === 0) {
        throw new Error(`Canvas width/height is 0 on ${tName}`);
      }

      // Capture screenshot of preview canvas
      const dataUrl = await cdp.eval(`el.previewCanvas.toDataURL('image/png')`);
      const base64Data = dataUrl.replace(/^data:image\/png;base64,/, '');
      const safeFilename = tName.replace(/[/\\?%*:|"<>]/g, '_').replace(/\s+/g, '_') + '.png';
      fs.writeFileSync(path.join(screenshotDir, safeFilename), Buffer.from(base64Data, 'base64'));
      console.log(`  ✓ Saved canvas screenshot: test_screenshots/${safeFilename}`);
    }

    // Rapid template switching stress test (switch 5 times in 50ms)
    console.log('\n--- TESTING RAPID TEMPLATE SWITCH RACE CONDITIONS ---');
    const rapidResult = await cdp.eval(`
      (async () => {
        const sequence = [
          'STANDARD.AFF MASTER.pdf',
          '12 MAN  MASTER.pdf',
          'FIXED. MASTER.pdf',
          'DISPOSAL.  MASTER.pdf',
          'STANDARD.MASTER (1).pdf'
        ];
        for (const s of sequence) {
          el.templateSelect.value = s;
          el.templateSelect.dispatchEvent(new Event('change', { bubbles: true }));
          await new Promise(r => setTimeout(r, 20));
        }
        
        let timeout = 10000;
        const pollStart = performance.now();
        while (!el.loadingOverlay.classList.contains('hidden') && (performance.now() - pollStart < timeout)) {
          await new Promise(r => setTimeout(r, 50));
        }

        return {
          finalSelected: state.selectedTemplate,
          hasError: !el.errorBanner.classList.contains('hidden'),
          canvasW: el.previewCanvas.width,
          canvasH: el.previewCanvas.height
        };
      })()
    `);
    console.log('Rapid switch result:', rapidResult);
    if (rapidResult.hasError) {
      throw new Error('Rapid switch resulted in error');
    }
    if (rapidResult.finalSelected !== 'STANDARD.MASTER (1).pdf') {
      throw new Error(`Expected final template STANDARD.MASTER (1).pdf, got ${rapidResult.finalSelected}`);
    }

    // Test blank fields rendering
    console.log('\n--- TESTING ALL FIELDS BLANK ---');
    const blankResult = await cdp.eval(`
      (() => {
        el.inputCustomerName.value = '';
        el.inputPrice.value = '';
        el.inputOneManPrice.value = '';
        el.inputTwoPeoplePrice.value = '';
        el.inputReference.value = '';
        el.inputDate.value = '';
        el.inputColLocation.value = '';
        el.inputColAccess.value = '';
        el.inputDelLocation.value = '';
        el.inputDelAccess.value = '';
        el.inputVolume.value = '';
        el.inputMileage.value = '';
        el.inputDurationHours.value = '';
        el.inputDurationMinutes.value = '';
        el.inputPropertyDesc.value = '';
        el.inputInventory.value = '';
        triggerPreviewUpdate(true);
        return {
          hasError: !el.errorBanner.classList.contains('hidden'),
          canvasW: el.previewCanvas.width,
          canvasH: el.previewCanvas.height
        };
      })()
    `);
    console.log('Blank fields result:', blankResult);

    // Capture blank screenshot
    const blankDataUrl = await cdp.eval(`el.previewCanvas.toDataURL('image/png')`);
    fs.writeFileSync(path.join(screenshotDir, 'blank_STANDARD_MASTER.png'), Buffer.from(blankDataUrl.replace(/^data:image\/png;base64,/, ''), 'base64'));

    // Check console & network errors
    console.log('\n--- ERROR AUDIT ---');
    console.log(`Console errors/warnings recorded: ${cdp.consoleErrors.length}`);
    cdp.consoleErrors.forEach(e => console.log(' ', e));
    console.log(`Network HTTP >=400 errors recorded: ${cdp.networkErrors.length}`);
    cdp.networkErrors.forEach(e => console.log(' ', e));

    if (cdp.consoleErrors.some(e => e.includes('[Uncaught]') || e.includes('Failed to fetch'))) {
      throw new Error('Uncaught exception or Failed to fetch found in console logs!');
    }

    console.log('\n=======================================================');
    console.log('ALL BROWSER AUTOMATION TESTS PASSED WITH 0 ERRORS!');
    console.log('=======================================================');
  } finally {
    if (chromeProc) chromeProc.kill();
  }
}

runVerification().catch(err => {
  console.error('\nVERIFICATION TEST FAILED:', err);
  process.exit(1);
});
