# remark-flexible-toc

**A robust Next.js newsletter `Next.js Weekly` is sponsoring me** 💖
[![NextjsWeekly banner](./assets/next-js-weekly.png)](https://nextjsweekly.com/)

A warm thanks 🙌 to [@ErfanEbrahimnia](https://github.com/ErfanEbrahimnia), [@avitorio](https://github.com/avitorio), [@recepkyk](https://github.com/recepkyk), and [@LSeaburg](https://github.com/LSeaburg) for the [support](https://github.com/sponsors/ipikuka) 💖

---

[![npm version][badge-npm-version]][url-npm-package]
[![npm downloads][badge-npm-download]][url-npm-package]
[![publish to npm][badge-publish-to-npm]][url-publish-github-actions]
[![code-coverage][badge-codecov]][url-codecov]
[![type-coverage][badge-type-coverage]][url-github-package]
[![typescript][badge-typescript]][url-typescript]
[![license][badge-license]][url-license]

This package is a [**unified**][unified] ([**remark**][remark]) plugin **to expose the table of contents via `Vfile.data` or via an option reference in markdown.**

**`remark-flexible-toc`** also exports `generateTocItemsFromMdast` to generate the table of contents items directly from an MDAST tree without requiring a unified processor or a VFile.

[**unified**][unified] is a project that transforms content with abstract syntax trees (ASTs) using the new parser [**micromark**][micromark]. [**remark**][remark] adds support for markdown to unified. [**mdast**][mdast] is the Markdown Abstract Syntax Tree (AST) which is a specification for representing markdown in a syntax tree.

**This plugin is a remark plugin that doesn't transform the MDAST but gets info from the MDAST.**

## When should I use this?

**`remark-flexible-toc`** is useful if you want to get the table of contents (TOC) from the markdown/MDX document. It provides the table of contents (TOC) in the following ways:

- by adding a `toc` array into `vfile.data`
- by mutating a reference array if provided in the options
- by generating `TocItem[]` directly from an MDAST tree with `generateTocItemsFromMdast`

When you use the generated TOC items to display a table of contents on your page, the `href` of each TOC item should match the `id` of its corresponding heading in the resulting HTML. For example, a link with `href="#introduction"` needs a heading with `id="introduction"` as its target. Otherwise, clicking a TOC link may not take the reader to the intended heading.

**`remark-flexible-toc`** generates the TOC items and their `href`s, but it does not add IDs to headings. Therefore, unless the headings already have matching IDs, you need to use a compatible heading ID generation mechanism on the rehype side.

It is the MDAST-based sibling of [`rehype-flexible-toc`][rehype-flexible-toc]. Both plugins expose TOC items instead of inserting a TOC element into the document. See [Differences from rehype-flexible-toc](#differences-from-rehype-flexible-toc) to choose the stage that suits your application.

## Installation

This package is suitable for ESM only. In Node.js, install with npm:

```bash
npm install remark-flexible-toc
```

or

```bash
yarn add remark-flexible-toc
```

## Usage

Say we have the following file, `example.md`, which consists some headings.

```markdown
# The Main Heading

## Section

### Subheading 1

### Subheading 2
```

Say `example.js` looks as followings _(two ways):_

### The first way of getting TOC via file.data

```javascript
import { read } from "to-vfile";
import { remark } from "remark";
import gfm from "remark-gfm";
import remarkRehype from "remark-rehype";
import rehypeStringify from "rehype-stringify";
import remarkFlexibleToc from "remark-flexible-toc";

main();

async function main() {
  const file = await remark()
    .use(gfm)
    .use(remarkFlexibleToc)
    .use(remarkRehype)
    .use(rehypeStringify)
    .process(await read("example.md"));

  console.log(file.data.toc);
}
```

### The second way of getting TOC via a reference array in the options

```javascript
import { read } from "to-vfile";
import { remark } from "remark";
import gfm from "remark-gfm";
import remarkRehype from "remark-rehype";
import rehypeStringify from "rehype-stringify";
import remarkFlexibleToc from "remark-flexible-toc";

main();

async function main() {
  const toc = [];

  await remark()
    .use(gfm)
    .use(remarkFlexibleToc, { tocRef: toc })
    .use(remarkRehype)
    .use(rehypeStringify)
    .process(await read("example.md"));

  console.log(toc);
}
```

Now, running both `node example.js` you will see that the same table of contents (TOC) is logged in the console:

```javascript
[
  {
    content: [{ type: "text", value: "Section" }],
    depth: 2,
    href: "#section",
    numbering: [1, 1],
    parent: "root",
    parentPath: [],
    value: "Section",
  },
  {
    content: [{ type: "text", value: "Subheading 1" }],
    depth: 3,
    href: "#subheading-1",
    numbering: [1, 1, 1],
    parent: "root",
    parentPath: [],
    value: "Subheading 1",
  },
  {
    content: [{ type: "text", value: "Subheading 2" }],
    depth: 3,
    href: "#subheading-2",
    numbering: [1, 1, 2],
    parent: "root",
    parentPath: [],
    value: "Subheading 2",
  },
];
```

Without **`remark-flexible-toc`**, no TOC is added to `file.data` by this pipeline.

### Generating TOC items directly from MDAST

If you already have an MDAST tree, you can generate the table of contents items directly without using the remark plugin, a unified processor, or a VFile.

```js
import { generateTocItemsFromMdast } from "remark-flexible-toc";

const tocItems = generateTocItemsFromMdast(tree, {
  maxDepth: 4,
});

console.log(tocItems);
```

The function returns `TocItem[]` and does not modify the MDAST tree.

The available options are `maxDepth`, `skipLevels`, `includeParents`, `skipParents`, `exclude`, `prefix`, and `after`.

### Executing the transformer directly

The plugin does not require processor context. The initialized transformer can be executed directly on an MDAST root and an existing [`VFile`][vfile], without a parser or a compiler.

```js
import { VFile } from "vfile";
import remarkFlexibleToc from "remark-flexible-toc";

const file = new VFile();
const transformer = remarkFlexibleToc({ maxDepth: 4 });

transformer(tree, file);

console.log(file.data.toc);
```

In TypeScript, the default export is declared as a Unified `Plugin`, which includes a processor `this` parameter and a more general return type. If you only need TOC items, use `generateTocItemsFromMdast` for direct, type-safe access. The example above shows runtime usage in JavaScript.

The initialized transformer can also be used with [`unified-ast-transform`](https://www.npmjs.com/package/unified-ast-transform), which accepts initialized transformers rather than plugins.

## Heading ID compatibility

### Compatible heading ID plugins

There are several remark and rehype plugins that automatically add IDs to headings. You can use them together with **`remark-flexible-toc`**, provided that the generated heading IDs match the TOC hrefs.

| Plugin                                           | Compatibility with `remark-flexible-toc`                                                                                                                                                                                      |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [**rehype-flexible-slug**][rehype-flexible-slug] | **Recommended.** Designed to work with `remark-flexible-toc`, including string and function prefixes, duplicate headings, custom heading IDs and headings with footnote references.                                           |
| [rehype-slug][rehype-slug]                       | Compatible with common markdown headings and string prefixes. It does not support function prefixes and may generate different IDs for headings with footnote references.                                                     |
| [rehype-slug-custom-id][rehype-slug-custom-id]   | Supports automatic heading IDs and custom ID syntax. It does not support prefixes or exclude generated footnote reference text from slugs. Custom IDs processed on the rehype side may not match the TOC hrefs.               |
| [remark-heading-id][remark-heading-id]           | Compatible when used before `remark-flexible-toc` with the `defaults: true` and `uniqueDefaults: true` options. The generated IDs are reused by `remark-flexible-toc`, bypassing its own prefix handling and slug generation. |

Among these plugins, **`rehype-flexible-slug` is recommended for the best compatibility with `remark-flexible-toc`**, especially when using function prefixes or headings with footnote references.

Both **`rehype-flexible-slug`** and **`rehype-slug`** use `github-slugger` to generate heading IDs, but using the same slugger alone is not enough to guarantee matching TOC hrefs and heading IDs. The heading text, prefix handling, existing IDs and the order in which slugs are generated also need to be compatible.

Unlike `rehype-slug`, **`rehype-flexible-slug`** supports function prefixes, allowing different prefixes to be generated based on individual heading nodes. It also excludes the generated footnote reference text from slug generation to match the behavior of `remark-flexible-toc` on the remark side. These two features make `rehype-flexible-slug` a more suitable companion plugin for `remark-flexible-toc`.

Here is a comparison of the features relevant to **`remark-flexible-toc`**:

| Feature                                                | [**rehype-flexible-slug**][rehype-flexible-slug] | [rehype-slug][rehype-slug] | [rehype-slug-custom-id][rehype-slug-custom-id] | [remark-heading-id][remark-heading-id] |
| ------------------------------------------------------ | :----------------------------------------------: | :------------------------: | :--------------------------------------------: | :------------------------------------: |
| Processing stage                                       |                      Rehype                      |           Rehype           |                     Rehype                     |                 Remark                 |
| Automatic heading ID generation                        |                        ✓                         |             ✓              |                       ✓                        |                Optional                |
| Heading ID generation using `github-slugger`           |                        ✓                         |             ✓              |                       ✓                        |                   —                    |
| Duplicate heading text handling                        |                        ✓                         |             ✓              |                       ✓                        |                Optional                |
| Preservation of existing heading IDs                   |                        ✓                         |             ✓              |                       ✓                        |             Not guaranteed             |
| Custom heading ID syntax                               |                        —                         |             —              |                       ✓                        |                   ✓                    |
| String prefixes                                        |                        ✓                         |             ✓              |                       —                        |                   —                    |
| Function prefixes                                      |                        ✓                         |             —              |                       —                        |                   —                    |
| Excluding generated footnote reference text from slugs |                        ✓                         |             —              |                       —                        |                  N/A                   |
| Works with `rehype-autolink-headings`                  |                        ✓                         |             ✓              |                       ✓                        |                   ✓                    |
| Designed for compatibility with `remark-flexible-toc`  |                        ✓                         |             —              |                       —                        |                   —                    |

Note that `remark-heading-id` works on the remark side, before footnote references are transformed into HTML elements containing generated numbers. Therefore, excluding the generated footnote reference text is not applicable to this plugin.

There are essentially two ways to keep the TOC hrefs and heading IDs compatible:

- By generating slugs independently on the remark and rehype sides using equivalent slug generation rules and prefix options, as with `remark-flexible-toc` and `rehype-flexible-slug`.
- By generating heading IDs before `remark-flexible-toc` runs on the remark side, as with `remark-heading-id`. In this case, `remark-flexible-toc` uses the existing heading IDs instead of generating its own slugs. Its `prefix` option is not applied to those IDs.

You can also use [**rehype-autolink-headings**][rehype-autolink-headings] to add self-referencing anchor links to headings so readers can link directly to a section of the page. This plugin uses the existing heading IDs and should be used after the heading ID generation plugin on the rehype side. It is optional for a working TOC and does not generate heading IDs itself.

See [Using with rehype-flexible-slug](#using-with-rehype-flexible-slug) for examples of how these plugins work together.

### Using with rehype-flexible-slug

[**rehype-flexible-slug**][rehype-flexible-slug] is a companion plugin for generating heading IDs on the rehype side that match the TOC hrefs generated by **`remark-flexible-toc`** on the remark side. The two plugins are standalone and neither requires the other as a dependency.

Say we want to generate both the TOC items and the corresponding heading IDs for the same `example.md` file above. We also want to add anchor links to the headings themselves with [**rehype-autolink-headings**][rehype-autolink-headings].

In addition to the packages used in the previous examples, install the following plugins:

```bash
npm install rehype-flexible-slug rehype-autolink-headings
```

#### Without a prefix

Say `example.js` looks as follows:

```javascript
import { read } from "to-vfile";
import { remark } from "remark";
import gfm from "remark-gfm";
import remarkFlexibleToc from "remark-flexible-toc";
import remarkRehype from "remark-rehype";
import rehypeFlexibleSlug from "rehype-flexible-slug";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypeStringify from "rehype-stringify";

main();

async function main() {
  const file = await remark()
    .use(gfm)
    .use(remarkFlexibleToc)
    .use(remarkRehype)
    .use(rehypeFlexibleSlug)
    .use(rehypeAutolinkHeadings, { behavior: "wrap" })
    .use(rehypeStringify)
    .process(await read("example.md"));

  console.log(file.data.toc);
  console.log(String(file));
}
```

The TOC items are the same as in the first example above, and the resulting HTML looks as follows:

```html
<h1 id="the-main-heading"><a href="#the-main-heading">The Main Heading</a></h1>
<h2 id="section"><a href="#section">Section</a></h2>
<h3 id="subheading-1"><a href="#subheading-1">Subheading 1</a></h3>
<h3 id="subheading-2"><a href="#subheading-2">Subheading 2</a></h3>
```

The `href`s in the TOC and the `id`s of the corresponding headings are compatible. Notice that the first level heading has an ID in the HTML even though it is not included in the TOC (the default `skipLevels` is `[1]`).

`rehype-autolink-headings` wraps the heading content in a link to the heading itself in this example. Without this plugin, the heading IDs are still generated by `rehype-flexible-slug`, and the TOC links still work. You can use the TOC items to render your own table of contents.

#### Using a string prefix

If you want to add a prefix to the TOC hrefs and the heading IDs, use the same string prefix in both plugins in the example above:

```javascript
.use(remarkFlexibleToc, { prefix: "article-" })
.use(remarkRehype)
.use(rehypeFlexibleSlug, { prefix: "article-" })
```

For example, the heading `## Section` gets the TOC href `#article-section` and the heading ID `article-section`. The heading autolink also uses `#article-section` as its href.

A string prefix is prepended to the generated slug without normalization. For common markdown headings, `rehype-slug` can also be used with the same string prefix.

#### Using a function prefix

Say we have the following markdown and want the prefix to depend on the heading level:

```markdown
## Introduction

### Introduction

## Introduction
```

Instead of the string prefix in the previous example, use a function prefix in both plugins:

```javascript
.use(remarkFlexibleToc, { prefix: (node) => `h${node.depth}-` })
.use(remarkRehype)
.use(rehypeFlexibleSlug, { prefix: (node) => `${node.tagName}-` })
```

The callback of `remark-flexible-toc` receives an MDAST `Heading` node with a `depth` property, whereas the callback of `rehype-flexible-slug` receives a HAST `Element` node with a `tagName` property. The callbacks do not have to be identical, but they should produce equivalent prefixes for the corresponding headings.

The TOC hrefs and the heading IDs are as follows:

| Heading            | TOC href             | Heading ID          |
| ------------------ | -------------------- | ------------------- |
| `## Introduction`  | `#h2-introduction`   | `h2-introduction`   |
| `### Introduction` | `#h3-introduction`   | `h3-introduction`   |
| `## Introduction`  | `#h2-introduction-1` | `h2-introduction-1` |

What if we used a string prefix instead of a function prefix? The TOC hrefs and heading IDs would still match if both plugins used the same string, but the prefix would be the same for all heading levels. Here are the heading IDs for the three cases (the TOC hrefs are the same values with a leading `#`):

| Heading            | Without a prefix | String prefix `"h2-"` | Function prefix based on heading level |
| ------------------ | ---------------- | --------------------- | -------------------------------------- |
| `## Introduction`  | `introduction`   | `h2-introduction`     | `h2-introduction`                      |
| `### Introduction` | `introduction-1` | `h2-introduction-1`   | `h3-introduction`                      |
| `## Introduction`  | `introduction-2` | `h2-introduction-2`   | `h2-introduction-1`                    |

When using a function prefix, its return value is concatenated with the heading text before slug generation. Therefore, `h3-introduction` does not consume a duplicate of `h2-introduction`, even though the headings have the same text. When using a string prefix, duplicate slug handling takes place before the prefix is added.

Unlike `rehype-flexible-slug`, `rehype-slug` supports only a string prefix and cannot provide this behavior through its prefix option alone.

### Using with rehype-slug

For ordinary Markdown headings and equivalent string prefixes, [`rehype-slug`][rehype-slug] can be used instead of `rehype-flexible-slug`:

```js
.use(remarkFlexibleToc, { prefix: "article-" })
.use(remarkRehype)
.use(rehypeSlug, { prefix: "article-" })
```

For function prefixes and headings with footnote references, prefer `rehype-flexible-slug`. If you need the TOC to reflect actual HTML IDs after rehype transformations, use [`rehype-flexible-toc`][rehype-flexible-toc].

### Plugin ordering

Run remark plugins that change the heading text, structure or custom IDs before `remark-flexible-toc`. After converting the MDAST to HAST, run the heading ID plugin before adding optional heading autolinks:

```js
processor
  // Other remark transformations that affect headings
  .use(remarkFlexibleToc)
  .use(remarkRehype)
  .use(rehypeFlexibleSlug)
  .use(rehypeAutolinkHeadings);
```

If later transformations change the heading text, order or IDs, the already generated TOC hrefs may no longer match the resulting HTML. The TOC describes the MDAST when the plugin runs, not the result of subsequent rehype transformations.

### Headings with footnote references

Another reason to use **`rehype-flexible-slug`** with **`remark-flexible-toc`** is the handling of footnote references in headings.

Say we have the following markdown (with `remark-gfm` enabled):

```markdown
## Introduction[^note]

## Introduction

[^note]: Additional information.
```

On the remark side, `remark-flexible-toc` does not include the footnote reference in the heading text used for slug generation. When markdown is transformed into HTML, the footnote reference becomes a link containing a generated number.

`rehype-slug` includes this number in the heading text used for slug generation, whereas `rehype-flexible-slug` excludes the generated footnote reference text, just as `remark-flexible-toc` excludes the footnote reference.

Without a prefix, the results for the two markdown headings are as follows:

| Heading                  | `remark-flexible-toc` href | `rehype-slug` ID | **`rehype-flexible-slug` ID** |
| ------------------------ | -------------------------- | ---------------- | ----------------------------- |
| `## Introduction[^note]` | `#introduction`            | `introduction1`  | `introduction`                |
| `## Introduction`        | `#introduction-1`          | `introduction`   | `introduction-1`              |

With `rehype-slug`, clicking the first TOC link would take the reader to the second heading, and the second TOC link would not have a matching heading ID. With `rehype-flexible-slug`, both TOC links point to the intended headings.

The footnote reference itself is not removed from the heading. Only its generated text is excluded from slug generation, so changing the footnote number alone does not change the generated heading ID.

**A note on compatibility:** The two plugins are designed to work together for ordinary markdown headings with equivalent prefix options. If other plugins change the heading text, order or IDs between TOC generation and HTML rendering, or if raw HTML or MDX content is represented differently in the two syntax trees, the results may differ. See [rehype-flexible-slug][rehype-flexible-slug] for more about its syntax tree and compatibility.

## Differences from rehype-flexible-toc

> **remark-flexible-toc may predict heading IDs. rehype-flexible-toc reads already assigned heading IDs.**

| Feature                        | `remark-flexible-toc`                       | [`rehype-flexible-toc`][rehype-flexible-toc] |
| ------------------------------ | ------------------------------------------- | -------------------------------------------- |
| AST                            | mdast                                       | hast                                         |
| Heading nodes                  | Markdown Heading nodes                      | HTML `h1`–`h6` elements                      |
| Heading IDs                    | Uses existing IDs or predicts generated IDs | Existing IDs only                            |
| Slug generation                | For TOC hrefs                               | Not performed                                |
| Prefix option                  | String or function                          | Not applicable                               |
| Headings without IDs           | Can receive generated TOC hrefs             | Excluded from the TOC                        |
| Heading content                | mdast phrasing content                      | hast element content                         |
| Heading metadata               | `node.data.hProperties`                     | `node.properties`                            |
| Parent identification          | mdast node type                             | HAST tagName or node type                    |
| Remark transformations         | Those preceding the plugin                  | Reflected in the input HAST                  |
| Rehype transformations         | Not visible                                 | Those preceding the plugin                   |
| HTML headings                  | Only mdast Heading nodes                    | Supported when represented as HAST elements  |
| Slug algorithm synchronization | May be necessary                            | Not necessary                                |

The packages are complementary, not competing alternatives. Use `remark-flexible-toc` when you need a TOC at the Markdown stage. Use `rehype-flexible-toc` when you need a TOC from the actual HTML syntax tree and its assigned heading IDs.

Both plugins can be used in the same pipeline when you need TOCs at both stages. Use different `tocName` values if you want to keep both results in the same VFile.

## Options

All options are **optional**.

```typescript
import type { Heading } from "mdast";
import type { Test } from "unist-util-is";

type HeadingParent =
  "root" | "blockquote" | "footnoteDefinition" | "listItem" | "container" | "mdxJsxFlowElement";

type HeadingDepth = 1 | 2 | 3 | 4 | 5 | 6;

type FlexibleTocOptions = {
  tocName?: string; // default: "toc"
  tocRef?: TocItem[];
  maxDepth?: HeadingDepth; // default: 6
  skipLevels?: HeadingDepth[]; // default: [1]
  includeParents?: Test;
  skipParents?: Test;
  exclude?: string | string[];
  prefix?: string | ((node: Heading) => string);
  after?: string;
  callback?: (toc: TocItem[]) => undefined;
};
```

`generateTocItemsFromMdast` accepts only the options related to generating the TOC items. The plugin-specific `tocName`, `tocRef`, and `callback` options are not applicable.

```ts
type GenerateTocItemsOptions = Pick<
  FlexibleTocOptions,
  "maxDepth" | "skipLevels" | "includeParents" | "skipParents" | "exclude" | "prefix" | "after"
>;
```

| Option           | Default      | Description                                       |
| ---------------- | ------------ | ------------------------------------------------- |
| `tocName`        | `"toc"`      | Key in `file.data`                                |
| `tocRef`         | Not provided | Reference array for the TOC                       |
| `maxDepth`       | `6`          | Maximum heading level (inclusive)                 |
| `skipLevels`     | `[1]`        | Heading levels to skip                            |
| `includeParents` | Not provided | Allowed immediate parents                         |
| `skipParents`    | Not provided | Disallowed immediate parents                      |
| `exclude`        | Not provided | Heading text patterns to exclude                  |
| `prefix`         | Not provided | String or function prefix for generated TOC hrefs |
| `after`          | Not provided | Section after which collection starts             |
| `callback`       | Not provided | Callback for inspecting or modifying TOC items    |

### `tocName`

It is a **string** option in which the table of contents (TOC) is placed in the `vfile.data`.

By default it is **`toc`**, meaningly the TOC is reachable via `vfile.data.toc`.

```javascript
use(remarkFlexibleToc, {
  tocName: "headings",
});
```

Now, the TOC is accessable via `vfile.data.headings`.

### `tocRef`

It is an **array of reference** option for getting the table of contents (TOC), which is the second way of getting the TOC from **`remark-flexible-toc`**.

The plugin empties the reference array and fills it with the items on each run. The array exposed via `file.data` is a fresh array each time; the two arrays contain the same TOC item objects.

If you use _typescript_, the array reference should be `const toc: TocItem[] = []`.

```javascript
const toc = [];

use(remarkFlexibleToc, {
  tocRef: toc, // `remark-flexible-toc` mutates the array of reference
});
```

Now, the TOC is accessable via `toc`.

### `maxDepth`

It is a **number** option for indicating the max heading depth to include in the TOC.

By default it is `6`. Meaningly, there is no restriction by default.

```javascript
use(remarkFlexibleToc, {
  maxDepth: 4,
});
```

The `maxDepth` option is inclusive: when set to 4, level fourth headings are included, but fifth and sixth level headings will be skipped.

### `skipLevels`

It is an **array** option to indicate the heading levels to be skipped.

By default it is `[1]` since the first level heading is not expected to be in the TOC.

```javascript
use(remarkFlexibleToc, {
  skipLevels: [1, 2, 4, 5, 6],
});
```

Now, the TOC consists only the third level headings.

### `includeParents`

It uses a [`unist-util-is`][unist-util-is] compatible **`Test`** to allow headings to be children of certain nodes.

The option has no default value, meaningly there is no parent restriction by default.

```javascript
use(remarkFlexibleToc, {
  includeParents: ["root", "listItem"],
});
```

Now, only the headings whose immediate parent is the `root` or a `listItem` will be added into the TOC.

### `skipParents`

It uses a [`unist-util-is`][unist-util-is] compatible **`Test`** to disallow headings to be children of certain nodes.

The option has no default value, meaningly there is no parent to be skipped by default.

```javascript
use(remarkFlexibleToc, {
  skipParents: ["blockquote"],
});
```

Now, the headings in the `<blockquote>` will not be added into the TOC.

If `includeParents` and `skipParents` match the same parent, `skipParents` wins. The `root` is not protected specially and can also be skipped. The filters receive the actual immediate parent node; indexes and ancestor arguments are not passed to their callbacks. Treat input nodes as read-only.

### `exclude`

It is a **string** or **string[]** option. The plugin wraps the string(s) in new RegExp('^(' + value + ')$', 'i'), so any heading matching this expression will not be present in the TOC. The RegExp checks exact (not contain) matching and case insensitive as you see.

The option has no default value.

```javascript
use(remarkFlexibleToc, {
  exclude: "The Subheading",
});
```

Now, the heading "The Subheading" will not be included in to the TOC, but forexample "The Subheading Something" will be included.

### `prefix`

It is a **string** or a **callback function** `prefix?: string | ((node: Heading) => string);` to add a prefix to the generated `href`s of the TOC items. It is useful for example when later going from markdown to HTML and sanitizing with `rehype-sanitize`.

The option has no default value.

When `prefix` is a string, it is prepended to the generated slug without normalization. When `prefix` is a function, its return value is concatenated with the heading text before slug generation. Therefore, the prefix is also normalized and participates in duplicate slug handling.

**Using a string prefix:**

```javascript
use(remarkFlexibleToc, {
  prefix: "text-prefix-",
});
```

Now, the generated `href`s will start with that prefix like `#text-prefix-the-subheading`. For example, with `prefix: "Chapter-1-"`, two headings named `Introduction` get `#Chapter-1-introduction` and `#Chapter-1-introduction-1`.

**Using a function prefix based on heading depth:**

```javascript
use(remarkFlexibleToc, {
  prefix: (node) => `h${node.depth}-`,
});
```

For the following headings:

```markdown
## Introduction

### Introduction

## Introduction
```

The generated `href`s are `#h2-introduction`, `#h3-introduction` and `#h2-introduction-1`, respectively. With `prefix: () => "Chapter-1-"`, two headings named `Introduction` instead get `#chapter-1-introduction` and `#chapter-1-introduction-1`.

**Using a function prefix based on custom heading data:**

If another remark plugin has attached a custom `section` property to `node.data` before **`remark-flexible-toc`** runs, you can use it to prefix the heading text:

```javascript
use(remarkFlexibleToc, {
  prefix: (node) => (typeof node.data?.section === "string" ? `${node.data.section}-` : ""),
});
```

For example, a heading named `Introduction` with `node.data.section` set to `"Getting Started"` gets `#getting-started-introduction`.

The callback receives only the original MDAST `Heading` node, including its `depth`, `children`, `position` and `data`, and should not modify the node. It is called once for each heading that needs a generated slug, even if the heading is later excluded from the TOC by the other options. The same prefix behavior applies to `generateTocItemsFromMdast`.

Make sure the heading IDs generated on the HTML side use the same prefix and slug generation rules as the TOC links. When using [**rehype-flexible-slug**][rehype-flexible-slug], use equivalent prefix options in both plugins. Both string and function prefixes are supported by `rehype-flexible-slug`, whereas `rehype-slug` supports only string prefixes.

See [Using with rehype-flexible-slug](#using-with-rehype-flexible-slug) for examples.

### `after`

It is a **string** option for indicating a heading section after which the TOC items will be generated.

The plugin wraps the string in `new RegExp('^(' + value + ')$', 'i')`. The first matching heading whose immediate parent is allowed by the parent filters is used. That heading and its following deeper headings are excluded. Collection starts at the next parent-allowed heading of the same or a shallower depth and continues with subsequent headings. Section boundaries are determined before the level and exclude filters. If the matching section is not found, or no heading follows the end of the section, the TOC is empty.

The option has no default value.

```javascript
use(remarkFlexibleToc, {
  after: "(table[ -]of[ -])?contents?|toc",
});
```

This is useful when a table of contents heading already exists in the document and you want to generate the TOC items only for the headings after that section.

### `callback`

It is a **callback function** `callback?: (toc: TocItem[]) => undefined;` which takes the TOC items as an argument and returns nothing. It is usefull for logging the TOC, forexample, or modifing the TOC. **It is allowed that the callback function is able to mutate the TOC items !**

The option has no default value.

```javascript
use(remarkFlexibleToc, {
  callback: (toc) => {
    console.log(toc);
  },
});
```

Now, each time when you compile the source, the TOC will be logged into the console for debugging purposes. The callback runs before the items are exposed via `file.data` and `tocRef`.

## A Table of Contents (TOC) Item

```typescript
import type { PhrasingContent } from "mdast";

type TocItem = {
  value: string; // heading text
  content: PhrasingContent[]; // normalized rich MDAST heading content
  href: string; // custom heading ID or a slug generated by "github-slugger"
  depth: HeadingDepth; // 1 | 2 | 3 | 4 | 5 | 6
  numbering: number[]; // explained below
  parent: HeadingParent; // "root"| "blockquote" | "footnoteDefinition" | "listItem" | "container" | "mdxJsxFlowElement"
  parentPath: number[]; // child-index path from the MDAST root to the heading's immediate parent
  data?: Record<string, string | number | boolean | (string | number)[] | null | undefined>; // heading hProperties
};
```

### Rich heading content

The `value` is the plain text of the heading, without image alt text, raw HTML or footnote references. The `content` keeps the rich MDAST phrasing content of the heading. Links and link references are unwrapped to prevent nested links, footnote references are omitted, and position information is removed. The content is cloned, so mutating it does not mutate the heading in the MDAST tree.

For example, the Markdown heading:

```markdown
## **Installation** [guide](/guide)
```

has `value: "Installation guide"` and the following `content`:

```js
[
  { type: "strong", children: [{ type: "text", value: "Installation" }] },
  { type: "text", value: " " },
  { type: "text", value: "guide" },
];
```

The formatting is preserved in the copied syntax tree while the original link is unwrapped. Use `value` for a plain-text label or render `content` with an appropriate MDAST renderer. This normalization is not sanitization.

The optional `data` contains a shallow copy of the heading's `node.data.hProperties` if present. Nested mutable property values (for example, class name arrays) may still share references with the input. Clone such values separately before modifying them.

### Regional table of contents

The `parentPath` identifies the heading's exact structural parent in the input MDAST tree by child indexes. A heading whose immediate parent is the root has `parentPath: []`. For example, if a heading is inside the second root child and that child is its immediate parent, the path is `[1]`; if its immediate parent is the first child of that node, the path is `[1, 0]`. The path is computed from the input MDAST structure before TOC filtering, so options such as `skipLevels`, `exclude`, `maxDepth`, and `after` do not renumber or rebase it.

For example, consider the following Markdown document:

```markdown
> ## Section A
>
> ### Subheading A

## Outside

> ## Section B
```

The headings in the first blockquote have `parent: "blockquote"` and `parentPath: [0]`. The Outside heading has `parentPath: []`, and Section B has `parentPath: [2]`.

You can collect the items belonging to the first root child, including any nested parents inside it, without changing the original numbering:

```js
const tocItems = generateTocItemsFromMdast(tree);
const regionalToc = tocItems.filter(({ parentPath }) => parentPath[0] === 0);
```

This uses structural paths rather than heading text or IDs, which is useful when different regions contain headings with the same title.

### Custom and duplicate heading IDs

> [!NOTE]
> If there is a remark plugin before **`remark-flexible-toc`** in the plugin chain like **`remark-heading-id`** or **`remark-custom-header-id`**, which provides custom id for headings, that custom id is preserved exactly for `href`, bypassing prefix handling (including the prefix callback) and slug generation without consuming a slug.

**`remark-flexible-toc`** uses **`github-slugger`** internally for generating unique slugs. Headings that are excluded from the TOC still participate in slug generation unless they already have a custom ID. This helps keep the generated TOC hrefs compatible with the corresponding heading IDs.

Existing custom IDs are preserved rather than reserved in the slugger, so make sure custom IDs do not conflict with each other or with generated IDs.

For matching heading IDs on the HTML side, [**rehype-flexible-slug**][rehype-flexible-slug] is recommended. [**rehype-slug**][rehype-slug] is also an option for common markdown headings. See [Compatible heading ID plugins](#compatible-heading-id-plugins) for the differences.

As an example for the unique heading links (notice the same heading texts).

```markdown
# The Main Heading

## Section

### Subheading

## Section

### Subheading
```

**`github-slugger`** produces unique generated slugs using a counter mechanism internally, so the generated TOC hrefs for these duplicate heading texts are different.

```javascript
[
  {
    content: [{ type: "text", value: "Section" }],
    depth: 2,
    href: "#section",
    numbering: [1, 1],
    parent: "root",
    parentPath: [],
    value: "Section",
  },
  {
    content: [{ type: "text", value: "Subheading" }],
    depth: 3,
    href: "#subheading",
    numbering: [1, 1, 1],
    parent: "root",
    parentPath: [],
    value: "Subheading",
  },
  {
    content: [{ type: "text", value: "Section" }],
    depth: 2,
    href: "#section-1",
    numbering: [1, 2],
    parent: "root",
    parentPath: [],
    value: "Section",
  },
  {
    content: [{ type: "text", value: "Subheading" }],
    depth: 3,
    href: "#subheading-1",
    numbering: [1, 2, 1],
    parent: "root",
    parentPath: [],
    value: "Subheading",
  },
];
```

## Numbering for Ordered Table of Contents (TOC)

The TOC is a flat array, in document order. The plugin provides a `numbering` array instead of imposing a nested TOC structure. Numbering is calculated from the included items after filtering.

| Heading | Numbering      |
| ------- | -------------- |
| h2      | `[1, 1]`       |
| h3      | `[1, 1, 1]`    |
| h3      | `[1, 1, 2]`    |
| h2      | `[1, 2]`       |
| h4      | `[1, 2, 1, 1]` |

It is up to you how to present the numbering, for example using `numbering.slice(1).join(".")` if the first level is reserved for the article heading.

Each array position corresponds to a heading level. You can join the numbers with a dot or a dash:

```js
tocItem.numbering.join(".");
tocItem.numbering.join("-");
```

### Rendering the table of contents

Both plain and numbered navigation can be derived from the flat TOC array. For example, when level one is reserved for the article heading:

```js
const links = tocItems.map(({ href, value, numbering }) => ({
  href,
  label: value,
  numberedLabel: `${numbering.slice(1).join(".")} ${value}`,
}));
```

Use these values with your application's link components, or use `content` with an appropriate syntax-tree renderer if you want to preserve inline formatting. Validate the hrefs and escape or sanitize untrusted content when rendering. The plugin does not render navigation markup.

## Syntax tree

This plugin handles MDAST `heading` nodes with depths 1 through 6, including those nested in supported extension parents. It works with Markdown headings in Markdown and MDX documents. It does not interpret raw HTML strings, MDX JSX heading elements or future rendering behavior as Markdown heading nodes.

It collects information from the MDAST without modifying it, and exposes the resulting TOC via `vfile.data` and, when provided, `tocRef`. It does not generate HTML or assign heading IDs.

`generateTocItemsFromMdast` also does not modify the provided MDAST tree.

## Types

This package is fully typed with [TypeScript][url-typescript] and also exports the `generateTocItemsFromMdast` utility function.

The plugin exports the types `FlexibleTocOptions`, `GenerateTocItemsOptions`, `TocItem`, `HeadingDepth`, `HeadingParent`, `Prettify` and `PartiallyRequired`.

The VFile metadata key can be chosen using `tocName`. Use the exported `TocItem[]` type when accessing the TOC through a reference array or when typing application-specific VFile data.

## Compatibility

This package is ESM only. Its Unified peer dependency is `^11`. The named utility works directly on MDAST, and the implementation does not import Unified or Node.js built-ins at runtime or require a DOM. It uses browser-compatible syntax-tree utilities and `@ungap/structured-clone` to copy heading content.

Use it with Remark/MDX pipelines that provide compatible MDAST trees and Unified versions. Refer to [Heading ID compatibility](#heading-id-compatibility) for matching TOC hrefs with HTML IDs.

## Security

**`remark-flexible-toc`** collects information from the MDAST and does not generate HTML. It is not a sanitizer. However, the generated TOC items contain data from the input document, so take care when rendering them as HTML, especially when the markdown is not trusted.

Heading IDs can also lead to DOM clobbering. When using a heading ID generation plugin on the rehype side, consider sanitizing untrusted HTML with [rehype-sanitize][rehype-sanitize] and using a safe prefix. Make sure the final heading IDs (including any changes made by sanitization) still match the TOC hrefs and heading autolinks.

## My Plugins

I like to contribute the Unified / Remark / MDX ecosystem, so I recommend you to have a look my plugins.

### Support My Work ([become a sponsor](https://github.com/sponsors/ipikuka) 🚀)

If you find **`remark-flexible-toc`** or any of my projects is useful and helpful, please consider supporting my work. Your sponsorship means a lot to me and keeps these projects alive and updated! 💖

My sponsors are going to be featured at the very top of the page and proudly displayed on my [Sponsor Wall](https://github.com/sponsors/ipikuka).

Thank you for supporting open source! 🙌

### My Remark Plugins

- [`remark-flexible-code-titles`](https://www.npmjs.com/package/remark-flexible-code-titles)
  – Remark plugin to add titles or/and containers for the code blocks with customizable properties
- [`remark-flexible-containers`](https://www.npmjs.com/package/remark-flexible-containers)
  – Remark plugin to add custom containers with customizable properties in markdown
- [`remark-ins`](https://www.npmjs.com/package/remark-ins)
  – Remark plugin to add `ins` element in markdown
- [`remark-flexible-paragraphs`](https://www.npmjs.com/package/remark-flexible-paragraphs)
  – Remark plugin to add custom paragraphs with customizable properties in markdown
- [`remark-flexible-markers`](https://www.npmjs.com/package/remark-flexible-markers)
  – Remark plugin to add custom `mark` element with customizable properties in markdown
- [`remark-flexible-toc`](https://www.npmjs.com/package/remark-flexible-toc)
  – Remark plugin to expose the table of contents via `vfile.data` or via an option reference
- [`remark-mdx-remove-esm`](https://www.npmjs.com/package/remark-mdx-remove-esm)
  – Remark plugin to remove import and/or export statements (mdxjsEsm)
- [`remark-mdx-remove-expressions`](https://www.npmjs.com/package/remark-mdx-remove-expressions)
  – Remark plugin to remove MDX expressions within curlybraces {} in MDX content
- [`remark-underline-u`](https://www.npmjs.com/package/remark-underline-u)
  – Remark plugin to add `u` element in markdown

### My Rehype Plugins

- [`rehype-pre-language`](https://www.npmjs.com/package/rehype-pre-language)
  – Rehype plugin to add language information as a property to `pre` element
- [`rehype-highlight-code-lines`](https://www.npmjs.com/package/rehype-highlight-code-lines)
  – Rehype plugin to add line numbers to code blocks and allow highlighting of desired code lines
- [`rehype-code-meta`](https://www.npmjs.com/package/rehype-code-meta)
  – Rehype plugin to copy `code.data.meta` to `code.properties.metastring`
- [`rehype-image-toolkit`](https://www.npmjs.com/package/rehype-image-toolkit)
  – Rehype plugin to enhance Markdown image syntax `![]()` and Markdown/MDX media elements (`<img>`, `<audio>`, `<video>`) by auto-linking bracketed or parenthesized image URLs, wrapping them in `<figure>` with optional captions, unwrapping images/videos/audio from paragraph, parsing directives in title for styling and adding attributes, and dynamically converting images into `<video>` or `<audio>` elements based on file extension.
- [`rehype-flexible-slug`](https://www.npmjs.com/package/rehype-flexible-slug)
  – Rehype plugin to add IDs to headings with customizable prefixes
- [`rehype-flexible-toc`](https://www.npmjs.com/package/rehype-flexible-toc)
  – Rehype plugin to expose the table of contents via `vfile.data` or via an option reference

### My Recma Plugins

- [`recma-mdx-escape-missing-components`](https://www.npmjs.com/package/recma-mdx-escape-missing-components)
  – Recma plugin to set the default value `() => null` for the Components in MDX in case of missing or not provided so as not to throw an error
- [`recma-mdx-change-props`](https://www.npmjs.com/package/recma-mdx-change-props)
  – Recma plugin to change the `props` parameter into the `_props` in the `function _createMdxContent(props) {/* */}` in the compiled source in order to be able to use `{props.foo}` like expressions. It is useful for the `next-mdx-remote` or `next-mdx-remote-client` users in `nextjs` applications.
- [`recma-mdx-change-imports`](https://www.npmjs.com/package/recma-mdx-change-imports)
  – Recma plugin to convert import declarations for assets and media with relative links into variable declarations with string URLs, enabling direct asset URL resolution in compiled MDX.
- [`recma-mdx-import-media`](https://www.npmjs.com/package/recma-mdx-import-media)
  – Recma plugin to turn media relative paths into import declarations for both markdown and html syntax in MDX.
- [`recma-mdx-import-react`](https://www.npmjs.com/package/recma-mdx-import-react)
  – Recma plugin to ensure getting `React` instance from the arguments and to make the runtime props `{React, jsx, jsxs, jsxDev, Fragment}` is available in the dynamically imported components in the compiled source of MDX.
- [`recma-mdx-html-override`](https://www.npmjs.com/package/recma-mdx-html-override)
  – Recma plugin to allow selected raw HTML elements to be overridden via MDX components.
- [`recma-mdx-interpolate`](https://www.npmjs.com/package/recma-mdx-interpolate)
  – Recma plugin to enable interpolation of identifiers wrapped in curly braces within the `alt`, `src`, `href`, and `title` attributes of markdown link and image syntax in MDX.

### My Unist Utils and Unified Plugins

I also build low-level utilities and plugins for the Unified ecosystem that can be used across Remark, Rehype, Recma, and other unist-based abstract syntax trees (ASTs).

- [`unist-util-find-between`](https://www.npmjs.com/package/unist-util-find-between)
  – Unist utility to find the nodes between two nodes.
- [`unified-log-tree`](https://www.npmjs.com/package/unified-log-tree)
  – Unified plugin to log abstract syntax trees (ASTs) for debugging without mutating.
- [`mdast-util-compose`](https://www.npmjs.com/package/mdast-util-compose)
  – Mdast utility to compose multiple independent trees into a single mutable tree without mutating the original trees.
- [`hast-util-compose`](https://www.npmjs.com/package/hast-util-compose)
  – Hast utility to compose multiple independent trees into a single mutable tree without mutating the original trees.
- [`unified-ast-transform`](https://www.npmjs.com/package/unified-ast-transform)
  – Utility to transform syntax trees with Unified-compatible transformers, without a processor.

## License

[MIT License](./LICENSE) © ipikuka

[unified]: https://github.com/unifiedjs/unified
[micromark]: https://github.com/micromark/micromark
[remark]: https://github.com/remarkjs/remark
[remarkplugins]: https://github.com/remarkjs/remark/blob/main/doc/plugins.md
[mdast]: https://github.com/syntax-tree/mdast
[unist-util-is]: https://github.com/syntax-tree/unist-util-is
[rehype-flexible-slug]: https://github.com/ipikuka/rehype-flexible-slug
[rehype-flexible-toc]: https://github.com/ipikuka/rehype-flexible-toc
[vfile]: https://github.com/vfile/vfile
[rehype-slug]: https://github.com/rehypejs/rehype-slug
[rehype-autolink-headings]: https://github.com/rehypejs/rehype-autolink-headings
[rehype-sanitize]: https://github.com/rehypejs/rehype-sanitize
[rehype-slug-custom-id]: https://www.npmjs.com/package/rehype-slug-custom-id
[remark-heading-id]: https://github.com/imcuttle/remark-heading-id

[badge-npm-version]: https://img.shields.io/npm/v/remark-flexible-toc
[badge-npm-download]:https://img.shields.io/npm/dt/remark-flexible-toc
[url-npm-package]: https://www.npmjs.com/package/remark-flexible-toc
[url-github-package]: https://github.com/ipikuka/remark-flexible-toc

[badge-license]: https://img.shields.io/github/license/ipikuka/remark-flexible-toc
[url-license]: https://github.com/ipikuka/remark-flexible-toc/blob/main/LICENSE

[badge-publish-to-npm]: https://github.com/ipikuka/remark-flexible-toc/actions/workflows/publish.yml/badge.svg
[url-publish-github-actions]: https://github.com/ipikuka/remark-flexible-toc/actions/workflows/publish.yml

[badge-typescript]: https://img.shields.io/npm/types/remark-flexible-toc
[url-typescript]: https://www.typescriptlang.org/

[badge-codecov]: https://codecov.io/gh/ipikuka/remark-flexible-toc/graph/badge.svg?token=QBNX6L8W2G
[url-codecov]: https://codecov.io/gh/ipikuka/remark-flexible-toc

[badge-type-coverage]: https://img.shields.io/badge/dynamic/json.svg?label=type-coverage&prefix=%E2%89%A5&suffix=%&query=$.typeCoverage.atLeast&uri=https%3A%2F%2Fraw.githubusercontent.com%2Fipikuka%2Fremark-flexible-toc%2Fmaster%2Fpackage.json
