export const getTheme = (dark) => ({
  bg:       dark ? "#07101c" : "#eef2f7",
  surface:  dark ? "#0d1b2a" : "#ffffff",
  surface2: dark ? "#1a2e44" : "#f0f4fa",
  border:   dark ? "#1e3352" : "#dde3ee",
  text:     dark ? "#e8f0fe" : "#0d1b2a",
  muted:    dark ? "#5b7a9e" : "#8899b0",
});

export const GREEN  = "#00c853";
export const RED    = "#ff3d3d";
export const AMBER  = "#ffab00";
export const BLUE   = "#2979ff";
export const PURPLE = "#9c27b0";

export const genChart = (base, days = 60) => {
  let v = base;
  const data = [];
  for (let i = days; i >= 0; i--) {
    v = v * (1 + (Math.random() - 0.48) * 0.018);
    const d = new Date();
    d.setDate(d.getDate() - i);
    data.push({
      date: d.toLocaleDateString("en-IN", { month: "short", day: "numeric" }),
      price: Math.round(v),
    });
  }
  return data;
};