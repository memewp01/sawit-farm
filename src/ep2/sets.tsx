// Episode 2 sets: the apothecary (hero, layout LOCKED per SHOTPLAN), an Egyptian tomb,
// the port, the fake-mummy drying yard, and the gallows at dusk.
import React from "react";
import { Box, Cyl, Ground, Lamp, Roof, Window, Fire, Sign } from "../engine/kit";
import { bricks, painted, planks, sky, wallpaper, water } from "../engine/tex";
import type { Look, V3 } from "../engine/Stage";

// ---------- looks ----------
export const apothecaryLook = (): Look => ({
  fog: "#2a180c", fogNear: 14, fogFar: 42,
  sun: { pos: [5, 9, 7], color: "#ffcf9a", intensity: 1.25, shadow: 12 },
  hemi: { sky: "#ffc080", ground: "#4a2f3a", intensity: 0.85 },
  ambient: 0.12, exposure: 1.45, aperture: 0.5, warm: "#ffa040", cool: "#5a2a8a", vignette: 0.7, saturation: 1.2,
});

export const apothecaryCoolLook = (): Look => ({
  ...apothecaryLook(), fog: "#141824", exposure: 1.15, aperture: 0.45,
  sun: { pos: [5, 9, 7], color: "#b9c8ff", intensity: 0.9, shadow: 12 },
  hemi: { sky: "#8aa0d8", ground: "#2a2f4a", intensity: 0.7 },
  warm: "#c98a5a", cool: "#4a5fd0", saturation: 1.05,
});

export const tombLook = (): Look => ({
  sky: sky("#7a4a1e", "#c98a3a", "#f2d194", "#ffffff"),
  fog: "#3a2410", fogNear: 16, fogFar: 55,
  sun: { pos: [8, 14, 10], color: "#ffd9a0", intensity: 2.0, shadow: 16 },
  hemi: { sky: "#e8b070", ground: "#4a3423", intensity: 0.65 },
  ambient: 0.1, exposure: 1.35, aperture: 0.5, warm: "#ffb060", cool: "#4a3a7a", vignette: 0.7, saturation: 1.15,
});

export const portLook = (): Look => ({
  sky: sky("#2f6fd6", "#6fa6f0", "#cfe2ff", "#ffffff"),
  fog: "#b9cdf2", fogNear: 35, fogFar: 160,
  sun: { pos: [16, 15, 12], color: "#ffd2a0", intensity: 3.4, shadow: 28 },
  hemi: { sky: "#a8c8ff", ground: "#7a4a8a", intensity: 1.05 },
  ambient: 0.1, exposure: 1.08, aperture: 0.4, warm: "#ffb070", cool: "#5a3fc8", vignette: 0.45, saturation: 1.25,
});

export const yardLook = (): Look => ({
  sky: sky("#3a7ad0", "#7ab0e8", "#dceeff", "#ffffff"),
  fog: "#c8d4e2", fogNear: 30, fogFar: 130,
  sun: { pos: [10, 20, 8], color: "#ffe2b0", intensity: 3.9, shadow: 24 },
  hemi: { sky: "#bcd6ff", ground: "#8a6a4a", intensity: 1.1 },
  ambient: 0.12, exposure: 1.12, aperture: 0.4, warm: "#ffb060", cool: "#5a4fc8", vignette: 0.4, saturation: 1.22,
});

export const duskLook = (): Look => ({
  sky: sky("#241a4e", "#7a3560", "#f28a4a", "#ffd2a0", true),
  fog: "#4a2a4e", fogNear: 20, fogFar: 90,
  sun: { pos: [-14, 7, 10], color: "#ff9a5a", intensity: 1.5, shadow: 22 },
  hemi: { sky: "#8a6ab0", ground: "#2e2438", intensity: 0.6 },
  ambient: 0.1, exposure: 1.25, aperture: 0.45, warm: "#ff9a50", cool: "#4a3fb0", vignette: 0.65, saturation: 1.15,
});

