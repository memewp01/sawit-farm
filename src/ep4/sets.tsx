// Episode 4 sets: space Earth, palm plantation, podium, rain/roots/flood, city, hot room, oil yard/shop, permit office.
import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";
import { Box, Cyl, Ground, House, Lamp, Sign, Window, Tree, PalmTree, Podium, Chainsaw, RubberBoat, AcUnit, OilBottle, Rain, EarthGlobe, Stars, Scooter, Thermometer, TokenMeter, FruitPile, PriceTag, IzinStamp, RainClouds, FloodWater, Jerrycan, AcRemote, PaperDoc, ShelfUnit } from "../engine/kit";
import { cobbles, painted, planks, sky, water, rng } from "../engine/tex";
import type { Look, V3 } from "../engine/Stage";

// ---------- looks (Ricks Clips numbers: blue-violet shadows, cream highlights, sat ~0.44) ----------
export const spaceLook = (): Look => ({
  sky: sky("#04060f", "#0a1830", "#1d3260", "#2c447c", true),
  fog: "#070d1d", fogNear: 40, fogFar: 220,
  sun: { pos: [18, 10, 14], color: "#fff2da", intensity: 2.6, shadow: 30 },
  hemi: { sky: "#5a76c9", ground: "#2a2450", intensity: 0.5 },
  ambient: 0.1, exposure: 1.15, aperture: 0.25, warm: "#ffb070", cool: "#4a55a8", vignette: 0.55, saturation: 1.1,
});
export const dayLook = (): Look => ({
  sky: sky("#2f6fd6", "#6fa6f0", "#cfe2ff", "#ffffff"),
  fog: "#b9cdf2", fogNear: 38, fogFar: 170,
  sun: { pos: [16, 15, 12], color: "#ffd9a6", intensity: 3.4, shadow: 30 },
  hemi: { sky: "#a8c8ff", ground: "#5a4a86", intensity: 1.05 },
  ambient: 0.1, exposure: 1.06, aperture: 0.35, warm: "#ffb070", cool: "#5546c8", vignette: 0.45, saturation: 1.22,
});
export const stormLook = (): Look => ({
  sky: sky("#3d4c63", "#5d708c", "#93a5bd", "#c3cede"),
  fog: "#77879c", fogNear: 30, fogFar: 130,
  sun: { pos: [-10, 16, 10], color: "#cfd8e8", intensity: 1.5, shadow: 26 },
  hemi: { sky: "#8fa3bd", ground: "#3c3a5e", intensity: 0.8 },
  ambient: 0.14, exposure: 1.05, aperture: 0.35, warm: "#d8b28a", cool: "#46539e", vignette: 0.55, saturation: 1.05,
});
export const heatLook = (): Look => ({
  sky: sky("#3d7bd6", "#7fb0e8", "#f2d9a8", "#fff3d0"),
  fog: "#e3c491", fogNear: 34, fogFar: 150,
  sun: { pos: [14, 17, 10], color: "#ffcf8f", intensity: 4.1, shadow: 30 },
  hemi: { sky: "#b8d2ff", ground: "#6a4a6e", intensity: 1.0 },
  ambient: 0.12, exposure: 1.12, aperture: 0.35, warm: "#ff9a50", cool: "#5a46b8", vignette: 0.5, saturation: 1.28,
});
export const indoorLook = (): Look => ({
  fog: "#241a12", fogNear: 15, fogFar: 46,
  sun: { pos: [4, 10, 7], color: "#ffd2a0", intensity: 1.6, shadow: 14 },
  hemi: { sky: "#ffcf96", ground: "#40304e", intensity: 0.85 },
  ambient: 0.14, exposure: 1.35, aperture: 0.5, warm: "#ffa040", cool: "#52389e", vignette: 0.7, saturation: 1.15,
});

// ---------- 1. Earth from space (globe + stars are kit pieces) ----------
export const SpaceEarth: React.FC = () => (
  <group>
    <EarthGlobe />
    <Stars count={550} radius={95} />
  </group>
);


