const fs = require('fs');
const path = require('path');
const JSZip = require('jszip');

async function createDeployZip() {
  const zip = new JSZip();

  const filesToAdd = [
    'app.js',
    'server.js',
    'pdfGenerator.js',
    'package.json',
    'package-lock.json',
    '.env.example',
    'README_HOSTINGER_DEPLOYMENT.md'
  ];

  for (const f of filesToAdd) {
    if (fs.existsSync(f)) {
      zip.file(f, fs.readFileSync(f));
      console.log('Added root file:', f);
    }
  }

  function addDir(dirPath, zipFolder) {
    const items = fs.readdirSync(dirPath);
    for (const item of items) {
      const fullPath = path.join(dirPath, item);
      const stat = fs.statSync(fullPath);
      if (stat.isDirectory()) {
        const subFolder = zipFolder.folder(item);
        addDir(fullPath, subFolder);
      } else {
        zipFolder.file(item, fs.readFileSync(fullPath));
      }
    }
  }

  const dirsToAdd = ['database', 'public', 'templates_pdf'];
  for (const d of dirsToAdd) {
    if (fs.existsSync(d)) {
      const folder = zip.folder(d);
      addDir(d, folder);
      console.log('Added directory:', d);
    }
  }

  console.log('Generating ZIP archive...');
  const content = await zip.generateAsync({
    type: 'nodebuffer',
    compression: 'DEFLATE',
    compressionOptions: { level: 9 }
  });

  const outPath = path.resolve('vanooo-quotations-deploy.zip');
  fs.writeFileSync(outPath, content);
  console.log('Saved deployment ZIP to:', outPath);
  console.log('Size:', (content.length / (1024 * 1024)).toFixed(2), 'MB');
}

createDeployZip().catch(console.error);
