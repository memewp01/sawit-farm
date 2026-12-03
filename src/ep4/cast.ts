import type { KitaSpec } from "./drawKita";
// ep4 "Kita" cast — ORIGINAL designs (Sunpeb, 2026-12-03): warm skin tones, ~5-heads-tall
// proportions, almond eyes + noses, Indonesian hairstyles and outfits. Nobody here is a
// look-alike of any other channel's characters. "pejabat" stays a generic policy-satire
// archetype (safari suit, podium) — no real-person likeness.
export const C: Record<string, KitaSpec> = {
  // the official: square jaw, slicked side-part with grey temples, rectangular glasses,
  // grey-green safari suit with 4 pockets, belt and a name tag
  pejabat: { skin: "#d9a06b", face: "square", hair: "#26221f", hairStyle: "sidepart", greyTemples: true, glasses: "rect",
    outfit: "safari", outfitColor: "#6b6f66", outfitColor2: "#3a3d38", pants: "#585c54", nametag: true, wide: 1.12 },
  // the permit clerk: round face, buzz cut, brown-gold batik shirt
  pejabat2: { skin: "#c98a5a", face: "round", hair: "#2b2320", hairStyle: "buzz",
    outfit: "batik", outfitColor: "#7a4a26", outfitColor2: "#d9a441", pants: "#3a2e22", wide: 1.06 },
  // the everyman narrator: oval face, messy hair with a cowlick, teal T-shirt
  warga1: { skin: "#dda873", face: "oval", hair: "#201913", hairStyle: "messy",
    outfit: "tee", outfitColor: "#2e7d6b", pants: "#6b5136" },
  // neighbour: round face, wavy hair, rust-red flannel
  warga2: { skin: "#bd8150", face: "round", hair: "#3a2417", hairStyle: "wavy",
    outfit: "flannel", outfitColor: "#8a4a34", outfitColor2: "#d8b04a", pants: "#4a4238", height: 0.97 },
  // older neighbour: long face, side-part, slim moustache, slate-blue shirt
  warga3: { skin: "#e2ac74", face: "long", hair: "#4a4038", hairStyle: "sidepart", facialHair: "moustache",
    outfit: "shirt", outfitColor: "#5d6e8c", pants: "#3c3a44", height: 1.02 },
  // ibu: dusty-red hijab over a teal dress
  ibu: { skin: "#e6b489", face: "oval", hijab: "#b04a5a",
    outfit: "dress", outfitColor: "#3f6f6a", outfitColor2: "#35605b", pants: "#3a3230" },
  // the kid: round face, spiky hair, orange striped tee, relatively bigger head
  anak: { skin: "#edb987", face: "round", hair: "#241a12", hairStyle: "spiky",
    outfit: "tee", outfitColor: "#d8542e", outfitColor2: "#f4ead8", pants: "#3e5a78", height: 0.62, headScale: 1.3, wide: 0.92 },
  // bapak: square face, grey-brown wavy hair, jaw beard, blue-grey flannel
  bapak: { skin: "#cb925e", face: "square", hair: "#5a4a3c", hairStyle: "wavy", facialHair: "beard",
    outfit: "flannel", outfitColor: "#46586e", outfitColor2: "#8a97a8", pants: "#4f4234", height: 0.99, wide: 1.05 },
  // the seller / kontrakan owner: buzz cut, slim moustache, green shirt + tan apron
  penjual: { skin: "#d29a5f", face: "oval", hair: "#2e2119", hairStyle: "buzz", facialHair: "moustache",
    outfit: "apron", outfitColor: "#2f6b3a", outfitColor2: "#8a7a52", pants: "#54432c" },
  // ---- density-pass additions (Sunpeb, 2026-12-03: scenes too empty — more people, incl. women) ----
  // plantation worker 1: buzz cut, mustard striped tee
  pekerja1: { skin: "#c08b58", face: "oval", hair: "#241a12", hairStyle: "buzz",
    outfit: "tee", outfitColor: "#d9a441", outfitColor2: "#f4ead8", pants: "#4c4234" },
  // plantation worker 2: messy hair, leaf-green shirt, deeper skin tone
  pekerja2: { skin: "#a96f3e", face: "round", hair: "#1d1410", hairStyle: "messy",
    outfit: "shirt", outfitColor: "#4a7d3a", pants: "#3a332a", height: 0.98 },
  // female harvest worker: hair in a bun, coral tee
  ibuPanen: { skin: "#d9a06b", face: "round", hair: "#2e2019", hairStyle: "bun",
    outfit: "tee", outfitColor: "#d0603a", outfitColor2: "#f4ead8", pants: "#5a4632", height: 0.96 },
  // ibu daster: bun, pink floral daster (dress cut)
  ibuDaster: { skin: "#e0aa76", face: "round", hair: "#33241a", hairStyle: "bun",
    outfit: "dress", outfitColor: "#c96f9a", outfitColor2: "#e8a8c0", pants: "#4a3a3a", height: 0.97 },
  // ibu hijab 2: slate-blue hijab over a mustard dress
  ibuHijab2: { skin: "#dca26e", face: "oval", hijab: "#46648c",
    outfit: "dress", outfitColor: "#c9973f", outfitColor2: "#a87c2c", pants: "#3c3630", height: 0.98 },
  // ibu antre: green hijab over a maroon dress (the minyak-goreng queue regular)
  ibuAntre: { skin: "#c9905c", face: "long", hijab: "#3e7d4e",
    outfit: "dress", outfitColor: "#7d3a4a", outfitColor2: "#653040", pants: "#38302c" },
  // cewek kantoran: bun, round glasses, cream office shirt
  cewekKantor: { skin: "#e8b98a", face: "oval", hair: "#2a1e16", hairStyle: "bun", glasses: "round",
    outfit: "shirt", outfitColor: "#e6ddc8", pants: "#33383f", height: 0.99 },
  // the girl: bun, pink striped tee, relatively bigger head
  anakCewek: { skin: "#f0c08e", face: "round", hair: "#2b1d13", hairStyle: "bun",
    outfit: "tee", outfitColor: "#e58bb1", outfitColor2: "#f4ead8", pants: "#5a4a78", height: 0.6, headScale: 1.3, wide: 0.92 },
  // young guy: spiky hair, plain red tee
  warga4: { skin: "#d59c62", face: "oval", hair: "#201812", hairStyle: "spiky",
    outfit: "tee", outfitColor: "#c23b2e", pants: "#37414e", height: 1.01 },
  // bapak 2: buzz cut with a jaw beard, brown shirt
  bapak2: { skin: "#bd8150", face: "square", hair: "#3a2c20", hairStyle: "buzz", facialHair: "beard",
    outfit: "shirt", outfitColor: "#6e5136", pants: "#40382e", height: 1.0, wide: 1.04 },
};
