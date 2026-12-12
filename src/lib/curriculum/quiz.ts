import type { Question } from "./types";
import { hashString, seeded, shuffle } from "@/lib/utils";

/**
 * Shuffle a question's options in a stable, per-question order so the correct
 * answer isn't always in the same slot. Deterministic, so server and client agree.
 */
export function shuffled(q: Question, salt: string): Question {
  const order = shuffle(
    q.options.map((_, i) => i),
    seeded(hashString(`${salt}|${q.prompt}`)),
  );
  return { ...q, options: order.map((i) => q.options[i]), answer: order.indexOf(q.answer) };
}
