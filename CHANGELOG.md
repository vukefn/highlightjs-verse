# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/), and this project adheres to [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [1.4.1] - 2026-12-27

### Changed

- The `highlight.js` peer dependency range is now `^11.0.0` instead of `>=11.0.0`, so a future major version is not accepted before it is tested. All released highlight.js 11 versions still work. ([#42])

### Fixed

- A character literal with an emoji, such as `'😀'`, is highlighted as a string. ([#41])
- The name in a declaration with an option type, such as `var Found:?game_item`, is highlighted like the name in any other declaration. ([#41])

## [1.4.0] - 2026-12-26

### Added

- `styles/verse-dark-scoped.css`, a theme that styles only `.language-verse` blocks and has its own dark background. ([#27])
- `profile`, `await`, `upon` and `external` are highlighted as block keywords. `await` and `upon` are not released yet; the Book of Verse documents them. ([#25])
- Built-in type words `type subtype castable_subtype concrete_subtype castable_concrete_subtype weak_map generator char32` are highlighted as types, also before a parenthesis. ([#25])
- The specifier `closed`, only as `<closed>`. ([#25])
- The field accessors `getter`, `setter` and `remover`, only as `<getter(...)>`. ([#33])

### Changed

- The CommonJS types now describe what `require('highlightjs-verse')` returns: the language function itself. TypeScript code that reads `.default` from it no longer compiles; remove `.default`, which was always `undefined` at run time. A default import with `moduleResolution: node` now needs `esModuleInterop` or `allowSyntheticDefaultImports`. ([#28])

### Fixed

- Escape sequences such as `\n` get their gold color in `verse-dark.css`. ([#27])
- The CDN example in the README loads highlight.js from a working URL, uses a dark theme and starts the highlighting. ([#27])
- `and`, `or` and `not` before a parenthesis are operators, not function names. ([#25])
- A macro name before a colon at the end of a line is no longer a function name. ([#25])
- Code in a string interpolation is highlighted the same as code outside a string, and nested braces no longer end the interpolation early. ([#25])
- `<# ... #>` inside a string is a comment. ([#25])
- `X<10` is a comparison and not a function name, and `12.34f64` is one number. ([#25])
- `import` works on every supported Node version, and the README example compiles with `moduleResolution: nodenext`. The existing files in `dist/` keep their names. ([#28])
- Auto-detection no longer picks Verse for code in other languages, such as Java, C#, Go or shell. It now counts only what is typical of Verse: a specifier in angle brackets, `using` with a path, Verse-style definitions and `<#>` comments. ([#26])

## [1.3.1] - 2026-12-14

### Changed

- The repository moved to [vukefn/highlightjs-verse](https://github.com/vukefn/highlightjs-verse). The package name and its contents are the same; the old address redirects.
- The `dist/` files are built with esbuild 0.28. The grammar and the highlighted output do not change.

## [1.3.0] - 2026-09-20

### Added

- Block macros `if for loop block case defer spawn race sync rush branch let batch first assert` are highlighted as block keywords (slate blue, with `then`, `else` and `do`). `if (X > 1):` and `for (Y := 0..3):` no longer render `if` and `for` as function names. ([#11])
- Built-in types `int float string void char logic any comparable tuple rational array map option` are highlighted as types. ([#11])
- Seven specifiers from Epic's shipped digests: `constructor`, `predicts`, `open`, `final_super_base`, `persistent`, `module_scoped_var_weak_map_key`, `uht_comparable`. ([#11])

## [1.2.1] - 2026-09-20

### Fixed

- `<#>` no longer opens a block comment that runs to the end of the file. It is Verse's indented comment marker: the rest of its line and every line indented past it are comment, and the first dedented line is code again. A `<#>` written inside a `<# ... #>` block no longer ends that block either. ([#10])

## [1.2.0] - 2026-04-11

### Added

- TypeScript type definitions shipped with the package. Consumers no longer need a local ambient module declaration.

## [1.1.0] - 2026-04-11

### Added

- Nine additional Verse specifiers recognized as keywords, closing drift against the Verse language reference:
  - Memory effects: `reads`, `writes`, `allocates` (note: `<allocates>` is required on `<unique>` classes as of UEFN 31.00)
  - Class modifiers: `castable`, `final_super`, `persistable`
  - Access: `scoped`
  - Function attributes: `localizes`
  - Interop: `native_callable`
- Regression tests ensuring `final_super` and `native_callable` do not collide with their shorter prefixes (`final`, `native`).

## [1.0.0] - 2026-04-07

### Added

- Verse language grammar for highlight.js with 13 token rules
- `verse-dark` theme with colors from Epic Games' official VS Code Verse extension
- CJS, ESM, and IIFE (browser) builds
- 33 tests covering all token types
- GitHub Actions CI (Node 18/20/22) and automated npm release workflow

[Unreleased]: https://github.com/vukefn/highlightjs-verse/compare/v1.4.1...HEAD
[1.4.1]: https://github.com/vukefn/highlightjs-verse/compare/v1.4.0...v1.4.1
[1.4.0]: https://github.com/vukefn/highlightjs-verse/compare/v1.3.1...v1.4.0
[1.3.1]: https://github.com/vukefn/highlightjs-verse/compare/v1.3.0...v1.3.1
[1.3.0]: https://github.com/vukefn/highlightjs-verse/compare/v1.2.1...v1.3.0
[1.2.1]: https://github.com/vukefn/highlightjs-verse/compare/v1.2.0...v1.2.1

[#10]: https://github.com/vukefn/highlightjs-verse/issues/10
[#11]: https://github.com/vukefn/highlightjs-verse/issues/11
[#25]: https://github.com/vukefn/highlightjs-verse/issues/25
[#26]: https://github.com/vukefn/highlightjs-verse/issues/26
[#27]: https://github.com/vukefn/highlightjs-verse/issues/27
[#28]: https://github.com/vukefn/highlightjs-verse/issues/28
[#33]: https://github.com/vukefn/highlightjs-verse/issues/33
[#41]: https://github.com/vukefn/highlightjs-verse/issues/41
[#42]: https://github.com/vukefn/highlightjs-verse/issues/42