// ---------- shared props ----------
// A wrapped mummy lying down, cartoon-clean: pale bandage body + head, darker bandage stripes.
export const MummyProp: React.FC<{ pos: V3; rotY?: number; scale?: number }> = ({ pos, rotY = 0, scale = 1 }) => (
  <group position={pos} rotation={[0, rotY, 0]} scale={scale}>
    <Cyl r={0.27} h={1.75} pos={[-0.12, 0, 0]} rot={[0, 0, Math.PI / 2]} color="#d9cdb2" rough={1} />
    <mesh position={[1.0, 0.02, 0]} castShadow receiveShadow>
      <sphereGeometry args={[0.25, 18, 14]} />
      <meshStandardMaterial color="#d9cdb2" roughness={1} />
    </mesh>
    {[-0.75, -0.35, 0.05, 0.45].map((x) => (
      <Cyl key={x} r={0.285} h={0.09} pos={[x, 0, 0]} rot={[0, 0, Math.PI / 2]} color="#bfae87" rough={1} />
    ))}
    <Cyl r={0.26} h={0.09} pos={[1.0, 0.02, 0]} rot={[Math.PI / 2, 0, 0]} color="#bfae87" rough={1} />
  </group>
);

// Open stone sarcophagus / slab the mummy lies on
export const Slab: React.FC<{ pos: V3; fancy?: boolean }> = ({ pos, fancy = false }) => (
  <group position={pos}>
    <Box size={[3.0, 0.35, 1.25]} pos={[0, 0.45, 0]} color={fancy ? "#6e5636" : "#9a8a76"} />
    <Box size={[3.2, 0.18, 1.45]} pos={[0, 0.68, 0]} color={fancy ? "#8a6a3e" : "#87765f"} />
    <Box size={[0.35, 0.3, 1.1]} pos={[-1.3, 0.15, 0]} color={fancy ? "#54401f" : "#776854"} />
    <Box size={[0.35, 0.3, 1.1]} pos={[1.3, 0.15, 0]} color={fancy ? "#54401f" : "#776854"} />
    {fancy ? <Sign lines={["3000 YEARS", "₤₤₤"]} pos={[0, 0.45, 0.64]} w={1.5} h={0.34} bg="#2a1c10" fg="#f2c64b" /> : null}
  </group>
);

