const fs = require('fs');
const path = require('path');
const hljs = require('highlight.js/lib/core');
const verse = require('../src/languages/verse.js');

hljs.registerLanguage('verse', verse);

// Maps each selector of a theme file to its declarations.
function readTheme(file) {
    const css = fs.readFileSync(path.join(__dirname, '../styles', file), 'utf8')
        .replace(/\/\*[\s\S]*?\*\//g, '');
    const rules = {};
    for (const [, selectors, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
        for (const selector of selectors.split(',').map(s => s.trim())) {
            rules[selector] = rules[selector] || {};
            for (const [, name, value] of body.matchAll(/([\w-]+)\s*:\s*([^;]+);/g)) {
                rules[selector][name] = value.trim().toLowerCase();
            }
        }
    }
    return rules;
}

// Every scope the grammar can emit, from its rules and keyword buckets.
function grammarScopes() {
    const scopes = new Set();
    const seen = new Set();
    (function walk(mode) {
        if (!mode || typeof mode !== 'object' || seen.has(mode)) return;
        seen.add(mode);
        if (mode.scope) scopes.add(mode.scope);
        Object.keys(mode.keywords || {}).forEach(bucket => scopes.add(bucket));
        [...(mode.contains || []), ...(mode.variants || [])].forEach(walk);
    })(verse(hljs));
    return [...scopes];
}

// highlight.js renders `title.function` as class="hljs-title function_". The
// themes may style the full scope or only its first part.
function ruleFor(rules, prefix, scope) {
    const [first, ...rest] = scope.split('.');
    const base = `${prefix}.hljs-${first}`;
    return rules[base + rest.map(part => `.${part}_`).join('')] || rules[base];
}

function luminance(hex) {
    const [r, g, b] = hex.match(/[0-9a-f]{2}/g).map(pair => {
        const c = parseInt(pair, 16) / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
    const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (light + 0.05) / (dark + 0.05);
}

describe('themes', () => {
    const dark = readTheme('verse-dark.css');
    const scoped = readTheme('verse-dark-scoped.css');
    const base = scoped['.language-verse'];

    test('escapes render with the class that both themes style', () => {
        const html = hljs.highlight('"a\\n"', { language: 'verse' }).value;
        expect(html).toContain('<span class="hljs-char escape_">\\n</span>');
        expect(dark['.hljs-char.escape_'].color).toBe('#b89047');
        expect(scoped['.language-verse .hljs-char.escape_'].color).toBe('#b89047');
    });

    test('the scoped theme styles nothing outside .language-verse', () => {
        for (const selector of Object.keys(scoped)) {
            expect(selector).toMatch(/^(pre code|\.hljs)?\.language-verse( |$)/);
        }
    });

    test('the scoped theme clears the effects of the main theme', () => {
        expect(scoped['.language-verse [class^="hljs-"]']).toEqual({ background: 'none', opacity: '1' });
        expect(base.filter).toBe('none');
    });

    test('the scoped theme keeps its background and function names when the main theme loads last', () => {
        expect(scoped['.hljs.language-verse']).toEqual(base);
        expect(scoped['.language-verse .hljs-title.function_']).toEqual(scoped['.language-verse .hljs-title']);
    });

    test('the scoped theme also colors a code element inside a .language-verse wrapper', () => {
        expect(scoped['.language-verse .hljs']).toEqual(base);
    });

    test('the base text color is the same in both themes', () => {
        expect(base.color).toBe(dark['.hljs'].color);
    });

    test.each(grammarScopes())('%s has one readable color in both themes', scope => {
        const color = ruleFor(scoped, '.language-verse ', scope).color;
        expect(color).toBe(ruleFor(dark, '', scope).color);
        expect(contrast(color, base.background)).toBeGreaterThanOrEqual(4.5);
    });
});
