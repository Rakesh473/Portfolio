export const levels = ["Beginner", "Intermediate", "Advanced", "Expert"];

export function skillParts(item: string) {
  const split = item.lastIndexOf(" | ");
  const level = item.slice(split + 3).trim();
  return split >= 0 && levels.includes(level)
    ? { name: item.slice(0, split), level }
    : { name: item, level: "" };
}
