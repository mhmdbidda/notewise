import { describe, expect, it } from "vitest";
import { parseJsonOutput } from "./parse-json-output";

describe("parseJsonOutput", () => {
  it("extracts JSON when Gemini adds trailing text", () => {
    expect(parseJsonOutput('{"answer":"42"} Extra text')).toEqual({ answer: "42" });
  });

  it("does not mistake braces in strings for JSON boundaries", () => {
    expect(parseJsonOutput('Result: {"answer":"Use {x} carefully"}')).toEqual({
      answer: "Use {x} carefully",
    });
  });

  it("reports incomplete or missing JSON", () => {
    expect(() => parseJsonOutput("No structured output")).toThrow("no JSON object");
    expect(() => parseJsonOutput('{"answer":"unfinished"')).toThrow("incomplete JSON");
  });
});