// ---------- 2. forest -> plantation morph (aerial) ----------
export const PlantationMorph: React.FC<{ morph: number }> = ({ morph }) => {
  const cells = useMemo(() => { const r = rng(21); const a: { x: number; z: number; d: number; rot: number }[] = [];
    for (let ix = 0; ix < 6; ix++) for (let iz = 0; iz < 5; iz++) a.push({ x: (ix - 2.5) * 4.6 + (r() - 0.5) * 0.8, z: (iz - 2) * 4.6 + (r() - 0.5) * 0.8, d: r() * 0.55, rot: r() * 6.28 });
    return a; }, []);
  return (
    <group>
      <Ground map={painted("#5d7a35", [26, 26], 500)} size={90} />
      {cells.map((c, i) => { // dirt patch fades in under each palm
        const k = Math.min(1, Math.max(0, morph * 1.5 - c.d));
        return <Box key={"d" + i} size={[3.4, 0.04, 3.4]} pos={[c.x, 0.02, c.z]} color="#8a6a42" />; })}
      {cells.map((c, i) => {
        const k = Math.min(1, Math.max(0, morph * 1.5 - c.d));
        const ts = Math.max(0.001, 1 - k), ps = Math.max(0.001, k);
        return (
          <group key={i}>
            {ts > 0.02 ? <Tree pos={[c.x, 0, c.z]} s={0.95 * ts} rotY={c.rot} /> : null}
            {ps > 0.02 ? <PalmTree pos={[c.x, 0, c.z]} s={0.8 * ps} rotY={c.rot} /> : null}
          </group>
        );
      })}
    </group>
  );
};

// ---------- 3. press-conference podium + big green check sign ----------
const checkTex = () => {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 640;
  const g = c.getContext("2d")!;
  g.fillStyle = "#1d7a35"; g.fillRect(0, 0, 1024, 640);
  g.strokeStyle = "#f4f1e2"; g.lineWidth = 18; g.strokeRect(24, 24, 976, 592);
  g.strokeStyle = "#ffffff"; g.lineWidth = 64; g.lineCap = "round"; g.lineJoin = "round";
  g.beginPath(); g.moveTo(330, 235); g.lineTo(465, 360); g.lineTo(720, 110); g.stroke();
  g.fillStyle = "#ffffff"; g.font = "900 118px Arial"; g.textAlign = "center";
  g.fillText("SAMA-SAMA", 512, 500); g.fillText("IJO", 512, 612);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};
export const PodiumSet: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const tex = useMemo(checkTex, []);
  return (
    <group>
      <Ground map={painted("#7a4a52", [18, 18], 500)} size={70} />
      <Box size={[26, 5.6, 0.4]} pos={[0, 2.8, -6]} map={painted("#33415e", [8, 2], 400)} />
      <Box size={[16, 0.35, 9]} pos={[0, 0.17, -1]} map={painted("#8c2f39", [8, 4], 300)} />
      <mesh position={[-4.3, 2.9, -5.7]} castShadow><boxGeometry args={[5.2, 3.25, 0.14]} /><meshStandardMaterial map={tex} roughness={0.85} /></mesh>
      {[-9.5, 9.5].map((x, i) => (
        <group key={i} position={[x, 0, -5.4]}>
          <Cyl r={0.05} h={5.4} pos={[0, 2.7, 0]} color="#c9ccd4" />
          <Box size={[1.5, 0.55, 0.04]} pos={[0.75, 4.9, 0]} color="#c2262e" />
          <Box size={[1.5, 0.55, 0.04]} pos={[0.75, 4.34, 0]} color="#f2f0e8" />
        </group>
      ))}
      {/* podium scaled down + a riser for the official, so he reads as a full person
          (head + shoulders + torso) behind the lectern instead of a floating head */}
      <group position={[0.8, 0.35, -1.6]} scale={[0.85, 0.85, 0.85]}><Podium pos={[0, 0, 0]} lines={["PEJABAT"]} /></group>
      <Box size={[1.5, 0.31, 1.1]} pos={[0.8, 0.5, -2.1]} color="#4a3423" />
      {children}
    </group>
  );
};

// ---------- 4. rainy plantation with runoff ----------
export const RainPlantation: React.FC<{ runoff: number }> = ({ runoff }) => (
  <group>
    <Ground map={painted("#4d6330", [24, 24], 500)} size={90} />
    {Array.from({ length: 14 }).map((_, i) => (
      <PalmTree key={i} pos={[(i % 7 - 3) * 4.4, 0, -4 - Math.floor(i / 7) * 5.5]} s={0.95} rotY={i * 1.3} />
    ))}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06 + runoff * 0.12, 3]} receiveShadow>
      <planeGeometry args={[46, 20]} /><meshStandardMaterial map={water("#33526b", [10, 4])} transparent opacity={0.55 + runoff * 0.3} roughness={0.25} />
    </mesh>
    <RainClouds y={10.5} spread={36} n={6} />
    {[-9, -3, 3, 9].map((x, i) => (
      <Box key={i} size={[1.1, 0.05, 13]} pos={[x, 0.1 + runoff * 0.1, 1]} color="#4d6b78" />
    ))}
    <Rain count={1900} area={[52, 22, 44]} center={[0, 0, -2]} speed={3.0} />
  </group>
);

