import { describe, expect, it } from "vitest";
import { getStrength } from "./strength.js";

describe("getStrength", () => {
  it.each([
    [0, "weak", "Room to strengthen"],
    [1, "weak", "Room to strengthen"],
    [2, "fair", "Getting stronger"],
    [3, "strong", "Looking good"],
    [4, "excellent", "Hard to guess"],
  ])("maps score %i to %s", (score, level, label) => {
    expect(getStrength(score)).toEqual({ level, label });
  });
});
