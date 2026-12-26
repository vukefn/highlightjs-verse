/**
 * Checks the grammar against the code blocks of the Book of Verse, which
 * documents the released language: https://github.com/verselang/book
 *
 *   git clone --depth 1 https://github.com/verselang/book ../book
 *   node scripts/check-book.js ../book
 *
 * It finds two kinds of gap: a <word> without a scope, which is a specifier
 * that the grammar does not know, and a word of the grammar's own lists that
 * renders as plain text or as a function name.
 */
const fs = require('fs');
const path = require('path');
const hljs = require('highlight.js/lib/core');
const verse = require('../src/languages/verse.js');

hljs.registerLanguage('verse', verse);

// Gaps that are correct, each with its reason.
const OWN_SCOPE = 'a name that the example gives to its own access scope';
const MARKUP = 'a markup tag, not a specifier';
const EXCEPTIONS = {
    '<my_internal>': OWN_SCOPE,
    '<Shared>': OWN_SCOPE,
    '<Builders>': OWN_SCOPE,
    '<SharedGameplayScope>': OWN_SCOPE,
    '<b>': MARKUP,
    '<i>': MARKUP
};

const ENTITIES = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#x27;': "'" };

/** The words in the grammar's keyword buckets and in its keyword and operator rules. */
function grammarWords() {
    const { keywords, contains } = verse(hljs);
    const buckets = Object.values(keywords).join(' ').split(' ').map(word => word.split('|')[0]);
    const rules = contains
        .filter(rule => ['keyword', 'operator'].includes(rule.scope))
        .flatMap(rule => rule.variants || rule)
        .map(rule => (rule.match.source || rule.match).replace(/\\.|\[[^\]]*\]/g, ' ').match(/[A-Za-z_]\w*/g) || []);
    return new Set(buckets.concat(...rules));
}

/** The code blocks marked `verse` in a Markdown text, with the line each starts on. */
function verseBlocks(markdown) {
    return [...markdown.matchAll(/^([ \t]*)```verse[ \t]*\r?\n([\s\S]*?)^\1```/gm)].map(match => ({
        code: match[2],
        line: markdown.slice(0, match.index).split('\n').length + 1
    }));
}

/** The class of the innermost span at each character of the code, or ''. */
function scopesOf(code) {
    const open = [''];
    const scopes = [];
    const html = hljs.highlight(code, { language: 'verse' }).value;
    for (const [token, className] of html.matchAll(/<span class="([^"]*)">|<\/span>|&[^;]+;|[\s\S]/g)) {
        if (className !== undefined) open.push(className);
        else if (token === '</span>') open.pop();
        else scopes.push(...(ENTITIES[token] || token).split('').map(() => open[open.length - 1]));
    }
    return scopes;
}

/** The gaps in one code block, each with its row in the block. */
function findGaps(code) {
    const words = grammarWords();
    const scopes = scopesOf(code);
    const gaps = [];
    for (const { 0: word, index } of code.matchAll(/(?<![\w'])[A-Za-z_]\w*/g)) {
        const isSpecifier = code[index - 1] === '<' && /[>({]/.test(code[index + word.length]);
        if (!isSpecifier && !words.has(word)) continue;
        const isPlain = ['', 'hljs-subst'].includes(scopes[index]);
        if (!isPlain && !scopes[index].startsWith('hljs-title')) continue;
        gaps.push({
            word: isSpecifier ? `<${word}>` : word,
            renders: isPlain ? 'plain text' : 'a function name',
            row: code.slice(0, index).split('\n').length - 1
        });
    }
    return gaps;
}

function main(folder) {
    if (!folder) throw new Error('Usage: node scripts/check-book.js <folder of the Book of Verse>');
    const docs = path.join(folder, 'docs');
    const files = fs.readdirSync(docs).filter(name => name.endsWith('.md'));
    const unused = new Set(Object.keys(EXCEPTIONS));
    let blocks = 0;
    let gaps = 0;
    for (const file of files) {
        for (const { code, line } of verseBlocks(fs.readFileSync(path.join(docs, file), 'utf8'))) {
            blocks++;
            for (const { word, renders, row } of findGaps(code)) {
                unused.delete(word);
                if (Object.hasOwn(EXCEPTIONS, word)) continue;
                gaps++;
                console.log(`docs/${file}:${line + row}: ${word} renders as ${renders}: ${code.split('\n')[row].trim()}`);
            }
        }
    }
    if (blocks === 0) throw new Error(`No verse code blocks in ${docs}`);
    for (const word of unused) console.log(`The exception ${word} is not needed any more.`);
    console.log(`${gaps} gaps in ${blocks} code blocks.`);
    if (gaps > 0) process.exitCode = 1;
}

if (require.main === module) main(process.argv[2]);

module.exports = { findGaps, grammarWords, verseBlocks };