// ---------- 5. root cross-section (side view, soil block) ----------
export const RootsSection: React.FC<{ t: number; children?: React.ReactNode }> = ({ children }) => (
  <group>
    {/* NOTE: no ground plane here — a horizontal plane would hide the cutaway face from any camera above it */}
    {/* soil block with a cutaway recess in the middle: grass slab on top, soil blocks left/right, dark back panel */}
    <Box size={[30, 0.5, 12]} pos={[0, 0.72, -2]} color="#4e7d33" />
    <Box size={[10.8, 1.9, 12]} pos={[-7.9, -0.02, -2]} color="#5d4630" />
    <Box size={[10.8, 1.9, 12]} pos={[7.9, -0.02, -2]} color="#5d4630" />
    <Box size={[5.0, 1.9, 0.4]} pos={[0, -0.02, 0.4]} color="#6a5136" />
    <Box size={[5.0, 0.25, 3.4]} pos={[0, -0.85, 2.1]} color="#6a5136" />
    {/* palm side: shallow fibrous roots fanning out just under the surface, inside the recess */}
    {[0, 1, 2, 3, 4].map((i) => {
      const a2 = -0.9 + i * 0.45;
      return <Cyl key={"pr" + i} r={0.045} r2={0.02} h={1.7} pos={[-1.3 + Math.sin(a2) * 0.7, 0.62, 2.1]} rot={[0.25, 0, a2]} color="#b08d55" />;
    })}
    {/* forest side: one deep taproot going right down */}
    <Cyl r={0.09} r2={0.03} h={1.85} pos={[1.4, 0.02, 2.1]} color="#8a5f36" />
    {[0, 1, 2].map((i) => <Cyl key={"fr" + i} r={0.04} r2={0.015} h={0.8} pos={[1.4 + (i - 1) * 0.3, -0.45, 2.1]} rot={[0.2, 0, (i - 1) * 0.5]} color="#8a5f36" />)}
    {/* rainwater sheeting through the recess (nothing absorbs it) */}
    <Box size={[4.9, 0.55, 0.12]} pos={[0, -0.5, 2.75]} color="#5b84a8" />
    {[0, 1, 2, 3].map((i) => <Box key={"ws" + i} size={[1.1, 0.06, 0.05]} pos={[-1.8 + i * 1.2, -0.32 - (i % 2) * 0.22, 2.83]} color="#cfe2ee" />)}
    {/* surface runoff streams on top */}
    {[0, 1].map((i) => <Box key={"sr" + i} size={[7.5, 0.05, 0.8]} pos={[-1.5 + i * 3.2, 0.99, 1.8]} color="#5b84a8" />)}
    <PalmTree pos={[-1.9, 0.95, -3.5]} s={0.95} />
    <Tree pos={[2.0, 0.95, -3.8]} s={1.05} />
    <Tree pos={[6.4, 0.95, -5]} s={0.9} canopy="#256b2c" />
    <RainClouds y={10.5} spread={26} n={6} />
    <Rain count={1300} area={[36, 15, 30]} center={[0, 6, -2]} speed={2.7} />
    {children}
  </group>
);

// ---------- 6/14. flooded village / street ----------
export const FloodVillage: React.FC<{ waterY: number; rain?: boolean; children?: React.ReactNode }> = ({ waterY, rain = true, children }) => (
  <group>
    <Ground map={cobbles("#6a6258", [30, 30])} size={110} />
    {[[-11, -9], [-4, -11], [4, -10], [11, -8], [-8, -16], [7, -17]].map(([x, z], i) => (
      <House key={i} pos={[x, 0, z]} seed={i + 31} brick={["#9b4a35", "#8a5a3c", "#a3533b", "#7d6a46"][i % 4]} h={9.5} lit={0.15} />
    ))}
    <FloodWater y={waterY} w={110} d={80} />
    <Box size={[1.6, 0.18, 0.9]} pos={[-5.5, waterY + 0.12, 2.5]} rot={[0, 0.5, 0.06]} color="#7a4a26" />
    <Box size={[0.9, 0.5, 0.9]} pos={[6.5, waterY + 0.1, 4]} rot={[0.2, 0.8, 0]} color="#b8524a" />
    {rain ? <Rain count={1500} area={[50, 20, 40]} center={[0, 0, -4]} speed={2.8} /> : null}
    {children}
  </group>
);

