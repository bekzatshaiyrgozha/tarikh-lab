// One colour per era: used by cards, the river of time, chips and charts.
export const ERA_COLORS = {
  "Ежелгі дәуір": "#9a5b3a",
  "Түркі дәуірі": "#3b6ea8",
  "Орта ғасырлар": "#7a5aa6",
  "Қазақ хандығы": "#c08a2b",
  "XIX ғасыр": "#2f8a6f",
  "XX ғасыр": "#c0465a",
};
export const eraColor = (era) => ERA_COLORS[era] || "#276e5a";
