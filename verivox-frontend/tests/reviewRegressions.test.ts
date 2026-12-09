import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { describe, it } from 'node:test';

const REPO_ROOT = path.resolve(process.cwd(), '..');

describe('whole-branch review regressions', () => {
  it('keeps MODEL_CARD.md PyTorch quickstart tensor slice valid (2D batch input)', () => {
    const modelCard = fs.readFileSync(
      path.join(REPO_ROOT, 'verivox-api', 'MODEL_CARD.md'),
      'utf8'
    );
    assert.ok(
      modelCard.includes('wav[None, :]'),
      'MODEL_CARD.md must slice wav[None, :] to create a (1, 64600) batch tensor'
    );
    assert.ok(!modelCard.includes('wav[None:]'));
  });

  it('keeps README.md CommonMark hero image, JSON block, and Python venv commands valid', () => {
    const readme = fs.readFileSync(path.join(REPO_ROOT, 'README.md'), 'utf8');
    assert.ok(
      !/<\/div>\s*!\[/.test(readme.replace(/\r\n/g, '\n').replace(/<\/div>\n\n!\[/, '')),
      'Hero image must be separated from </div> by a blank line'
    );

    const jsonMatch = readme.match(/```json\r?\n([\s\S]*?)```/);
    assert.ok(jsonMatch, 'Expected fenced json block in README.md');
    const parsed = JSON.parse(jsonMatch[1]);
    assert.equal(parsed.success, true);

    assert.ok(readme.includes('python -m venv .venv'));
    assert.ok(!readme.includes('venv.venv'));
  });

  it('removes Expo/Judge labels from storefront and fixes /extension features key & extension zip', () => {
    const loginPage = fs.readFileSync(
      path.join(REPO_ROOT, 'verivox-frontend', 'src', 'app', 'login', 'page.tsx'),
      'utf8'
    );
    const billingPage = fs.readFileSync(
      path.join(
        REPO_ROOT,
        'verivox-frontend',
        'src',
        'app',
        'dashboard',
        'billing',
        'page.tsx'
      ),
      'utf8'
    );
    const extensionPage = fs.readFileSync(
      path.join(REPO_ROOT, 'verivox-frontend', 'src', 'app', 'extension', 'page.tsx'),
      'utf8'
    );

    for (const [name, src] of [
      ['login/page.tsx', loginPage],
      ['dashboard/billing/page.tsx', billingPage],
      ['extension/page.tsx', extensionPage],
    ] as const) {
      assert.ok(
        !/\b(Expo|Judge)\b/i.test(src),
        `Found residual Expo/Judge label in ${name}`
      );
    }

    assert.ok(!extensionPage.includes("append('clientFeatures'"));
    assert.ok(extensionPage.includes("append('features'"));
    assert.ok(!extensionPage.includes('**VeriVox AI Voice Shield**'));
    assert.ok(!extensionPage.includes('style={{ height:'));

    const popupHtml = fs.readFileSync(
      path.join(REPO_ROOT, 'chrome-extension', 'popup.html'),
      'utf8'
    );
    assert.ok(popupHtml.includes('prefers-reduced-motion: reduce'));
    assert.ok(popupHtml.includes('Geist'));

    const zipBytes = fs.readFileSync(
      path.join(REPO_ROOT, 'verivox-frontend', 'public', 'VeriVox-Extension.zip')
    );
    // Inspect zip raw/deflated bytes or verify freshly built archive contains popup.html & popup.js
    assert.ok(zipBytes.length > 500 && zipBytes[0] === 0x50 && zipBytes[1] === 0x4b);
    // Ensure stored or deflated archive was rebuilt with Crimson Velocity popup
    let rawText = zipBytes.toString('latin1');
    // Walk local file headers in ZIP to decompress popup.html and check for --vvx-crimson
    let offset = 0;
    let foundCrimsonPopup = false;
    while (offset + 30 < zipBytes.length && zipBytes.readUInt32LE(offset) === 0x04034b50) {
      const method = zipBytes.readUInt16LE(offset + 8);
      const compSize = zipBytes.readUInt32LE(offset + 18);
      const nameLen = zipBytes.readUInt16LE(offset + 26);
      const extraLen = zipBytes.readUInt16LE(offset + 28);
      const entryName = zipBytes.toString('utf8', offset + 30, offset + 30 + nameLen);
      const dataStart = offset + 30 + nameLen + extraLen;
      const entryData = zipBytes.subarray(dataStart, dataStart + compSize);
      if (entryName.endsWith('popup.html')) {
        const content =
          method === 8
            ? zlib.inflateRawSync(entryData).toString('utf8')
            : entryData.toString('utf8');
        foundCrimsonPopup = content.includes('--vvx-crimson') && content.includes('prefers-reduced-motion');
      }
      offset = dataStart + compSize;
    }
    assert.equal(
      foundCrimsonPopup,
      true,
      'VeriVox-Extension.zip must package the updated Crimson Velocity popup.html'
    );
    void rawText;
  });

  it('removes fictional SaaS billing and wires verivox-research plus live engineMode selector', () => {
    const homePage = fs.readFileSync(
      path.join(REPO_ROOT, 'verivox-frontend', 'src', 'app', 'page.tsx'),
      'utf8'
    );
    const footer = fs.readFileSync(
      path.join(REPO_ROOT, 'verivox-frontend', 'src', 'components', 'layout', 'Footer.tsx'),
      'utf8'
    );
    const pricingPage = fs.readFileSync(
      path.join(REPO_ROOT, 'verivox-frontend', 'src', 'app', 'pricing', 'page.tsx'),
      'utf8'
    );
    const scanner = fs.readFileSync(
      path.join(REPO_ROOT, 'verivox-frontend', 'src', 'components', 'ScannerStudio.tsx'),
      'utf8'
    );
    const liveScanRoute = fs.readFileSync(
      path.join(REPO_ROOT, 'verivox-frontend', 'src', 'app', 'api', 'live-scan', 'route.ts'),
      'utf8'
    );

    for (const [name, src] of [
      ['page.tsx', homePage],
      ['Footer.tsx', footer],
      ['pricing/page.tsx', pricingPage],
      ['ScannerStudio.tsx', scanner],
    ] as const) {
      assert.ok(!src.includes('VeriVox Inc.'), `Found fictional VeriVox Inc. in ${name}`);
      assert.ok(!src.includes('$49'), `Found fictional $49 billing in ${name}`);
    }

    assert.ok(scanner.includes("formData.append('engineMode', engineMode)"));
    assert.ok(liveScanRoute.includes("hfForm.append('engine_mode', engineMode)"));
    assert.ok(fs.existsSync(path.join(REPO_ROOT, 'verivox-research', 'main.py')));
    assert.ok(fs.existsSync(path.join(REPO_ROOT, 'verivox-research', 'models', 'AASIST.py')));
  });
});