// ---------- 1. the apothecary (LOCKED: counter centre, shelves+jars back wall, MUMMIA jar counter-right, mortar counter-left, window right, door left) ----------
export const Apothecary: React.FC<{ emptyShelves?: boolean; children?: React.ReactNode }> = ({ emptyShelves = false, children }) => (
  <group>
    <Ground map={planks("#6b4326", [6, 6])} size={40} />
    {/* back + side walls */}
    <Box size={[16, 6.5, 0.4]} pos={[0, 3.25, -4]} map={wallpaper("#5d4030", "#6e4c38", [6, 2])} />
    <Box size={[0.4, 6.5, 14]} pos={[-8, 3.25, 1]} map={wallpaper("#5d4030", "#6e4c38", [5, 2])} />
    <Box size={[0.4, 6.5, 14]} pos={[8, 3.25, 1]} map={wallpaper("#5d4030", "#6e4c38", [5, 2])} />
    <Box size={[16, 0.4, 14]} pos={[0, 6.6, 1]} map={planks("#3a2212", [6, 4])} />
    {/* door, left on the back wall */}
    <Box size={[1.3, 2.7, 0.18]} pos={[-6.4, 1.35, -3.75]} color="#3a2414" />
    <Box size={[1.5, 0.18, 0.24]} pos={[-6.4, 2.85, -3.75]} color="#241708" />
    {/* warm window, right on the back wall */}
    <Window w={2.2} h={2.6} pos={[6.2, 3.1, -3.78]} lit panes={[3, 3]} frame="#3a2212" />
    {/* shelves with jars on the back wall */}
    {[2.7, 3.7, 4.7].map((y) => <Box key={"sh" + y} size={[7.6, 0.1, 0.55]} pos={[-1.6, y, -3.65]} color="#2a170b" />)}
    {emptyShelves
      ? [-3.5, 0.5].map((x, i) => <Cyl key={"ej" + i} r={0.14} h={0.42} pos={[x, 2.95, -3.62]} color="#7a6a55" rough={0.4} />)
      : Array.from({ length: 30 }).map((_, i) => (
          <Cyl key={"j" + i} r={0.13 + (i % 3) * 0.03} h={0.36 + (i % 4) * 0.07} pos={[-5.1 + (i % 10) * 0.76, [2.7, 3.7, 4.7][Math.floor(i / 10)] + 0.26, -3.62]} color={["#2f6b3a", "#7a3a1a", "#c9a227", "#3a5a7a", "#6e2f4e"][i % 5]} rough={0.35} />
        ))}
    {/* the counter, centre */}
    <Box size={[6.4, 1.02, 1.15]} pos={[0, 0.51, -0.8]} map={planks("#5a3018", [3, 1])} />
    <Box size={[6.7, 0.12, 1.45]} pos={[0, 1.08, -0.8]} color="#2a170b" />
    {/* mortar, counter LEFT */}
    <Cyl r={0.3} r2={0.2} h={0.32} pos={[-2.2, 1.30, -0.8]} color="#3c3c44" rough={0.5} />
    <Cyl r={0.055} h={0.55} pos={[-2.05, 1.52, -0.75]} rot={[0, 0, 0.7]} color="#8a8a96" rough={0.4} />
    {/* small jars + a cup on the counter */}
    <Cyl r={0.11} h={0.3} pos={[-1.2, 1.29, -0.95]} color="#2f6b3a" rough={0.35} />
    <Cyl r={0.09} h={0.24} pos={[0.9, 1.26, -0.65]} color="#c9a227" rough={0.35} />
    {/* THE big jar, counter RIGHT, with its in-world label */}
    <Cyl r={0.36} h={0.98} pos={[2.2, 1.63, -0.8]} color="#8a5a30" rough={0.35} />
    <Cyl r={0.3} h={0.12} pos={[2.2, 2.18, -0.8]} color="#4a2c14" rough={0.5} />
    <Sign lines={["MUMMIA"]} pos={[2.2, 1.63, -0.42]} w={0.78} h={0.4} bg="#f3e7c4" fg="#4a2410" />
    {/* hanging lamp */}
    <group position={[0, 5.4, 0.5]}>
      <Cyl r={0.02} h={1.4} pos={[0, 0.7, 0]} color="#111" />
      <mesh><sphereGeometry args={[0.34, 16, 12]} /><meshStandardMaterial color="#ffd27a" emissive="#ffb347" emissiveIntensity={3} /></mesh>
      <pointLight intensity={26} distance={13} decay={2} color="#ffb35c" />
    </group>
    {children}
  </group>
);

