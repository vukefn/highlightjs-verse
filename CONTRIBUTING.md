# Contributing

Thanks for your interest in contributing to `highlightjs-verse`!

## Development Setup

```bash
git clone https://github.com/vukefn/highlightjs-verse.git
cd highlightjs-verse
npm install
```

## Scripts

| Command | Description |
|---|---|
| `npm test` | Run the test suite |
| `npm run build` | Build the dist files |

## Making Changes

1. Fork the repo and create a branch from `main`.
2. Edit the grammar in `src/languages/verse.js`.
3. Add the Verse code to a sample in `test/markup/verse/`, run `node scripts/update-markup.js`, and check the diff of its `.expect.txt` file. For a rule that a sample does not show well, such as an edge case, add a test in `test/verse.test.js`.
4. Run `npm test` to make sure all tests pass.
5. Run `npm run build` to regenerate the dist files.
6. Open a pull request.

## Grammar

The grammar is a [highlight.js language definition](https://highlightjs.readthedocs.io/en/latest/language-guide.html) based on Epic Games' TextMate grammar for Verse. Scope-to-color mappings are documented at the top of `src/languages/verse.js`.

### Sources

| Question | Source |
|---|---|
| Which words are released, and how are they used? | The [Book of Verse](https://github.com/verselang/book) (CC0) |
| Which words are reserved, and which specifiers exist? | The Verse compiler source, if you have access (`ReservedSymbols.inl` for the reserved words) |
| What ships now? | The `*.digest.verse` files of a current UEFN installation |
| Which shape and color does a token have? | `verse.json` and `verse-dark.tmTheme.json` in Epic's VS Code extension `epicgames.verse` |

Epic's TextMate grammar does not show new words, so do not use it to decide that the word lists are complete.

Do not copy any file of the compiler or of the Book's `Tests/` folder into this repo.

### Checking against the Book of Verse

```bash
git clone --depth 1 https://github.com/verselang/book ../book
node scripts/check-book.js ../book
```

The script lists words in the Book's code blocks that the grammar misses. If a word belongs to the language, add it to the grammar. If it is only a name from an example, or is correct as it is, add it to `EXCEPTIONS` in the script with the reason. A workflow also runs the script each month.

The script cannot see a new word that is not a specifier, such as a new block macro or built-in type. For those, compare the grammar's word lists with the reserved words and the digests.

## Theme

The colors in `styles/verse-dark.css` are based on Epic Games' official VS Code Verse extension. `styles/verse-dark-scoped.css` applies the same colors to `.language-verse` blocks only. If you add a token type, add its CSS rule to both files; `test/styles.test.js` checks that they agree.

## Releases

1. In a pull request, set the new version in `package.json` and `package-lock.json`, and move the `[Unreleased]` entries in `CHANGELOG.md` under it.
2. After the merge, create a GitHub Release with the tag `vX.Y.Z`, the same version as in `package.json`. GitHub Actions then publishes the package to npm.
