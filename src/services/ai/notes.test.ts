import { describe, expect, it } from "vitest";
import { cleanLessonNotes } from "@/services/ai";

const NOTES = [
  "## 1. Introduction",
  "",
  "Probability is the chance that an event occurs.",
  "",
  "## 2. Worked Example",
  "",
  "$P(E) = \\frac{n(E)}{n(S)} = \\frac{3}{6} = \\frac{1}{2}$",
  "",
  "Summary:",
  "- Probability is measured from 0 to 1."
].join("\n");

describe("cleanLessonNotes", () => {
  it("returns plain markdown unchanged", () => {
    expect(cleanLessonNotes(NOTES)).toBe(NOTES);
  });

  it("strips a wrapping markdown fence", () => {
    expect(cleanLessonNotes("```markdown\n" + NOTES + "\n```")).toBe(NOTES);
  });

  it("unwraps a camelCase lessonNotes envelope", () => {
    const raw = JSON.stringify({ subject: "Mathematics", lessonNotes: NOTES });
    expect(cleanLessonNotes(raw)).toBe(NOTES);
  });

  it("unwraps a snake_case content.lesson_notes envelope", () => {
    const raw = JSON.stringify({
      subject: "Mathematics",
      class_level: "Form 5",
      duration_minutes: 90,
      content: { lesson_notes: NOTES }
    });
    expect(cleanLessonNotes(raw)).toBe(NOTES);
  });

  it("unwraps a fenced JSON envelope", () => {
    const raw =
      "```json\n" +
      JSON.stringify({ content: { lesson_notes: NOTES } }) +
      "\n```";
    expect(cleanLessonNotes(raw)).toBe(NOTES);
  });

  it("unwraps a JSON-encoded markdown string", () => {
    expect(cleanLessonNotes(JSON.stringify(NOTES))).toBe(NOTES);
  });

  it("keeps math backslashes intact through a JSON envelope", () => {
    const raw = JSON.stringify({ content: { lesson_notes: NOTES } });
    expect(cleanLessonNotes(raw)).toContain("\\frac{n(E)}{n(S)}");
  });

  it("leaves text that merely starts with a brace alone", () => {
    const raw = "Not really JSON { but still text";
    expect(cleanLessonNotes(raw)).toBe(raw);
  });
});
