const { readExpected, renderSample, sampleNames } = require('../scripts/update-markup.js');

// The samples are code from the chapters of the Book of Verse (CC0 1.0):
// https://github.com/verselang/book
describe('markup', () => {
    test.each(sampleNames())('%s', (name) => {
        expect(renderSample(name)).toBe(readExpected(name));
    });
});
