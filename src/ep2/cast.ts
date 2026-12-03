import type { ToonSpec } from "../engine/draw";
// Episode 2 cast: the apothecary narrator and the people who bought (and faked) mummia.
export const C: Record<string, ToonSpec> = {
  narrator: { hat: "none", coat: "#6b4a2e", vest: "#e6dcc4", hair: "#b9b3a6", moustache: true, glasses: true, height: 0.98 },
  patient: { hat: "top", hatColor: "#2a2230", band: "#c9a227", coat: "#5a2f6e", vest: "#d9c26a", hair: "#e8e3da", wide: 1.15 },
  patient2: { hat: "bowler", hatColor: "#33302c", coat: "#2f5a6e", vest: "#c9a64a", hair: "#4a3020", moustache: true, wide: 1.05 },
  king: { hat: "top", hatColor: "#8a1f1f", band: "#f2c64b", coat: "#a8232a", vest: "#f2c64b", hair: "#d9d4c8", whiskers: true },
  dealer: { hat: "flatcap", hatColor: "#3a332a", coat: "#33302a", vest: "#6e5636", hair: "#241a12", moustache: true },
  dealer2: { hat: "flatcap", hatColor: "#54452e", coat: "#4a3a26", vest: "#7a2f22", hair: "#17100a", beard: true },
  beggar: { hat: "none", coat: "#7a7264", vest: "#5d564a", hair: "#8a7a5c", beard: true, height: 0.96 },
  thief: { hat: "stripecap", hatColor: "#4a4a4a", band: "#8a8578", coat: "#5d564a", hair: "#2a1e12", height: 0.97 },
  lady: { hat: "boater", hatColor: "#c9b48a", band: "#7a2f4e", coat: "#7a2f4e", vest: "#e6dcc4", hair: "#6a4428" },
};