// ---------- 7. official blames the rain ----------
export const BlameSet: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <group>
    <Ground map={cobbles("#5f5a52", [24, 24])} size={80} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 2]} receiveShadow>
      <planeGeometry args={[60, 40]} /><meshStandardMaterial map={water("#3d4f63", [12, 8])} transparent opacity={0.5} roughness={0.2} />
    </mesh>
    <group position={[0, 0, -2]} scale={[0.85, 0.85, 0.85]}><Podium pos={[0, 0, 0]} lines={["PEJABAT"]} /></group>
    <Box size={[1.7, 0.45, 1.1]} pos={[0, 0.225, -2.5]} color="#39434c" />
    <Sign lines={["HUJAN TERLALU", "SEMANGAT"]} pos={[0.2, 3.0, -4.8]} w={3.2} h={1.25} bg="#8c2f39" fg="#ffffff" />
    <Box size={[0.14, 3.0, 0.14]} pos={[-1.2, 1.5, -4.8]} color="#3a2416" />
    <Box size={[0.14, 3.0, 0.14]} pos={[1.6, 1.5, -4.8]} color="#3a2416" />
    <Rain count={1700} area={[46, 20, 36]} center={[0, 0, -2]} speed={3.0} />
    <RainClouds y={10} spread={32} n={6} />
    {children}
  </group>
);

// ---------- 8. forest edge (orangutan leaves) ----------
export const ForestEdge: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <group>
    <Ground map={painted("#55702f", [24, 24], 600)} size={100} />
    {[-13, -9.5, -6, -2.5, 1, 4.5, 8, 12].map((x, i) => <Tree key={i} pos={[x, 0, -9 - (i % 3) * 2.5]} s={1.05 + (i % 4) * 0.14} rotY={i * 1.7} canopy={["#2e7a34", "#357f2e", "#2a6e3e"][i % 3]} />)}
    {[-11, -4, 3, 10].map((x, i) => <Tree key={"b" + i} pos={[x, 0, -16]} s={1.4} rotY={i * 2.3} />)}
    <Cyl r={0.32} h={3.4} pos={[5.5, 0.32, -2]} rot={[0, 0.4, Math.PI / 2]} color="#6a4526" />
    {[8.5, 10.5].map((x, i) => <Cyl key={"st" + i} r={0.42} r2={0.5} h={0.55} pos={[x, 0.27, -3.5 - i]} color="#8a6a42" />)}
    {children}
  </group>
);

// ---------- 9. city: kontrakan + scooter ----------
export const CitySet: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <group>
    <Ground map={cobbles("#7a7268", [26, 26])} size={100} />
    {[-12, -6, 6.5, 12.5].map((x, i) => <House key={i} pos={[x, 0, -13]} seed={i + 60} brick={["#9b4a35", "#8a5a3c", "#7d6a46", "#a3533b"][i % 4]} h={10.5} lit={0.2} />)}
    {/* kontrakan front */}
    <Box size={[5.4, 3.1, 0.35]} pos={[-3.4, 1.55, -6.5]} map={painted("#c9b18a", [3, 1], 400)} />
    <Box size={[5.8, 0.25, 0.6]} pos={[-3.4, 3.2, -6.5]} color="#7a3a2c" />
    <Box size={[1.05, 2.1, 0.12]} pos={[-4.6, 1.05, -6.28]} color="#4a3220" />
    <Window w={1.3} h={1.1} pos={[-2.2, 1.9, -6.28]} lit={false} frame="#4a3220" />
    <Sign lines={["KONTRAKAN", "Rp750RB / BLN"]} pos={[-3.4, 2.75, -6.24]} w={2.6} h={0.8} bg="#27407a" fg="#ffffff" />
    {/* contract desk */}
    <Box size={[1.9, 0.1, 0.95]} pos={[1.8, 0.92, -3.4]} map={planks("#6b4022", [1, 1])} />
    <Box size={[0.12, 0.92, 0.8]} pos={[1.05, 0.46, -3.4]} color="#3a2416" />
    <Box size={[0.12, 0.92, 0.8]} pos={[2.55, 0.46, -3.4]} color="#3a2416" />
    <PaperDoc pos={[1.55, 0.98, -3.35]} rotY={0.15} title="SURAT KONTRAK" />
    <Sign lines={["SURAT", "KONTRAK"]} pos={[2.6, 0.99, -3.3]} w={0.62} h={0.5} bg="#f3ecd8" fg="#333333" />
    {/* scooter at 0.8 scale: a real bike next to its rider, not a monument beside a mini figure */}
    <group position={[2.9, 0, -0.3]} rotation={[0, -1.1, 0]} scale={[0.8, 0.8, 0.8]}><Scooter pos={[0, 0, 0]} /></group>
    {[-16, -9, 9, 16].map((x, i) => <Lamp key={i} pos={[x, 0, 4.5]} on={false} />)}
    {children}
  </group>
);

