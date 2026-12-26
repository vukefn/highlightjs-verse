# highlightjs-verse

[![npm version](https://img.shields.io/npm/v/highlightjs-verse.svg)](https://www.npmjs.com/package/highlightjs-verse)
[![CI](https://github.com/vukefn/highlightjs-verse/actions/workflows/ci.yml/badge.svg)](https://github.com/vukefn/highlightjs-verse/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

[Verse](https://dev.epicgames.com/documentation/en-us/uefn/verse-language-reference) language grammar and theme for [highlight.js](https://highlightjs.org/).

Verse is the programming language for [Unreal Editor for Fortnite (UEFN)](https://dev.epicgames.com/documentation/en-us/uefn/unreal-editor-for-fortnite-documentation) by Epic Games. This package adds Verse syntax highlighting to highlight.js, with colors based on the theme of Epic's official VS Code extension.

## Install

```bash
npm install highlightjs-verse highlight.js
```

TypeScript type definitions ship with the package as of 1.2.0 (no `@types/highlightjs-verse` or local shim needed).

## Usage

### ES Modules (React, Vue, Vite, webpack)

```js
import hljs from 'highlight.js/lib/core';
import verse from 'highlightjs-verse';
import 'highlight.js/styles/github-dark.css';
import 'highlightjs-verse/styles/verse-dark-scoped.css';

hljs.registerLanguage('verse', verse);

// Highlight a code string
const result = hljs.highlight(code, { language: 'verse' });

// The Verse theme needs the language-verse class around the result
const html = `<pre><code class="hljs language-verse">${result.value}</code></pre>`;

// Or highlight a DOM element
hljs.highlightElement(document.querySelector('code'));
```

### CommonJS (Node.js, SSR)

```js
const hljs = require('highlight.js/lib/core');
const verse = require('highlightjs-verse');

hljs.registerLanguage('verse', verse);

// Server-side render highlighted HTML
const html = hljs.highlight(verseCode, { language: 'verse' }).value;
```

### Browser / CDN

```html
<!-- highlight.js core and a dark theme -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@highlightjs/cdn-assets@11/styles/github-dark.min.css">
<script src="https://cdn.jsdelivr.net/npm/@highlightjs/cdn-assets@11/highlight.min.js"></script>

<!-- Verse grammar and theme -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/highlightjs-verse@1/styles/verse-dark-scoped.css">
<script src="https://cdn.jsdelivr.net/npm/highlightjs-verse@1/dist/verse.min.js"></script>

<script>hljs.highlightAll();</script>
```

The browser build registers the language itself. Mark your code blocks with `language-verse`:

```html
<pre><code class="language-verse">
MyDevice := class(creative_device):
    @editable
    Greeting : string = "Hello, Verse!"

    OnBegin<override>()<suspends> : void =
        Print(Greeting)
</code></pre>
```

### Markdown renderers

Works with any markdown renderer that supports highlight.js (markdown-it, marked, rehype, etc.):

```js
import markdownit from 'markdown-it';
import hljs from 'highlight.js/lib/core';
import verse from 'highlightjs-verse';

hljs.registerLanguage('verse', verse);

const md = markdownit({
    highlight: (str, lang) => {
        if (lang === 'verse') {
            return hljs.highlight(str, { language: 'verse' }).value;
        }
        return '';
    }
});
```

Now ` ```verse ` code fences in markdown are syntax highlighted.

## What Gets Highlighted

| Token | Examples | Color |
|---|---|---|
| Block comments | `<# nested #>` | Green `#77B06B` |
| Indented comments | `<#> marker` plus the indented lines below it | Green `#77B06B` |
| Line comments | `# comment` | Green `#77B06B` |
| Strings | `"Hello {Name}"` | Tan `#C09077` |
| String interpolation | `{expr}` inside strings | Gold `#B89047` |
| Escape sequences | `\n`, `\t`, `\"` | Gold `#B89047` |
| Numbers | `42`, `0xFF`, `3.14e2` | Light green `#c2ddb4` |
| Control keywords | `return`, `yield`, `break` | Blue `#569cd6` |
| Block keywords | `if`, `for`, `then`, `else`, `race`, `spawn` | Slate blue `#8499b7` |
| Declaration keywords | `var`, `set`, `ref`, `in` | Slate blue `#8499b7` |
| Built-in types | `int`, `float`, `string`, `logic`, `option` | Slate blue `#8499b7` |
| Type specifiers | `class`, `struct`, `interface` | Blue `#569cd6` |
| Operators | `+`, `->`, `=>` | Teal `#77AFAF` |
| Logical operators | `and`, `or`, `not` | Teal `#77AFAF` |
| Functions/definitions | `MyFunc(...)`, `Name : type` | Purple `#e5c2ff` |
| Paths | `/Fortnite.com/Devices` | Blue `#569cd6` |
| Literals | `true`, `false` | Blue `#569cd6` |
| Punctuation | `:=`, `:`, `;`, `,`, `@` | Slate blue `#8499b7` |

## Themes

| File | Applies to | Background |
|---|---|---|
| `styles/verse-dark-scoped.css` | `.language-verse` blocks only | Black |
| `styles/verse-dark.css` | Every language on the page | Transparent |

**`verse-dark-scoped.css`**: load it after your main highlight.js theme, light or dark. It needs the `language-verse` class on the code block, which `hljs.highlightElement()` and most Markdown renderers add for you.

**`verse-dark.css`**: its text is light, so use it only where your code blocks already have a dark background. If you load it after another highlight.js theme, it changes the colors of all languages and removes that theme's background.

The colors are based on `verse-dark.tmTheme.json` from Epic Games' [VS Code Verse extension](https://marketplace.visualstudio.com/items?itemName=epicgames.verse). This package also highlights tokens that the extension leaves plain, such as function calls and built-in types.

## Requirements

- highlight.js >= 11.0.0 (peer dependency)

## License

[MIT](LICENSE)
