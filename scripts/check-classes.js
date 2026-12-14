/* Flags Discord classes in src/*.css that no longer exist in the current Discord client.
 *
 *   npm run check-classes                 # check against Discord Stable's classes (cached for 6h)
 *   npm run check-classes -- --canary     # check against Canary instead, to see what's coming
 *   npm run check-classes -- --refresh    # re-download the class list
 *   npm run check-classes -- --json       # machine-readable output
 *   npm run check-classes -- --source <url-or-path>
 *
 * Default source is a mirror of itmesarah/DiscordClasses (the original GitHub repo was removed in Nov 2026).
 * Accepts the DiscordClasses format ({ module: { key: "class" } }) or
 * sadan's dump format ({ module: { class_names: [{ value }] } }). Exits 1 when dead classes are found, 2 when the
 * class list looks older than the theme (more than half of its classes missing) or cannot be loaded. */

const fs = require('fs');
const path = require('path');

const { config, root, srcDir } = require('./build');

const MIRROR = 'https://raw.githubusercontent.com/Vexadros/DiscordClasses/main';
const STABLE_SOURCE = `${MIRROR}/stableclasses.json`;
const CANARY_SOURCE = `${MIRROR}/canaryclasses.json`;
const CACHE_FILE = path.join(root, '.theme-dev', 'classes.json');
const CACHE_TTL_MS = 6 * 60 * 60 * 1000;
// above this share of missing classes the snapshot, not the theme, is out of date
const STALE_RATIO = 0.5;
// Discord's hashed class names: readable name, underscore, 6-char hash. The hash was hex until Nov 2026
// (listItem__650eb, grabber_ec237e) and is now base64-ish (container_idTHId, chatHeaderBar_By_-nl).
const CLASS_PATTERN = /\.(-?[A-Za-z_][\w-]*?_[\w-]{6})(?![\w-])/g;

const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const option = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);

async function loadSource() {
    const source = option('--source') || (flag('--canary') ? CANARY_SOURCE : STABLE_SOURCE);
    if (!/^https?:/.test(source)) return JSON.parse(fs.readFileSync(source, 'utf8'));

    const cached = fs.existsSync(CACHE_FILE) && JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8'));
    if (cached && cached.source === source && Date.now() - cached.fetchedAt < CACHE_TTL_MS && !flag('--refresh')) {
        return cached.data;
    }
    const response = await fetch(source);
    if (!response.ok) throw new Error(`${response.status} ${response.statusText} — ${source}`);
    const data = await response.json();
    fs.mkdirSync(path.dirname(CACHE_FILE), { recursive: true });
    fs.writeFileSync(CACHE_FILE, JSON.stringify({ source, fetchedAt: Date.now(), data }));
    return data;
}

function classesFrom(data) {
    const classes = new Set();
    for (const module of Object.values(data)) {
        const values = Array.isArray(module?.class_names)
            ? module.class_names.map((entry) => entry.value)
            : Object.values(module).filter((value) => typeof value === 'string');
        // composed values look like "button_abc123 base_def456"; every token is a real class
        for (const value of values) for (const name of value.split(' ')) if (name) classes.add(name);
    }
    return classes;
}

const readableName = (name) => name.replace(/_[\w-]{6}$/, '');

function usedClasses() {
    const used = [];
    for (const file of config.sourceFiles) {
        const text = fs.readFileSync(path.join(srcDir, file), 'utf8');
        // blank out comments but keep newlines so line numbers stay right
        const stripped = text.replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, ' '));
        const lines = text.split('\n');
        stripped.split('\n').forEach((line, index) => {
            for (const match of line.matchAll(CLASS_PATTERN)) {
                used.push({ name: match[1], file: `src/${file}`, line: index + 1, text: lines[index].trim() });
            }
        });
    }
    return used;
}

async function main() {
    const data = await loadSource();
    const live = classesFrom(data);
    const byName = new Map();
    for (const name of live) {
        const key = readableName(name);
        if (!byName.has(key)) byName.set(key, []);
        byName.get(key).push(name);
    }

    const used = usedClasses();
    const dead = used.filter((use) => !live.has(use.name));
    const deadNames = [...new Set(dead.map((use) => use.name))];
    const checked = new Set(used.map((use) => use.name)).size;

    // A snapshot older than the theme's selectors (e.g. a mirror still on the previous hash format) reports
    // nearly everything as dead. That says nothing about the theme, so stop instead of listing false positives.
    if (checked >= 10 && deadNames.length / checked > STALE_RATIO) {
        const build = data.channel ? ` (${Object.entries(data.channel).map(([name, id]) => `${name} ${id}`).join(', ')})` : '';
        console.error(
            `${deadNames.length} of ${checked} classes are missing from the class list${build}: it is probably older than ` +
                `the theme's selectors. Try \`--canary\`, \`--refresh\`, or \`--source <url-or-path>\` with a current snapshot.`,
        );
        process.exitCode = 2;
        return;
    }
    const report = deadNames.map((name) => ({
        name,
        uses: dead.filter((use) => use.name === name).map(({ file, line, text }) => ({ file, line, text })),
        sameName: byName.get(readableName(name)) || [],
    }));

    if (flag('--json')) {
        console.log(JSON.stringify({ checked, dead: report }, null, 2));
    } else {
        console.log(`${checked} Discord classes checked, ${report.length} not found in the current client.`);
        for (const entry of report) {
            const count = entry.sameName.length;
            const hint = count === 0 ? 'no current class with this name'
                : count <= 3 ? `current classes with this name: ${entry.sameName.join(', ')}`
                    : `${count} current classes with this name (ambiguous)`;
            console.log(`\n${entry.name} — ${hint}`);
            for (const use of entry.uses) console.log(`  ${use.file}:${use.line}  ${use.text}`);
        }
    }
    process.exitCode = report.length ? 1 : 0;
}

main().catch((error) => {
    console.error(error.message);
    process.exitCode = 2;
});