// ---------- 10. hot room: AC + thermometer + token meter ----------
export const HotRoom: React.FC<{ heat: number; children?: React.ReactNode }> = ({ heat, children }) => (
  <group>
    <Ground map={planks("#7a5a38", [5, 5])} size={40} />
    <Box size={[20, 6.5, 0.4]} pos={[0, 3.25, -5]} map={painted("#d9b98c", [6, 2], 500)} />
    <Box size={[0.4, 6.5, 16]} pos={[-9, 3.25, 0]} map={painted("#cbb086", [4, 2], 500)} />
    <Window w={2.6} h={2.2} pos={[-4.5, 3.4, -4.75]} lit frame="#6a4a2c" panes={[2, 2]} />
    <mesh position={[-4.5, 3.4, -4.9]}><planeGeometry args={[2.6, 2.2]} /><meshBasicMaterial color="#ffd76a" transparent opacity={0.35 + heat * 0.3} /></mesh>
    <group position={[1.8, 3.6, -4.7]} scale={[0.75, 0.75, 0.75]}><AcUnit pos={[0, 0, 0]} on /></group>
    {/* a WALL thermometer at wall-thermometer scale, hung at head height — not a floor tower */}
    <group position={[-5.4, 1.3, -4.55]} scale={[0.36, 0.36, 0.36]}><Thermometer pos={[0, 0, 0]} heat={heat} /></group>
    <group position={[5.9, 1.9, -4.6]} scale={[0.6, 0.6, 0.6]}><TokenMeter pos={[0, 0, 0]} /></group>
    <Box size={[2.6, 0.12, 1.1]} pos={[2.2, 0.75, -1.6]} map={planks("#6b4022", [1, 1])} />
    <Box size={[0.14, 0.75, 0.9]} pos={[1.2, 0.37, -1.6]} color="#3a2416" />
    <Box size={[0.14, 0.75, 0.9]} pos={[3.2, 0.37, -1.6]} color="#3a2416" />
    <AcRemote pos={[2.95, 0.82, -1.35]} rotY={0.5} />
    {children}
  </group>
);

// ---------- 11. oil yard: fruit piles -> bottles ----------
export const OilYard: React.FC<{ bottles: number }> = ({ bottles }) => (
  <group>
    <Ground map={painted("#9a7c4e", [20, 20], 500)} size={80} />
    <PalmTree pos={[-8, 0, -8]} s={1.1} /><PalmTree pos={[8.5, 0, -9]} s={1.0} rotY={2} />
    <FruitPile pos={[-4.5, 0, -2.5]} n={16} /><FruitPile pos={[0.8, 0, -0.8]} n={12} /><FruitPile pos={[-6.6, 0, -3.6]} n={10} />
    <Box size={[9.5, 0.14, 1.1]} pos={[3.4, 0.5, -2.6]} map={planks("#6b4022", [3, 1])} />
    <Box size={[0.16, 0.5, 0.9]} pos={[-0.9, 0.25, -2.6]} color="#3a2416" />
    <Box size={[0.16, 0.5, 0.9]} pos={[7.7, 0.25, -2.6]} color="#3a2416" />
    {Array.from({ length: 8 }).map((_, i) => (i < bottles ? <OilBottle key={i} pos={[0.1 + i * 0.95, 0.57, -2.6]} s={0.8} /> : null))}
    <Jerrycan pos={[7.7, 0, -1.1]} rotY={-0.4} s={0.9} />
    <Jerrycan pos={[-1.9, 0, -0.5]} rotY={0.7} s={0.9} color="#c2262e" />
    <Sign lines={["MINYAK", "MELIMPAH"]} pos={[3.4, 2.6, -4.6]} w={3.2} h={1.1} bg="#b8860b" fg="#ffffff" />
    <Box size={[0.14, 1.6, 0.14]} pos={[2.1, 0.8, -4.6]} color="#3a2416" />
    <Box size={[0.14, 1.6, 0.14]} pos={[4.7, 0.8, -4.6]} color="#3a2416" />
  </group>
);