// ---------- 2. Egyptian tomb ----------
export const EgyptTomb: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <group>
    <Ground map={painted("#c2a06a", [8, 8])} size={60} />
    {/* back wall with a bright doorway gap (desert + pyramid behind it) */}
    <Box size={[11, 6, 0.5]} pos={[-4.5, 3, -5]} map={bricks("#b08d55", [3, 2], "#8a6a3e")} />
    <Box size={[5, 6, 0.5]} pos={[7.5, 3, -5]} map={bricks("#b08d55", [3, 2], "#8a6a3e")} />
    <Box size={[4, 1.6, 0.5]} pos={[3.5, 5.2, -5]} map={bricks("#b08d55", [3, 2], "#8a6a3e")} />
    <Box size={[0.5, 6, 12]} pos={[-10, 3, 0]} map={bricks("#b08d55", [3, 2], "#8a6a3e")} />
    <Box size={[0.5, 6, 12]} pos={[10, 3, 0]} map={bricks("#b08d55", [3, 2], "#8a6a3e")} />
    {/* through the doorway: sand, sky glow and a pyramid */}
    <mesh position={[3.5, 2.2, -5.4]}><planeGeometry args={[4, 4.4]} /><meshStandardMaterial color="#ffe9b8" emissive="#ffca70" emissiveIntensity={1.1} /></mesh>
    <mesh position={[3.5, 1.5, -5.35]} rotation={[0, Math.PI / 4, 0]}>
      <coneGeometry args={[1.5, 2.2, 4]} />
      <meshStandardMaterial color="#d9b878" roughness={1} />
    </mesh>
    {/* sarcophagus slab, centre */}
    <Slab pos={[0, 0, -1.6]} />
    {/* torches on both sides */}
    {[-3.4, 3.4].map((x) => (
      <group key={"t" + x}>
        <Cyl r={0.06} h={2.4} pos={[x, 1.2, -3.4]} color="#4a2c14" />
        <Fire pos={[x, 2.5, -3.4]} scale={0.9} light={9} />
      </group>
    ))}
    {/* fallen blocks + pots */}
    <Box size={[0.9, 0.7, 0.8]} pos={[-3.8, 0.35, -0.6]} rot={[0, 0.5, 0]} color="#a08055" />
    <Box size={[0.6, 0.5, 0.6]} pos={[4.3, 0.25, 0.4]} rot={[0, -0.3, 0]} color="#a08055" />
    <Cyl r={0.28} r2={0.2} h={0.7} pos={[2.9, 0.35, -3.2]} color="#8a5a30" rough={0.6} />
    <Cyl r={0.22} r2={0.16} h={0.55} pos={[-2.7, 0.27, -3.1]} color="#6e4630" rough={0.6} />
    {children}
  </group>
);

// ---------- 3. the port ----------
export const Port: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <group>
    {/* sea behind the dock */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, -20]} receiveShadow>
      <planeGeometry args={[90, 30]} />
      <meshStandardMaterial map={water("#2b5d7a", [10, 3])} roughness={0.7} />
    </mesh>
    {/* the dock */}
    <Ground map={planks("#7a5a36", [8, 8])} size={44} pos={[0, 0, 13]} />
    <Box size={[70, 0.5, 1.2]} pos={[0, -0.2, -8.4]} color="#5a4023" />
    {/* the ship */}
    <group position={[-2.5, 0, -11.5]}>
      <Box size={[9, 1.7, 2.4]} pos={[0, 1.15, 0]} map={planks("#4a2c17", [3, 1])} />
      <Box size={[9.4, 0.25, 2.7]} pos={[0, 2.1, 0]} color="#2e1a0c" />
      <Box size={[1.8, 1.1, 2.0]} pos={[-3.6, 2.7, 0]} map={planks("#5a3a20", [1, 1])} />
      {[0.5, 3.4].map((x) => (
        <group key={"m" + x}>
          <Cyl r={0.09} h={8.5} pos={[x, 6.2, 0]} color="#3a2412" />
          <Box size={[2.6, 3.4, 0.07]} pos={[x, 6.6, 0.12]} color="#f0e8d8" />
          <Box size={[2.0, 2.4, 0.07]} pos={[x, 3.9, 0.12]} color="#e6dcc6" />
        </group>
      ))}
      <Lamp pos={[4.2, 2.2, 0]} on={false} />
    </group>
    {/* crates on the dock, one of them coffin-shaped */}
    <Box size={[1.3, 1.3, 1.3]} pos={[4.6, 0.65, -1.8]} map={planks("#8a5a30", [1, 1])} />
    <Box size={[1.1, 1.1, 1.1]} pos={[4.5, 1.85, -1.85]} map={planks("#96683a", [1, 1])} />
    <Box size={[1.2, 1.2, 1.2]} pos={[6.3, 0.6, -1.2]} map={planks("#7c4f28", [1, 1])} />
    <group position={[-4.4, 0, -0.9]} rotation={[0, 0.25, 0]}>
      <Box size={[2.9, 0.75, 1.15]} pos={[0, 0.38, 0]} map={planks("#6e4525", [2, 1])} />
      <Roof w={2.9} d={1.15} h={0.32} pos={[0, 0.75, 0]} over={0.06} map={planks("#5d3a1e", [2, 1])} />
      <Sign lines={["EGYPT"]} pos={[0, 0.42, 0.6]} w={1.3} h={0.4} bg="#2a1c10" fg="#f3e7c4" />
    </group>
    <Lamp pos={[7.6, 0, 1.8]} on={false} />
    {children}
  </group>
);

