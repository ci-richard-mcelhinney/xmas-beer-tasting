export const SCALE = [
  { score: 1, emoji: "🤢", label: "Not for me" },
  { score: 2, emoji: "😕", label: "Didn't like it" },
  { score: 3, emoji: "😐", label: "It's OK" },
  { score: 4, emoji: "🙂", label: "Liked it" },
  { score: 5, emoji: "😍", label: "Loved it!" },
] as const;

export function scaleFor(score: number | undefined) {
  return SCALE.find((s) => s.score === score);
}
