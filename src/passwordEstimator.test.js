import { describe, expect, it } from "vitest";
import { estimatePassword } from "./passwordEstimator.js";

const dictionariesMatched = (password) =>
  estimatePassword(password)
    .sequence.map((match) => match.dictionaryName)
    .filter(Boolean);

describe("estimatePassword", () => {
  it.each(["password", "123456", "qwerty", "password1", "aaaaaa"])(
    "scores the well-known password %j as 0",
    (password) => {
      expect(estimatePassword(password).score).toBe(0);
    },
  );

  it.each(["correct horse battery staple", "Xk9#mPq2$vL!7wRz"])(
    "scores %j as 4",
    (password) => {
      expect(estimatePassword(password).score).toBe(4);
    },
  );

  it("returns the fields the UI renders", () => {
    const result = estimatePassword("hunter2");
    expect(result.score).toBeGreaterThanOrEqual(0);
    expect(result.guessesLog10).toBeGreaterThan(0);
    expect(result.feedback).toHaveProperty("warning");
    expect(result.feedback.suggestions).toBeInstanceOf(Array);
    expect(result.crackTimes.offlineFastHashingXPerSecond.display).toEqual(expect.any(String));
    expect(result.crackTimes.offlineSlowHashingXPerSecond.display).toEqual(expect.any(String));
  });

  it("gives English feedback", () => {
    expect(estimatePassword("smith").feedback.warning).toBe(
      "Single names or surnames are easy to guess.",
    );
    expect(estimatePassword("2024-01-15").feedback.warning).toBe("Dates are easy to guess.");
  });

  // Dictionaries are deep-imported individually (see passwordEstimator.js);
  // these catch a dictionary silently going missing after a package update.
  it.each([
    ["qwerty", "passwords-common"],
    ["telescope", "commonWords-en"],
    ["geraldine", "firstnames-en"],
    ["smith", "lastnames-en"],
    ["monday", "daysOfWeek-en"],
    ["november", "months-en"],
    ["jupiter", "planets-en"],
  ])("matches %j against the %s dictionary", (word, dictionary) => {
    expect(dictionariesMatched(word)).toContain(dictionary);
  });

  it("does not load the unused wikipedia-en dictionary", () => {
    for (const word of ["disambiguation", "municipalities", "unincorporated"]) {
      expect(dictionariesMatched(word)).not.toContain("wikipedia-en");
    }
  });
});