// ---------- 4. the drying yard ----------
export const DryingYard: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <group>
    <Ground map={painted("#b59a68", [8, 8])} size={60} />
    {/* back fence */}
    <Box size={[26, 2.6, 0.25]} pos={[0, 1.3, -5]} map={planks("#8a6a42", [6, 1], true)} />
    <Box size={[26, 0.25, 0.35]} pos={[0, 2.7, -5]} color="#6e5230" />
    {/* drying racks: slabs on legs, mummies lying in the sun */}
    <Slab pos={[-3.2, 0, -1.8]} />
    <MummyProp pos={[-3.2, 0.86, -1.8]} />
    <Slab pos={[2.8, 0, -2.4]} />
    <MummyProp pos={[2.8, 0.86, -2.4]} rotY={0.15} />
    {/* herb sacks */}
    {[[5.6, 0.5], [6.3, -0.6], [-6.1, -0.9]].map(([x, z], i) => (
      <group key={"s" + i} position={[x, 0, z]}>
        <Cyl r={0.42} r2={0.5} h={0.85} pos={[0, 0.42, 0]} color={i === 1 ? "#5d7040" : "#9a7c4e"} rough={1} />
        <Cyl r={0.2} h={0.18} pos={[0, 0.92, 0]} color="#6e5636" rough={1} />
      </group>
    ))}
    {/* tar pot over a small fire */}
    <Cyl r={0.45} r2={0.36} h={0.65} pos={[-0.4, 0.33, 0.9]} color="#17130f" rough={0.4} />
    <Cyl r={0.4} h={0.07} pos={[-0.4, 0.68, 0.9]} color="#050403" rough={0.15} />
    <Fire pos={[-0.4, 0.02, 1.55]} scale={0.45} light={4} />
    {/* a washing line of bandage strips */}
    <Cyl r={0.03} h={7} pos={[0, 2.9, -3.6]} rot={[0, 0, Math.PI / 2]} color="#4a3826" />
    {[-2.4, -0.8, 0.9, 2.5].map((x) => <Box key={"b" + x} size={[0.85, 1.1, 0.04]} pos={[x, 2.3, -3.6]} color="#ddd2b8" />)}
    {children}
  </group>
);

// ---------- 5. gallows at dusk (silhouette only) ----------
export const GallowsDusk: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <group>
    <Ground map={painted("#5d564e", [8, 8])} size={60} />
    <Box size={[30, 0.35, 3]} pos={[0, 0.17, -2.5]} color="#4c463f" />
    {/* the gallows frame, empty, in the background */}
    <group position={[-3.4, 0, -3.4]}>
      <Box size={[0.35, 5.2, 0.35]} pos={[0, 2.6, 0]} color="#241a12" />
      <Box size={[0.35, 5.2, 0.35]} pos={[3.2, 2.6, 0]} color="#241a12" />
      <Box size={[4.4, 0.35, 0.35]} pos={[1.6, 5.15, 0]} color="#241a12" />
      <Box size={[2.6, 0.25, 1.6]} pos={[1.6, 0.12, 0]} color="#1c140d" />
      <Cyl r={0.035} h={1.1} pos={[1.6, 4.4, 0]} color="#0f0b08" />
      <mesh position={[1.6, 3.7, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.26, 0.04, 8, 20]} />
        <meshStandardMaterial color="#0f0b08" roughness={1} />
      </mesh>
    </group>
    {/* distant rooftops */}
    {[5.5, 9].map((x) => (
      <group key={"h" + x} position={[x, 0, -9]}>
        <Box size={[4.5, 3.4, 3]} pos={[0, 1.7, 0]} color="#3a3040" />
        <Roof w={4.5} d={3} h={1.4} pos={[0, 3.4, 0]} over={0.2} color="#2c2434" />
      </group>
    ))}
    {children}
  </group>
);

export { V3 };
