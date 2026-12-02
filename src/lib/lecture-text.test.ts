import { describe, expect, it } from "vitest";
import { formatPageText, hasPageMarkers, retrieveRelevantText } from "./lecture-text";

describe("page-aware lecture text", () => {
  it("labels non-empty pages while preserving original page numbers", () => {
    expect(formatPageText(["  First page  ", "", "Third page"])).toBe(
      "[Page 1]\nFirst page\n\n[Page 3]\nThird page",
    );
  });

  it("retrieves a relevant page and preserves its citation marker", () => {
    const text = formatPageText([
      "Cell structures and their functions.",
      "The population is the complete collection of measurements of interest.",
    ]);

    expect(hasPageMarkers(text)).toBe(true);
    expect(retrieveRelevantText(text, "What is the population?")).toContain("[Page 2]");
  });

  it("does not return unrelated chunks as evidence", () => {
    expect(retrieveRelevantText("[Page 1]\nCell structures.", "What is 1 + 1?")).toBe("");
  });
});
