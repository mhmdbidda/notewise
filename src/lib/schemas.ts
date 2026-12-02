import { z } from "zod";

export const summarySchema = z.object({
  overview: z.string(),
  mainTopics: z.array(z.string()),
  concepts: z.array(z.object({ term: z.string(), definition: z.string() })),
  importantDetails: z.array(z.string()),
  revisionPoints: z.array(z.string()),
});

export const quizSchema = z.object({
  questions: z.array(z.object({
    question: z.string(),
    choices: z.array(z.string()).length(4),
    correctAnswer: z.number().int().min(0).max(3),
    explanation: z.string(),
  })).min(1).max(15),
});

export const flashcardSchema = z.object({
  cards: z.array(z.object({
    front: z.string(),
    back: z.string(),
  })).min(1).max(20),
});

export const chatAnswerSchema = z.object({
  answer: z.string(),
});