// ---------- 12. shop shelf + spiking price tag ----------
export const ShopShelf: React.FC<{ price: number; children?: React.ReactNode }> = ({ price, children }) => (
  <group>
    <Ground map={planks("#6e4a2a", [6, 6])} size={44} />
    <Box size={[22, 7, 0.4]} pos={[0, 3.5, -6]} map={painted("#a8895e", [7, 2], 500)} />
    <group position={[0, 0, -5.2]} scale={[1, 0.85, 1]}><ShelfUnit pos={[0, 0, 0]} w={11} /></group>
    <Box size={[0.18, 3.0, 0.95]} pos={[-2.9, 1.5, -5.2]} color="#3a2416" />
    <Box size={[0.18, 3.0, 0.95]} pos={[2.9, 1.5, -5.2]} color="#3a2416" />
    <Jerrycan pos={[4.9, 0, -3.3]} rotY={-0.3} s={0.9} />
    <OilBottle pos={[-4.4, 1.0, -5.2]} s={0.8} rotY={0.2} />
    <group position={[4.3, 1.14, -5.15]} rotation={[0, 0, 1.35]}><OilBottle pos={[0, 0, 0]} s={0.8} /></group>
    <Sign lines={["MINYAK GORENG"]} pos={[0, 4.35, -5.7]} w={4.4} h={0.85} bg="#27407a" fg="#ffffff" />
    <PriceTag pos={[2.2, 2.5, -4.4]} price={price} />
    {children}
  </group>
);

// ---------- 13. permit office: stamp first, chainsaw after ----------
export const IzinOffice: React.FC<{ t: number; children?: React.ReactNode }> = ({ t, children }) => (
  <group>
    <Ground map={planks("#5f4126", [6, 6])} size={44} />
    <Box size={[22, 7, 0.4]} pos={[0, 3.5, -6]} map={painted("#b59a72", [7, 2], 500)} />
    <Window w={3.4} h={2.6} pos={[4.6, 3.2, -5.75]} lit={false} frame="#5a4028" panes={[2, 2]} />
    <Tree pos={[7.5, 0, -11]} s={1.5} />
    <Tree pos={[1.5, 0, -13]} s={1.25} rotY={2} />
    {/* desk */}
    <Box size={[4.6, 0.16, 2.2]} pos={[0, 1.02, -1.6]} map={planks("#6b4022", [2, 1])} />
    <Box size={[0.18, 1.0, 1.9]} pos={[-2.1, 0.5, -1.6]} color="#3a2416" />
    <Box size={[0.18, 1.0, 1.9]} pos={[2.1, 0.5, -1.6]} color="#3a2416" />
    <IzinStamp pos={[-0.7, 1.11, -1.5]} at={1.9} />
    <group position={[1.2, 1.1, -1.5]} rotation={[0, -0.5, 0]} scale={[0.8, 0.8, 0.8]}><Chainsaw pos={[0, 0, 0]} on={t > 2.6} /></group>
    <Sign lines={["DINAS", "PERIZINAN"]} pos={[-2.2, 3.4, -5.7]} w={2.6} h={0.95} bg="#20242e" fg="#e8c45a" />
    {children}
  </group>
);

// ---------- 15. closing: planet sawit ----------
export const PlanetSawit: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <group>
    <Ground map={cobbles("#6a6258", [26, 26])} size={100} />
    {[[-11, -10], [11, -9], [-7, -15], [6, -16]].map(([x, z], i) => (
      <House key={i} pos={[x, 0, z]} seed={i + 90} brick={["#9b4a35", "#8a5a3c", "#7d6a46"][i % 3]} h={9.5} lit={0.25} />
    ))}
    <PalmTree pos={[-5.5, 0.4, -7]} s={1.05} /><PalmTree pos={[6, 0.4, -6]} s={0.95} rotY={1.4} />
    <FloodWater y={0.55} w={100} d={70} />
    <Sign lines={["PLANET SAWIT"]} pos={[-1.8, 3.1, -5.5]} w={5.2} h={1.15} bg="#1d7a35" fg="#ffffff" />
    <Box size={[0.16, 2.6, 0.16]} pos={[-4.0, 1.3, -5.5]} color="#3a2416" />
    <Box size={[0.16, 2.6, 0.16]} pos={[0.4, 1.3, -5.5]} color="#3a2416" />
    {children}
  </group>
);
export { RubberBoat, OilBottle };
