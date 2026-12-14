// Generates screenshots of every theme flavor by swapping the active Vesktop
// theme file (Vencord hot-reloads it), then capturing the Vesktop window
// (macOS, with the window frame) or its page over CDP (elsewhere, no frame).
//
// Usage: npm run screenshot [-- <filter>...]
//   <filter>  only shoot themes whose output name contains a filter substring
//             (e.g. `npm run screenshot -- nord mocha`; the base theme's name
//             is derived from `baseFile` in theme.config.js)
//
// Env (all optional):
//   SCREENSHOT_THEME_PATH  theme file to overwrite (default: first DEV_OUTPUT_PATH entry in .env)
//   SCREENSHOT_OUTPUT_DIR  where to save pngs (default: assets/flavors)
//   SCREENSHOT_DELAY_MS    wait between writing the theme and capturing (default: 2500)
//   SCREENSHOT_APP_NAME    app to activate/capture (default: Vesktop; macOS only)
//   CDP_PORT               debug port of the client (default: 9229; other platforms only)
//
// The original theme file is restored when the run finishes or is interrupted.
// macOS uses screencapture + a Swift CGWindowList helper and sips. Other platforms
// capture over CDP (scripts/cdp.mjs), so Vesktop must run with --remote-debugging-port
// (see docs/DESKTOP_DEV.md); nothing else needs installing.

const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { pathToFileURL } = require('url');

const { buildSource, config, root } = require('./build');

require('dotenv').config({ path: path.join(root, '.env') });

const appName = process.env.SCREENSHOT_APP_NAME || 'Vesktop';
const delayMs = parseInt(process.env.SCREENSHOT_DELAY_MS || '2500', 10);
const outputDir = process.env.SCREENSHOT_OUTPUT_DIR || path.join(root, 'assets', 'flavors');
const thumbsDir = path.join(outputDir, 'thumbs');
const thumbWidth = 1512;
const baseName = path.basename(config.baseFile).replace(/\.theme\.css$/, '');
const flavorsDir = path.join(root, path.dirname(config.baseFile), 'flavors');
const macOS = process.platform === 'darwin';

const themePath =
    process.env.SCREENSHOT_THEME_PATH ||
    (process.env.DEV_OUTPUT_PATH || '')
        .split(',')
        .map((p) => p.trim())
        .filter(Boolean)[0];

if (!themePath) {
    console.error('No target theme file. Set DEV_OUTPUT_PATH in .env or SCREENSHOT_THEME_PATH.');
    process.exit(1);
}
if (!fs.existsSync(themePath)) {
    console.error(`Target theme file does not exist: ${themePath}`);
    process.exit(1);
}

const windowIdHelper = `
import CoreGraphics
import Foundation
let target = CommandLine.arguments[1].lowercased()
let opts = CGWindowListOption([.optionOnScreenOnly, .excludeDesktopElements])
guard let list = CGWindowListCopyWindowInfo(opts, kCGNullWindowID) as? [[String: Any]] else { exit(1) }
for w in list {
    let owner = (w[kCGWindowOwnerName as String] as? String ?? "").lowercased()
    let layer = w[kCGWindowLayer as String] as? Int ?? -1
    let bounds = w[kCGWindowBounds as String] as? [String: Double] ?? [:]
    if owner == target, layer == 0, (bounds["Width"] ?? 0) > 400 {
        print(w[kCGWindowNumber as String] as? Int ?? 0)
        exit(0)
    }
}
exit(1)
`;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// write via temp file + rename: Vencord watches the themes *directory*, and an
// in-place overwrite fires no directory event (no hot reload), while a rename does
function writeTheme(content) {
    const tmpPath = path.join(path.dirname(themePath), '.screenshot-flavors.tmp');
    fs.writeFileSync(tmpPath, content);
    fs.renameSync(tmpPath, themePath);
}

function activateApp() {
    execFileSync('osascript', ['-e', `tell application "${appName}" to activate`]);
}

function getWindowId() {
    const helperPath = path.join(os.tmpdir(), 'theme-screenshot-winid.swift');
    fs.writeFileSync(helperPath, windowIdHelper);
    const out = execFileSync('swift', [helperPath, appName], { encoding: 'utf8' }).trim();
    if (!out) throw new Error(`no on-screen ${appName} window found`);
    return out;
}

