import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const dir = mkdtempSync(join(tmpdir(), 'verse-package-'));
const run = (command, args, options) => execFileSync(command, args, { cwd: dir, stdio: 'inherit', ...options });
// npm is a .cmd file on Windows, which only a shell can start.
const shell = process.platform === 'win32';
try {
    run('npm', ['pack', '--pack-destination', dir], { cwd: process.cwd(), shell });
    const archive = join(dir, `highlightjs-verse-${JSON.parse(execFileSync('npm', ['pkg', 'get', 'version'], { encoding: 'utf8', shell }))}.tgz`);
    writeFileSync(join(dir, 'package.json'), '{"private":true}');
    run('npm', ['install', '--ignore-scripts', '--no-audit', '--no-fund', archive, 'highlight.js@11', 'typescript@5'], { shell });
    run('node', ['-e', "if (typeof require('highlightjs-verse') !== 'function') process.exit(1)"]);
    run('node', ['--input-type=module', '-e', "import verse from 'highlightjs-verse'; if (typeof verse !== 'function') process.exit(1)"]);
    writeFileSync(join(dir, 'esm.mts'), "import verse from 'highlightjs-verse'; import type { LanguageFn } from 'highlight.js'; const language: LanguageFn = verse; void language;\n");
    writeFileSync(join(dir, 'cjs.cts'), "import verse = require('highlightjs-verse'); import type { LanguageFn } from 'highlight.js'; const language: LanguageFn = verse; void language;\n");
    writeFileSync(join(dir, 'bundler.ts'), "import verse from 'highlightjs-verse'; import type { LanguageFn } from 'highlight.js'; const language: LanguageFn = verse; void language;\n");
    const tsc = resolve(dir, 'node_modules/typescript/bin/tsc');
    run('node', [tsc, '--noEmit', '--skipLibCheck', '--module', 'NodeNext', '--moduleResolution', 'NodeNext', 'esm.mts', 'cjs.cts']);
    run('node', [tsc, '--noEmit', '--skipLibCheck', '--module', 'ESNext', '--moduleResolution', 'Bundler', 'bundler.ts']);
} finally {
    rmSync(dir, { recursive: true, force: true });
}
