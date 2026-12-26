/**
 * Writes the expected markup of each sample in test/markup/verse/, from the
 * grammar as it is now:
 *
 *   node scripts/update-markup.js
 *
 * Read the diff of the .expect.txt files before you commit it: the script
 * records a wrong scope as readily as a correct one.
 */
const fs = require('fs');
const path = require('path');
const hljs = require('highlight.js/lib/core');
const verse = require('../src/languages/verse.js');

hljs.registerLanguage('verse', verse);

const DIR = path.join(__dirname, '..', 'test', 'markup', 'verse');
const EXPECT = '.expect.txt';

/** The names of the samples, without an extension. */
function sampleNames() {
    return fs.readdirSync(DIR)
        .filter(file => file.endsWith('.txt') && !file.endsWith(EXPECT))
        .map(file => path.basename(file, '.txt'));
}

// A checkout on Windows can have CRLF line endings.
function read(file) {
    return fs.readFileSync(path.join(DIR, file), 'utf8').replace(/\r\n/g, '\n');
}

/** The markup that the grammar gives for a sample. */
function renderSample(name) {
    return hljs.highlight(read(`${name}.txt`), { language: 'verse' }).value;
}

/** The markup recorded for a sample. Throws when there is none. */
function readExpected(name) {
    return read(name + EXPECT);
}

if (require.main === module) {
    for (const name of sampleNames()) fs.writeFileSync(path.join(DIR, name + EXPECT), renderSample(name));
}

module.exports = { readExpected, renderSample, sampleNames };
