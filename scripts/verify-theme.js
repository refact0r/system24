/* Checks the theme files that CI cannot see by rebuilding:
 *   - every installable theme file starts with exactly one build import (config.buildImport);
 *   - the defaults file and every theme file declare the same public variables as the base theme;
 *   - every CSS source and theme file has balanced braces, brackets, parentheses, strings and comments;
 *   - every theme file's @version matches package.json, and every jsDelivr link to this repository
 *     (the build import, fonts, images) uses package.json's major version as its range.
 * Exits 1 when any check fails. */

const fs = require('node:fs');
const path = require('node:path');

const { config, root, srcDir } = require('./build');

const posix = (file) => file.split(path.sep).join('/');
const flavorsDir = path.join(path.dirname(config.baseFile), 'flavors');
const entryPoints = [
    config.baseFile,
    ...fs.readdirSync(path.join(root, flavorsDir))
        .filter((file) => file.endsWith('.theme.css'))
        .sort()
        .map((file) => posix(path.join(flavorsDir, file))),
];
const sources = config.sourceFiles.map((file) => posix(path.relative(root, path.join(srcDir, file))));

const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const lineAt = (text, index) => text.slice(0, index).split('\n').length;
const stripComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, ' '));

let failed = false;
function fail(message) {
    console.error(message);
    failed = true;
}

function checkImport(file, source) {
    const css = stripComments(source).trimStart();
    const imports = css.match(/@import\b/gi) || [];
    if (!css.startsWith(config.buildImport) || imports.length !== 1 || source.split(config.buildImport).length !== 2) {
        fail(`${file} must start with exactly one build import: ${config.buildImport}`);
    }
}

// Names of custom properties declared at the start of a line, which is how the public options are written.
function publicVariables(source) {
    return new Set([...stripComments(source).matchAll(/^\s*(--[\w-]+)\s*:/gm)].map((match) => match[1]));
}

function checkVariables(file, expected, actual) {
    const missing = [...expected].filter((name) => !actual.has(name));
    const extra = [...actual].filter((name) => !expected.has(name));
    if (missing.length) fail(`${file} is missing public variables declared in ${config.baseFile}: ${missing.join(', ')}`);
    if (extra.length) fail(`${file} declares variables that ${config.baseFile} does not: ${extra.join(', ')}`);
}

// Not a CSS parser: catches the edits that break everything after them (an unclosed block, string or comment).
function checkSyntax(file, text) {
    const pairs = { '}': '{', ')': '(', ']': '[' };
    const stack = [];
    for (let i = 0; i < text.length; i++) {
        const character = text[i];
        if (character === '/' && text[i + 1] === '*') {
            const end = text.indexOf('*/', i + 2);
            if (end === -1) return fail(`${file}:${lineAt(text, i)} unterminated comment`);
            i = end + 1;
        } else if (character === '"' || character === "'") {
            let j = i + 1;
            while (j < text.length && text[j] !== character && text[j] !== '\n') j += text[j] === '\\' ? 2 : 1;
            if (text[j] !== character) return fail(`${file}:${lineAt(text, i)} unterminated string`);
            i = j;
        } else if (character === '\\') {
            i++;
        } else if ('{(['.includes(character)) {
            stack.push({ character, index: i });
        } else if (character in pairs) {
            const open = stack.pop();
            if (!open || open.character !== pairs[character]) {
                return fail(`${file}:${lineAt(text, i)} unexpected '${character}'`);
            }
        }
    }
    if (stack.length) {
        const open = stack[stack.length - 1];
        fail(`${file}:${lineAt(text, open.index)} '${open.character}' is never closed`);
    }
}

const { version } = JSON.parse(read('package.json'));
const major = version.split('.')[0];
// The repository part of the build import, e.g. "gh/owner/repo@"; links to it must use the major version range.
const cdnRepo = config.buildImport.match(/\/(gh\/[^/@]+\/[^/@]+@)/)?.[1];

function checkVersion(file, source) {
    const declared = source.match(/@version\s+(\S+)/)?.[1];
    if (declared !== version) fail(`${file} declares @version ${declared ?? '(none)'}, package.json has ${version}`);
}

function checkCdnRange(file, source) {
    if (!cdnRepo) return;
    for (const match of source.matchAll(new RegExp(`${cdnRepo.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}([^/'"\\s)]+)`, 'g'))) {
        if (match[1] !== major) {
            fail(`${file}:${lineAt(source, match.index)} links ${cdnRepo}${match[1]}; expected @${major} (package.json ${version})`);
        }
    }
}

const baseVariables = publicVariables(read(config.baseFile));
checkVariables(config.defaultsFile, baseVariables, publicVariables(read(config.defaultsFile)));
for (const file of entryPoints) {
    const source = read(file);
    checkImport(file, source);
    checkVersion(file, source);
    if (file !== config.baseFile) checkVariables(file, baseVariables, publicVariables(source));
}
for (const file of [...sources, ...entryPoints]) {
    const source = read(file);
    checkSyntax(file, source);
    checkCdnRange(file, source);
}
checkCdnRange('README.md', read('README.md'));

if (failed) {
    process.exitCode = 1;
} else {
    console.log(
        `Verified ${entryPoints.length} theme entry points (build import, version ${version}, ` +
            `${baseVariables.size} public variables) and the syntax and @${major} links of ` +
            `${sources.length + entryPoints.length} CSS files.`,
    );
}
