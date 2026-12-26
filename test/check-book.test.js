const { findGaps, grammarWords, verseBlocks } = require('../scripts/check-book.js');

describe('check-book', () => {
    test('reads the words of every list in the grammar', () => {
        const words = grammarWords();
        for (const word of ['return', 'if', 'int', 'true', 'using', 'transacts', 'closed', 'getter', 'and']) {
            expect(words).toContain(word);
        }
        for (const word of ['b', 'A', 'Za']) expect(words).not.toContain(word);
    });

    test('reads only the verse blocks, with the line each starts on', () => {
        const markdown = 'Text\n```verse\nX := 1\n```\n```bash\nls\n```\n\n    ```verse\n    Y := 2\n    ```\n';
        expect(verseBlocks(markdown)).toEqual([
            { code: 'X := 1\n', line: 3 },
            { code: '    Y := 2\n', line: 10 }
        ]);
    });

    test('finds a specifier that the grammar does not know', () => {
        expect(findGaps('# <new_word>\nF<new_word>():int = 1')).toEqual([
            { word: '<new_word>', renders: 'plain text', row: 1 }
        ]);
        expect(findGaps('var X<new_word(GetX)>:int = 1')).toEqual([
            { word: '<new_word>', renders: 'a function name', row: 0 }
        ]);
    });

    test('finds a word of the lists that renders without its scope', () => {
        expect(findGaps('set closed = Door')).toEqual([{ word: 'closed', renders: 'plain text', row: 0 }]);
        expect(findGaps('"{getter(X)}"')).toEqual([{ word: 'getter', renders: 'a function name', row: 0 }]);
    });

    test('finds nothing in code that the grammar knows', () => {
        expect(findGaps('F<public>(X:int)<transacts>:string = "a & <b> {if (X > 1) then 1 else 2}"')).toEqual([]);
    });
});
