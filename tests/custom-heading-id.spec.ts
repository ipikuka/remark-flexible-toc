import type { Heading, Root } from "mdast";
import { describe, expect, it } from "vitest";
import { generateTocItemsFromMdast } from "../src/index.js";

function heading(depth: Heading["depth"], id?: string): Heading {
  const data = { hProperties: { id, className: ["custom-heading"] } };

  return {
    type: "heading",
    depth,
    children: [{ type: "text", value: "Introduction" }],
    ...(id !== undefined && { data: data as NonNullable<Heading["data"]> }),
  };
}

function root(...children: Heading[]): Root {
  return { type: "root", children };
}

describe("custom heading IDs and slug consumption", () => {
  it("does not consume a slug for a heading with a custom ID", () => {
    const tree = root(heading(2, "custom-intro"), heading(2), heading(2));
    const toc = generateTocItemsFromMdast(tree);

    expect(toc.map((item) => item.href)).toEqual([
      "#custom-intro",
      "#introduction",
      "#introduction-1",
    ]);

    expect(toc[0].data).toEqual({
      id: "custom-intro",
      className: ["custom-heading"],
    });

    expect(toc[1]).not.toHaveProperty("data");
  });

  it("does not consume a slug for a filtered-out custom-ID heading", () => {
    const tree = root(heading(1, "custom-intro"), heading(2), heading(2));
    const toc = generateTocItemsFromMdast(tree, { skipLevels: [1] });

    expect(toc.map((item) => item.href)).toEqual(["#introduction", "#introduction-1"]);
  });

  it("consumes a slug for a filtered-out heading without a custom ID", () => {
    const tree = root(heading(1), heading(2), heading(2));
    const toc = generateTocItemsFromMdast(tree, { skipLevels: [1] });

    expect(toc.map((item) => item.href)).toEqual(["#introduction-1", "#introduction-2"]);
  });

  it("applies the prefix only to generated slugs", () => {
    const tree = root(heading(2, "custom-intro"), heading(2), heading(2));
    const toc = generateTocItemsFromMdast(tree, { prefix: "doc-" });

    expect(toc.map((item) => item.href)).toEqual([
      "#custom-intro",
      "#doc-introduction",
      "#doc-introduction-1",
    ]);

    expect(toc[0].data).toEqual({
      id: "custom-intro",
      className: ["custom-heading"],
    });
  });
});
