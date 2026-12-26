import { build } from 'esbuild';
import { copyFile } from 'node:fs/promises';

// ESM build for bundlers (Vite, webpack, etc.)
await build({
    entryPoints: ['src/languages/verse.js'],
    outfile: 'dist/verse.es.min.mjs',
    format: 'esm',
    bundle: true,
    minify: true,
});

// Keep the old URL for consumers linking directly to the ESM build.
await copyFile('dist/verse.es.min.mjs', 'dist/verse.es.min.js');

// IIFE build for browser <script> tags — auto-registers with global hljs
await build({
    entryPoints: ['src/languages/verse.js'],
    outfile: 'dist/verse.min.js',
    format: 'iife',
    globalName: 'hljsDefineVerse',
    bundle: true,
    minify: true,
    footer: {
        js: 'if(typeof hljs!=="undefined"){hljs.registerLanguage("verse",hljsDefineVerse);}'
    },
});

console.log('Built ESM and browser dist files');
