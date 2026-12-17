export function getStrength(score) {
  if (score >= 4) return { level: "excellent", label: "Hard to guess" };
  if (score >= 3) return { level: "strong", label: "Looking good" };
  if (score >= 2) return { level: "fair", label: "Getting stronger" };
  return { level: "weak", label: "Room to strengthen" };
}
