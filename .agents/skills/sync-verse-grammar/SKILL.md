---
name: sync-verse-grammar
description: Use when the user wants to update, sync, or refresh the highlightjs-verse package to match the current Verse language, mentions that Verse keywords/operators/specifiers/colors have drifted, asks how to add a newly shipped Verse language feature to the highlighter, asks about a failed "Check the Book of Verse" run, or asks to cut a new release of highlightjs-verse to npm.
---

# Sync Verse Grammar

Bring the `highlightjs-verse` grammar and theme up to date with the Verse language, rebuild, and release.

**Do NOT use** for generic highlight.js grammar questions unrelated to Verse.

## Sources

Each question has one source. Do not answer it from another one.

| Question | Source |
| --- | --- |
| Which words are released, and how are they used? | The [Book of Verse](https://github.com/verselang/book), public and CC0 |
| Which words are reserved, and which specifiers exist? | The Verse compiler source (`ReservedSymbols.inl` for the reserved words), for a maintainer who has access. It is licensed: take the words, never the text. |
| What ships now? | The `*.digest.verse` files of a current UEFN installation |
| Which shape does a token have, and which color? | `verse.json` and `verse-dark.tmTheme.json` in Epic's VS Code extension `epicgames.verse`. The Book has a copy of the grammar in `docs/Assets/Verse.json`. |

The TextMate grammar does not show new words: the language gets words while the rules of that grammar stay the same. Never use it to decide that the word lists are complete.

Copy no file of the compiler or of the Book's `Tests/` folder into this repo.

## Workflow

### 1. Find the gaps

```bash
git clone --depth 1 https://github.com/verselang/book ../book
node scripts/check-book.js ../book
```

The script runs the grammar on the `verse` code blocks of the Book. It lists each `<word>` without a scope, and each word of the grammar's own lists that renders as plain text or as a function name. The workflow `check-book.yml` runs it each month and by hand.

For each line of its output:

- The word belongs to the language: add it to the grammar (step 2).
- The word is a name from the example, or is correct as it is: add it to `EXCEPTIONS` in the script with the reason.

The script cannot see a new word that is not a specifier, such as a new block macro or a new built-in type. Compare the reserved words and the digests with the word lists for those.

### 2. Update the grammar

Edit [verse.js](../../../src/languages/verse.js). Its header comment maps each TextMate scope to a highlight.js class. Keep that table correct.

- `BLOCK_MACROS`, `BUILTIN_TYPES` and `KEYWORDS`: the word lists. The comment above them says which words belong there, and when a word needs `|0`.
- `TYPE_SPECIFIER`: declaration kinds, specifiers and effects. Epic's grammar treats them as plain identifiers, so they are added by hand. A word that is not reserved must count only in its specifier form, as `closed` does.
- `OPERATOR`, `ESCAPE`, `NUMBER`, `PATH`, `CHAR_LITERAL`: change these only when the shape of the token changed.

The `.hljs-*` class names are public API. Do not rename or remove one without a major version.

### 3. Update the theme

Edit [verse-dark.css](../../../styles/verse-dark.css) only when a color changed upstream or step 2 added a class.

- Selectors such as `.hljs-char\.escape` and `.hljs-title\.function` have escaped dots on purpose.
- Keep `.hljs { background: transparent; }`: sites set their own background.

### 4. Test and build

Add code with each new word or token to a sample in [test/markup/verse/](../../../test/markup/verse/). Use code from the Book of Verse, but not from its `Tests/` folder or an Epic digest. When there is none, add a case to [verse.test.js](../../../test/verse.test.js). Then run the commands below, and check the diff of the `.expect.txt` files: the script records a wrong scope too.

```bash
node scripts/update-markup.js
npm test
npm run build
```

Commit the changed `dist/` files with the change. CI fails when they are out of date.

### 5. Update the changelog

Add an entry under `[Unreleased]` in [CHANGELOG.md](../../../CHANGELOG.md), in the format of the entries there.

## Release

Release only when the user asks for it.

1. Set `version` in `package.json` and `package-lock.json`, and move the `[Unreleased]` entries under it:
    - **patch**: bug fix or color change, no new scopes
    - **minor**: new words or tokens, CSS additions
    - **major**: renamed scope, removed CSS class, or a higher peer dependency
2. Merge that change to `main` through a pull request.
3. Create a GitHub Release with the tag `vX.Y.Z`, the same version as `package.json`. The release workflow then publishes to npm.

Publishing uses npm trusted publishing (OIDC), so there is no npm token. When it fails with an authentication error, first check that the trusted publisher on npmjs.com names the current repository.

## Gotchas

- **Peer dependency `highlight.js >=11.0.0`.** Scope names follow the v11 conventions. If a later major version renames them, the grammar and the CSS selectors must change together.
- **`case_insensitive: false`.** Verse is case-sensitive. When a word does not match, a word is missing; do not change this setting.
- **Comments.** `<#`, `#>`, `<#>` and `#` share characters, and block comments nest. After a change to one of these rules, run the comment tests first.
