import { describe, expect, it } from "vitest";
import { flashcardSchema, quizSchema, summarySchema } from "./schemas";

describe("AI output schemas", () => {
  it("accepts a valid summary", () => {
    expect(summarySchema.safeParse({
      overview: "Overview",
      mainTopics: ["Topic"],
      concepts: [{ term: "Term", definition: "Definition" }],
      importantDetails: ["Detail"],
      revisionPoints: ["Revise this"],
    }).success).toBe(true);
  });

  it("requires exactly four quiz choices", () => {
    expect(quizSchema.safeParse({
      questions: [{ question: "Question?", choices: ["A", "B", "C"], correctAnswer: 0, explanation: "A" }],
    }).success).toBe(false);
  });

  it("accepts flashcards", () => {
    expect(flashcardSchema.safeParse({
      cards: [{ front: "What?", back: "This." }],
    }).success).toBe(true);
  });
});