// Page capture over CDP: a PNG at the window's resolution, and a JPEG thumbnail at most thumbWidth wide.
async function captureCdp(cdp, evaluate, outPath, thumbPath) {
    const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' });
    const png = Buffer.from(data, 'base64');
    fs.writeFileSync(outPath, png);
    const width = png.readUInt32BE(16); // PNG IHDR
    const thumb = { format: 'jpeg', quality: 85 };
    if (width > thumbWidth) {
        const viewport = await evaluate(cdp, '({ width: innerWidth, height: innerHeight })');
        thumb.clip = { x: 0, y: 0, ...viewport, scale: thumbWidth / width };
    }
    const { data: jpeg } = await cdp.send('Page.captureScreenshot', thumb);
    fs.writeFileSync(thumbPath, Buffer.from(jpeg, 'base64'));
}

function compileFlavor(flavorPath, compiledSource) {
    const flavor = fs.readFileSync(flavorPath, 'utf8');
    const matches = flavor.split(config.buildImport).length - 1;
    if (matches !== 1) {
        throw new Error(`Expected exactly one build import in ${flavorPath}; found ${matches}`);
    }
    return flavor.replace(config.buildImport, compiledSource);
}

async function main() {
    const filters = process.argv.slice(2).map((f) => f.toLowerCase());
    const themes = [
        { name: baseName, file: path.join(root, config.baseFile) },
        ...fs
            .readdirSync(flavorsDir)
            .filter((file) => file.endsWith('.theme.css'))
            // non-palette files (config.screenshotSkip) are skipped unless explicitly filtered for
            .filter((file) => filters.length > 0 || !(config.screenshotSkip || []).includes(file))
            .map((file) => ({
                name: file.replace(new RegExp(`^${baseName}-`), '').replace(/\.theme\.css$/, ''),
                file: path.join(flavorsDir, file),
            })),
    ]
        .filter(({ name }) => filters.length === 0 || filters.some((f) => name.includes(f)))
        .sort((a, b) => a.name.localeCompare(b.name));

    if (themes.length === 0) {
        console.error(`No themes match: ${filters.join(', ')}`);
        process.exit(1);
    }

    const compiledSource = buildSource();
    const original = fs.readFileSync(themePath, 'utf8');
    let restored = false;
    const restore = () => {
        if (restored) return;
        restored = true;
        writeTheme(original);
        console.log(`Restored ${themePath}`);
    };
    process.on('SIGINT', () => {
        restore();
        process.exit(130);
    });

    fs.mkdirSync(outputDir, { recursive: true });
    fs.mkdirSync(thumbsDir, { recursive: true });
    let windowId;
    let cdp;
    let evaluate;
    if (macOS) {
        activateApp();
        await sleep(1000);
        windowId = getWindowId();
    } else {
        const cdpModule = await import(pathToFileURL(path.join(__dirname, 'cdp.mjs')).href);
        cdp = await cdpModule.connect();
        evaluate = cdpModule.evaluate;
    }

    try {
        for (const { name, file } of themes) {
            const outPath = path.join(outputDir, `${name}.png`);
            const thumbPath = path.join(thumbsDir, `${name}.jpg`);
            writeTheme(compileFlavor(file, compiledSource));
            await sleep(delayMs);
            if (!macOS) {
                await captureCdp(cdp, evaluate, outPath, thumbPath);
                console.log(`Captured ${path.relative(root, outPath)}`);
                continue;
            }
            try {
                execFileSync('screencapture', ['-o', '-x', `-l${windowId}`, outPath]);
            } catch {
                // window may have moved to another space or been reopened; retry once
                activateApp();
                await sleep(1000);
                windowId = getWindowId();
                execFileSync('screencapture', ['-o', '-x', `-l${windowId}`, outPath]);
            }
            // smaller jpeg copies keep the README's flavor grid fast to load
            execFileSync(
                'sips',
                ['-s', 'format', 'jpeg', '-s', 'formatOptions', '85', '-Z', `${thumbWidth}`, outPath, '--out', thumbPath],
                { stdio: 'ignore' }
            );
            console.log(`Captured ${path.relative(root, outPath)}`);
        }
    } finally {
        cdp?.close();
        restore();
    }
}

main().catch((error) => {
    console.error(error.message || error);
    process.exit(1);
});
