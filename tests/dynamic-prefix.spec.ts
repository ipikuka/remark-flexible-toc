import { describe, it, expect, vi } from "vitest";
import type { Heading } from "mdast";
import { fromMarkdown } from "mdast-util-from-markdown";

import { process } from "./util/index.js";
import { generateTocItemsFromMdast, type TocItem } from "../src/index.js";

const repeated = "## Introduction\n\n## Introduction";

const hrefs = (toc: TocItem[]) => toc.map((item) => item.href);

describe("heading prefixes", () => {
  // ******************************************
  it("preserves slug generation without a prefix", () => {
    const toc = generateTocItemsFromMdast(fromMarkdown(repeated));

    expect(hrefs(toc)).toEqual(["#introduction", "#introduction-1"]);
  });

  // ******************************************
  it("preserves existing string prefix behavior", () => {
    const toc = generateTocItemsFromMdast(fromMarkdown(repeated), {
      prefix: "doc-",
    });

    expect(hrefs(toc)).toEqual(["#doc-introduction", "#doc-introduction-1"]);
  });

  // ******************************************
  it("preserves uppercase in a string prefix", () => {
    const toc = generateTocItemsFromMdast(fromMarkdown(repeated), {
      prefix: "Chapter-1-",
    });

    expect(hrefs(toc)).toEqual(["#Chapter-1-introduction", "#Chapter-1-introduction-1"]);
  });

  // ******************************************
  it("does not normalize uppercase or special characters in a string prefix", () => {
    const toc = generateTocItemsFromMdast(fromMarkdown(repeated), {
      prefix: "Chapter-1-!@",
    });

    expect(hrefs(toc)).toEqual(["#Chapter-1-!@introduction", "#Chapter-1-!@introduction-1"]);
  });

  // ******************************************
  it("supports a constant function prefix with duplicate headings", () => {
    const toc = generateTocItemsFromMdast(fromMarkdown(repeated), {
      prefix: () => "doc-",
    });

    expect(hrefs(toc)).toEqual(["#doc-introduction", "#doc-introduction-1"]);
  });

  // ******************************************
  it("normalizes uppercase and special characters in a function prefix", () => {
    const toc = generateTocItemsFromMdast(fromMarkdown(repeated), {
      prefix: () => "Chapter-1-!@",
    });

    expect(hrefs(toc)).toEqual(["#chapter-1-introduction", "#chapter-1-introduction-1"]);
  });

  // ******************************************
  it("uses the combined prefix and heading text for duplicate slug handling", () => {
    const tree = fromMarkdown("## Introduction\n\n### Introduction\n\n## Introduction");
    const toc = generateTocItemsFromMdast(tree, {
      prefix: (node) => `h${node.depth}-`,
    });

    expect(hrefs(toc)).toEqual(["#h2-introduction", "#h3-introduction", "#h2-introduction-1"]);
  });

  // ******************************************
  it("handles collisions between different prefix and heading text combinations", () => {
    const tree = fromMarkdown("## Introduction\n\n### Part-Introduction\n\n## Introduction");
    const toc = generateTocItemsFromMdast(tree, {
      prefix: (node) => (node.depth === 2 ? "Part-!" : ""),
    });

    expect(hrefs(toc)).toEqual([
      "#part-introduction",
      "#part-introduction-1",
      "#part-introduction-2",
    ]);
  });

  // ******************************************
  it("passes only the original heading node and preserves its metadata", () => {
    type SectionHeadingData = NonNullable<Heading["data"]> & {
      section: string;
    };

    const tree = fromMarkdown("## **Introduction**\n\n## Introduction");
    const first = tree.children[0] as Heading;
    const second = tree.children[1] as Heading;

    const firstData: SectionHeadingData = {
      section: "Getting Started",
      hProperties: { className: ["intro"] },
    };
    const secondData: SectionHeadingData = {
      section: "Reference",
    };

    first.data = firstData;
    second.data = secondData;

    const original = structuredClone(tree);
    const prefix = vi.fn((node: Heading) =>
      node.data && "section" in node.data && typeof node.data.section === "string"
        ? `${node.data.section}-`
        : "",
    );
    const toc = generateTocItemsFromMdast(tree, { prefix });

    expect(hrefs(toc)).toEqual(["#getting-started-introduction", "#reference-introduction"]);
    expect(prefix).toHaveBeenCalledTimes(2);
    expect(prefix.mock.calls).toEqual([[first], [second]]);
    expect(prefix.mock.calls[0][0]).toBe(first);
    expect(prefix.mock.calls[1][0]).toBe(second);
    expect(toc[0].data).toEqual({ className: ["intro"] });
    expect(toc[1]).not.toHaveProperty("data");
    expect(tree).toEqual(original);
  });

  // ******************************************
  it("bypasses both prefix callback and slugger for custom IDs", () => {
    const tree = fromMarkdown(
      "# Introduction\n\n## Introduction\n\n## Introduction\n\n## Introduction",
    );
    const skipped = tree.children[0] as Heading;
    const custom = tree.children[1] as Heading;
    const first = tree.children[2] as Heading;
    const second = tree.children[3] as Heading;

    skipped.data = { hProperties: { id: "Skipped-ID" } };
    custom.data = { hProperties: { id: "Custom-ID", className: ["intro"] } };

    const prefix = vi.fn<(node: Heading) => string>(() => "Chapter-1-");
    const toc = generateTocItemsFromMdast(tree, { prefix });

    expect(hrefs(toc)).toEqual([
      "#Custom-ID",
      "#chapter-1-introduction",
      "#chapter-1-introduction-1",
    ]);
    expect(prefix).toHaveBeenCalledTimes(2);
    expect(prefix.mock.calls).toEqual([[first], [second]]);
    expect(toc[0].data).toEqual({ id: "Custom-ID", className: ["intro"] });
  });

  // ******************************************
  it("calls the prefix callback before skipLevels filtering", () => {
    const tree = fromMarkdown("# Introduction\n\n## Introduction\n\n## Introduction");
    const prefix = vi.fn<(node: Heading) => string>(() => "doc-");
    const toc = generateTocItemsFromMdast(tree, { prefix });

    expect(hrefs(toc)).toEqual(["#doc-introduction-1", "#doc-introduction-2"]);
    expect(prefix).toHaveBeenCalledTimes(3);
    expect(prefix.mock.calls).toEqual(tree.children.map((node) => [node]));
  });

  // ******************************************
  it("calls the prefix callback before maxDepth filtering", () => {
    const tree = fromMarkdown("### Introduction\n\n## Introduction");
    const prefix = vi.fn<(node: Heading) => string>(() => "doc-");
    const toc = generateTocItemsFromMdast(tree, { prefix, maxDepth: 2 });

    expect(hrefs(toc)).toEqual(["#doc-introduction-1"]);
    expect(prefix).toHaveBeenCalledTimes(2);
  });

  // ******************************************
  it("calls the prefix callback before includeParents filtering", () => {
    const tree = fromMarkdown("> ## Introduction\n\n## Introduction");
    const prefix = vi.fn<(node: Heading) => string>(() => "doc-");
    const toc = generateTocItemsFromMdast(tree, { prefix, includeParents: "root" });

    expect(hrefs(toc)).toEqual(["#doc-introduction-1"]);
    expect(prefix).toHaveBeenCalledTimes(2);
  });

  // ******************************************
  it("calls the prefix callback before skipParents filtering", () => {
    const tree = fromMarkdown("> ## Introduction\n\n## Introduction");
    const prefix = vi.fn<(node: Heading) => string>(() => "doc-");
    const toc = generateTocItemsFromMdast(tree, { prefix, skipParents: "blockquote" });

    expect(hrefs(toc)).toEqual(["#doc-introduction-1"]);
    expect(prefix).toHaveBeenCalledTimes(2);
  });

  // ******************************************
  it("calls the prefix callback before exclude filtering", () => {
    const tree = fromMarkdown("## Introduction!\n\n## Introduction");
    const prefix = vi.fn<(node: Heading) => string>(() => "doc-");
    const toc = generateTocItemsFromMdast(tree, { prefix, exclude: "Introduction!" });

    expect(hrefs(toc)).toEqual(["#doc-introduction-1"]);
    expect(prefix).toHaveBeenCalledTimes(2);
  });

  // ******************************************
  it("calls the prefix callback before after filtering", () => {
    const tree = fromMarkdown("## Introduction\n\n## Contents\n\n## Introduction");
    const prefix = vi.fn<(node: Heading) => string>(() => "doc-");
    const toc = generateTocItemsFromMdast(tree, { prefix, after: "contents" });

    expect(hrefs(toc)).toEqual(["#doc-introduction-1"]);
    expect(prefix).toHaveBeenCalledTimes(3);
  });

  // ******************************************
  it("starts with independent slugger state on each generation invocation", () => {
    const tree = fromMarkdown(repeated);
    const options = { prefix: vi.fn<(node: Heading) => string>(() => "doc-") };

    const first = generateTocItemsFromMdast(tree, options);
    const second = generateTocItemsFromMdast(tree, options);

    expect(hrefs(first)).toEqual(["#doc-introduction", "#doc-introduction-1"]);
    expect(second).toEqual(first);
    expect(options.prefix).toHaveBeenCalledTimes(4);
  });

  // ******************************************
  it("supports function prefixes through the remark plugin and both TOC outputs", async () => {
    const source = "## Introduction\n\n### Introduction\n\n## Introduction";
    const prefix = vi.fn((node: Heading) => `h${node.depth}-`);
    const tocRef: TocItem[] = [];
    const file = await process(source, { prefix, tocRef });
    const direct = generateTocItemsFromMdast(fromMarkdown(source), {
      prefix: (node) => `h${node.depth}-`,
    });

    expect(hrefs(tocRef)).toEqual([
      "#h2-introduction",
      "#h3-introduction",
      "#h2-introduction-1",
    ]);
    expect(tocRef).toEqual(direct);
    expect(file.data.toc).toEqual(direct);
    expect(prefix).toHaveBeenCalledTimes(3);
  });

  // ******************************************
  it("preserves custom IDs produced by an earlier remark plugin", async () => {
    const source = "## Introduction {#custom-id}\n\n## Introduction\n\n## Introduction";
    const prefix = vi.fn<(node: Heading) => string>(() => "Chapter-1-");
    const tocRef: TocItem[] = [];
    const file = await process(source, { prefix, tocRef });

    expect(hrefs(tocRef)).toEqual([
      "#custom-id",
      "#chapter-1-introduction",
      "#chapter-1-introduction-1",
    ]);
    expect(file.data.toc).toEqual(tocRef);
    expect(prefix).toHaveBeenCalledTimes(2);
  });
});
