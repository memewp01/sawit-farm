// World kit: simple shapes with painted textures. Ink lines come for free from the edge pass, so keep shapes chunky.
import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { useCurrentFrame, useVideoConfig, spring } from "remotion";
import { useFrame } from "@react-three/fiber";
import { bricks, painted, planks, roofSlate, signTex, rng, shade, water } from "./tex";
import { LAYER_CHAR, LAYER_FX, V3 } from "./Stage";

type M = { color?: string; map?: THREE.Texture; emissive?: string; emissiveIntensity?: number; rough?: number };
const Mat: React.FC<M> = ({ color = "#ffffff", map, emissive, emissiveIntensity = 1, rough = 0.92 }) => (
  <meshStandardMaterial color={map ? "#ffffff" : color} map={map} roughness={rough} metalness={0} emissive={emissive ?? "#000000"} emissiveIntensity={emissive ? emissiveIntensity : 0} />
);

export const Box: React.FC<M & { size: V3; pos?: V3; rot?: V3; shadow?: boolean }> = ({ size, pos = [0, 0, 0], rot = [0, 0, 0], shadow = true, ...m }) => (
  <mesh position={pos} rotation={rot} castShadow={shadow} receiveShadow>
    <boxGeometry args={size} />
    <Mat {...m} />
  </mesh>
);

export const Cyl: React.FC<M & { r: number; r2?: number; h: number; pos?: V3; rot?: V3; seg?: number }> = ({ r, r2, h, pos = [0, 0, 0], rot = [0, 0, 0], seg = 20, ...m }) => (
  <mesh position={pos} rotation={rot} castShadow receiveShadow>
    <cylinderGeometry args={[r2 ?? r, r, h, seg]} />
    <Mat {...m} />
  </mesh>
);

export const Ground: React.FC<{ map: THREE.Texture; size?: number; y?: number; pos?: V3 }> = ({ map, size = 200, y = 0, pos = [0, 0, 0] }) => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[pos[0], y, pos[2]]} receiveShadow>
    <planeGeometry args={[size, size]} />
    <meshStandardMaterial map={map} roughness={1} />
  </mesh>
);

// Pitched roof (triangular prism) along x
export const Roof: React.FC<M & { w: number; d: number; h: number; pos: V3; over?: number }> = ({ w, d, h, pos, over = 0.25, ...m }) => {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-d / 2 - over, 0); s.lineTo(0, h); s.lineTo(d / 2 + over, 0); s.lineTo(-d / 2 - over, 0);
    const g = new THREE.ExtrudeGeometry(s, { depth: w + over * 2, bevelEnabled: false });
    g.translate(0, 0, -(w + over * 2) / 2); g.rotateY(Math.PI / 2);
    return g;
  }, [w, d, h, over]);
  return (
    <mesh geometry={geo} position={pos} castShadow receiveShadow>
      <Mat {...m} />
    </mesh>
  );
};

// Glowing window with frame + mullions. lit = warm light behind it
export const Window: React.FC<{ w: number; h: number; pos: V3; rotY?: number; lit?: boolean; frame?: string; panes?: [number, number] }> = ({ w, h, pos, rotY = 0, lit = true, frame = "#efe6d2", panes = [2, 3] }) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <mesh position={[0, 0, 0.01]}>
      <planeGeometry args={[w, h]} />
      <meshStandardMaterial color={lit ? "#ffc773" : "#4d6fa6"} emissive={lit ? "#ffae4a" : "#2a4a7a"} emissiveIntensity={lit ? 1.6 : 0.35} roughness={0.25} />
    </mesh>
    <Box size={[w + 0.16, 0.1, 0.12]} pos={[0, h / 2 + 0.04, 0.03]} color={frame} />
    <Box size={[w + 0.24, 0.1, 0.2]} pos={[0, -h / 2 - 0.04, 0.06]} color={frame} />
    <Box size={[0.08, h, 0.1]} pos={[-w / 2 - 0.04, 0, 0.03]} color={frame} />
    <Box size={[0.08, h, 0.1]} pos={[w / 2 + 0.04, 0, 0.03]} color={frame} />
    {Array.from({ length: panes[0] - 1 }).map((_, i) => <Box key={"v" + i} size={[0.05, h, 0.06]} pos={[-w / 2 + (w / panes[0]) * (i + 1), 0, 0.03]} color={frame} shadow={false} />)}
    {Array.from({ length: panes[1] - 1 }).map((_, i) => <Box key={"h" + i} size={[w, 0.05, 0.06]} pos={[0, -h / 2 + (h / panes[1]) * (i + 1), 0.03]} color={frame} shadow={false} />)}
  </group>
);

// Victorian terrace house: brick front, 3 floors of windows, door, cornice, chimneys, slate roof.
export const House: React.FC<{ pos: V3; w?: number; h?: number; d?: number; rotY?: number; brick?: string; seed?: number; lit?: number; door?: string }> = ({ pos, w = 6, h = 11, d = 8, rotY = 0, brick = "#9b4a35", seed = 1, lit = 0.6, door = "#203a5c" }) => {
  const r = rng(seed);
  const wins: JSX.Element[] = [];
  const floors = Math.floor(h / 3.4);
  for (let f = 0; f < floors; f++)
    for (let i = 0; i < 2; i++) {
      if (f === 0 && i === 0) continue;
      wins.push(<Window key={f + "-" + i} w={1.25} h={1.9} pos={[-w / 4 + (i * w) / 2, 2.2 + f * 3.3, d / 2 + 0.01]} lit={r() < lit} />);
    }
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <Box size={[w, h, d]} pos={[0, h / 2, 0]} map={bricks(brick, [w / 6, h / 6])} />
      <Box size={[w + 0.3, 0.5, d + 0.3]} pos={[0, h + 0.1, 0]} color="#e3d8c2" />
      <Box size={[w + 0.1, 0.35, d + 0.1]} pos={[0, 3.4, 0]} color="#d8ccb4" />
      <Roof w={w} d={d} h={2.6} pos={[0, h + 0.35, 0]} over={0.15} map={roofSlate("#4a4f5c", [w / 4, 1.5])} />
      <Box size={[0.9, 2.2, 0.9]} pos={[w / 2 - 0.8, h + 2.2, -d / 6]} map={bricks(shade(brick, 0.85), [0.3, 0.4])} />
      <Cyl r={0.16} h={0.5} pos={[w / 2 - 0.95, h + 3.5, -d / 6]} color="#8a4b2e" />
      <Cyl r={0.16} h={0.5} pos={[w / 2 - 0.62, h + 3.5, -d / 6]} color="#8a4b2e" />
      <Box size={[1.2, 2.4, 0.2]} pos={[-w / 4, 1.2, d / 2 + 0.02]} color={door} />
      <Box size={[1.6, 0.2, 0.5]} pos={[-w / 4, 2.55, d / 2 + 0.2]} color="#e3d8c2" />
      <Box size={[1.8, 0.3, 1.0]} pos={[-w / 4, 0.15, d / 2 + 0.5]} color="#a59c8f" />
      {wins}
    </group>
  );
};

// Gas lamp post with a real warm light
export const Lamp: React.FC<{ pos: V3; light?: number; dist?: number; on?: boolean }> = ({ pos, light = 45, dist = 16, on = true }) => (
  <group position={pos}>
    <Cyl r={0.09} r2={0.07} h={3.6} pos={[0, 1.8, 0]} color="#1f2a24" />
    <Cyl r={0.22} h={0.3} pos={[0, 0.15, 0]} color="#1f2a24" />
    <mesh position={[0, 3.85, 0]}>
      <cylinderGeometry args={[0.28, 0.18, 0.55, 4]} />
      <meshStandardMaterial color={on ? "#ffd27a" : "#e8e2c8"} emissive="#ffb347" emissiveIntensity={on ? 3 : 0} />
    </mesh>
    <Cyl r={0.06} r2={0.32} h={0.2} pos={[0, 4.2, 0]} seg={4} color="#1f2a24" />
    {on ? <pointLight position={[0, 3.7, 0]} intensity={light} distance={dist} decay={2} color="#ffb35c" castShadow={false} /> : null}
    {on ? (
      <mesh position={[0, 3.85, 0]} layers={LAYER_FX}>
        <sphereGeometry args={[0.5, 16, 12]} />
        <meshBasicMaterial color="#ffb85c" transparent opacity={0.16} depthWrite={false} fog={false} />
      </mesh>
    ) : null}
  </group>
);

const Wheel: React.FC<{ pos: V3; r?: number; rotY?: number; spin?: number }> = ({ pos, r = 0.85, rotY = 0, spin = 0 }) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <group rotation={[0, 0, spin]}>
      <mesh castShadow>
        <torusGeometry args={[r, 0.06, 8, 32]} />
        <meshStandardMaterial color="#2a1c14" roughness={0.8} />
      </mesh>
      {Array.from({ length: 6 }).map((_, i) => (
        <mesh key={i} rotation={[0, 0, (i * Math.PI) / 6]} castShadow>
          <boxGeometry args={[r * 2, 0.05, 0.05]} />
          <meshStandardMaterial color="#c9a227" roughness={0.7} />
        </mesh>
      ))}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.12, 0.12, 0.2, 12]} />
        <meshStandardMaterial color="#2a1c14" />
      </mesh>
    </group>
  </group>
);

// Hansom cab (two big wheels, driver's seat high at the back, shafts forward along +x)
export const Cab: React.FC<{ pos: V3; rotY?: number; color?: string; snow?: boolean; spin?: number }> = ({ pos, rotY = 0, color = "#1d2b22", snow, spin = 0 }) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <Box size={[1.5, 1.5, 1.5]} pos={[0.1, 1.55, 0]} map={painted(color, [1, 1], 300)} />
    <Box size={[1.6, 0.12, 1.6]} pos={[0.1, 2.36, 0]} color="#151a17" />
    <Box size={[0.6, 0.9, 1.3]} pos={[0.95, 1.2, 0]} color={shade(color, 1.2)} />
    <Window w={0.55} h={0.5} pos={[0.1, 1.85, 0.76]} lit={false} panes={[1, 1]} frame="#c9a227" />
    <Window w={0.55} h={0.5} pos={[0.1, 1.85, -0.76]} rotY={Math.PI} lit={false} panes={[1, 1]} frame="#c9a227" />
    {/* driver's seat, high at the back */}
    <Box size={[0.25, 1.2, 0.12]} pos={[-0.7, 2.5, 0]} color="#151a17" />
    <Box size={[0.55, 0.12, 0.7]} pos={[-0.85, 3.05, 0]} color="#3a2416" />
    {snow ? <Box size={[0.58, 0.1, 0.72]} pos={[-0.85, 3.14, 0]} color="#f2f5fb" /> : null}
    {snow ? <Box size={[1.62, 0.12, 1.62]} pos={[0.1, 2.46, 0]} color="#f2f5fb" /> : null}
    <Wheel pos={[0.1, 0.9, 0.95]} spin={spin} />
    <Wheel pos={[0.1, 0.9, -0.95]} spin={spin} />
    <Box size={[3.2, 0.08, 0.08]} pos={[2.4, 1.05, 0.55]} rot={[0, 0, 0.12]} color="#3a2416" />
    <Box size={[3.2, 0.08, 0.08]} pos={[2.4, 1.05, -0.55]} rot={[0, 0, 0.12]} color="#3a2416" />
  </group>
);

// The green cabmen's shelter (about the size of a horse and cart): green planks, small-pane windows, pitched roof + vent turret.
export const Shelter: React.FC<{ pos: V3; rotY?: number; build?: number; hatch?: boolean; lit?: boolean; snow?: boolean; hollow?: boolean; children?: React.ReactNode }> = ({ pos, rotY = 0, build = 1, hatch = true, lit = true, snow, hollow, children }) => {
  const L = 5.2, D = 2.3, H = 2.7;
  const green = "#1f5a3a";
  const show = (k: number) => build >= k;
  const wall = planks(green, [1, 1], true);
  const W = (x: number, y: number, w: number, h: number, z: number) => <Box key={x + "-" + y + "-" + z} size={[w, h, 0.12]} pos={[x, y, z]} map={wall} />;
  // front wall with real holes for the 3 windows (so you can see inside)
  const front = (z: number) => [
    W(0, 0.3 + 0.6, L, 1.2, z), W(0, 2.4 + 0.3, L, 0.6, z),
    W(-2.35, 1.95, 0.5, 0.9, z), W(-0.8, 1.95, 0.6, 0.9, z), W(0.8, 1.95, 0.6, 0.9, z), W(2.35, 1.95, 0.5, 0.9, z), W(0, 1.5 + 0.0, L, 0.06, z),
  ];
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <Box size={[L + 0.2, 0.3, D + 0.2]} pos={[0, 0.15, 0]} color="#3b3a37" />
      {show(0.25) && !hollow ? <Box size={[L, H, D]} pos={[0, 0.3 + H / 2, 0]} map={wall} /> : null}
      {show(0.25) && hollow ? (
        <group>
          {front(D / 2 - 0.06)}
          <Box size={[L, H, 0.12]} pos={[0, 0.3 + H / 2, -D / 2 + 0.06]} map={wall} />
          <Box size={[0.12, H, D]} pos={[-L / 2 + 0.06, 0.3 + H / 2, 0]} map={wall} />
          <Box size={[0.12, H, D]} pos={[L / 2 - 0.06, 0.3 + H / 2, 0]} map={wall} />
          <Box size={[L, 0.1, D]} pos={[0, 0.3 + H - 0.05, 0]} map={planks("#c9b48a", [1, 1])} />
          {[-1.6, 0, 1.6].map((x, i) => (
            <group key={"g" + i} position={[x, 1.95, D / 2 - 0.02]}>
              <mesh><planeGeometry args={[1.0, 0.9]} /><meshStandardMaterial color="#ffd9a0" transparent opacity={0.22} emissive="#ffae4a" emissiveIntensity={0.25} roughness={0.2} /></mesh>
              <Box size={[1.16, 0.1, 0.12]} pos={[0, 0.49, 0.03]} color="#e8dcc0" />
              <Box size={[1.24, 0.1, 0.2]} pos={[0, -0.49, 0.06]} color="#e8dcc0" />
              <Box size={[0.05, 0.9, 0.06]} pos={[-0.17, 0, 0.03]} color="#e8dcc0" shadow={false} />
              <Box size={[0.05, 0.9, 0.06]} pos={[0.17, 0, 0.03]} color="#e8dcc0" shadow={false} />
              <Box size={[1.0, 0.05, 0.06]} pos={[0, 0, 0.03]} color="#e8dcc0" shadow={false} />
            </group>
          ))}
          {children}
        </group>
      ) : null}
      {show(0.25) && !hollow ? [-1.6, 0, 1.6].map((x, i) => <Window key={"wf" + i} w={1.0} h={0.9} pos={[x, 1.95, D / 2 + 0.01]} lit={lit} panes={[3, 2]} frame="#e8dcc0" />) : null}
      {show(0.25) ? [-1.6, 0, 1.6].map((x, i) => <Window key={"wb" + i} w={1.0} h={0.9} pos={[x, 1.95, -D / 2 - 0.01]} rotY={Math.PI} lit={lit} panes={[3, 2]} frame="#e8dcc0" />) : null}
      {show(0.25) ? <Box size={[0.14, 2.2, 1.0]} pos={[L / 2 + 0.02, 1.4, 0.4]} color="#173f29" /> : null}
      {show(0.25) && hatch ? <Window w={0.8} h={0.6} pos={[L / 2 + 0.02, 1.85, -0.55]} rotY={Math.PI / 2} lit={lit} panes={[1, 1]} frame="#e8dcc0" /> : null}
      {show(0.25) ? <Box size={[L + 0.1, 0.18, D + 0.1]} pos={[0, 0.3 + H, 0]} color="#e8dcc0" /> : null}
      {show(0.6) ? <Roof w={L} d={D} h={1.1} pos={[0, 0.39 + H, 0]} over={0.28} map={painted("#22603f", [2, 1], 500)} /> : null}
      {show(0.6) && snow ? <Roof w={L} d={D} h={1.12} pos={[0, 0.44 + H, 0]} over={0.3} color="#f2f5fb" /> : null}
      {show(0.85) ? (
        <group position={[0, 0.39 + H + 1.1, 0]}>
          <Box size={[0.9, 0.55, 0.7]} pos={[0, 0.2, 0]} color="#1f5a3a" />
          <Roof w={0.9} d={0.7} h={0.4} pos={[0, 0.47, 0]} over={0.12} color="#173f29" />
        </group>
      ) : null}
      {lit && show(0.25) ? <pointLight position={[0, 1.6, 2.2]} intensity={14} distance={7} decay={2} color="#ffb35c" /> : null}
      {lit && hollow ? <pointLight position={[0, 2.3, 0]} intensity={8} distance={5} decay={2} color="#ffc070" /> : null}
    </group>
  );
};

// Falling snow (screen-friendly round flakes), deterministic per frame
export const Snow: React.FC<{ count?: number; area?: [number, number, number]; center?: V3; speed?: number; size?: number }> = ({ count = 1500, area = [40, 20, 40], center = [0, 0, 0], speed = 1.2, size = 0.09 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const { geo, base, tex } = useMemo(() => {
    const r = rng(77);
    const base = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) { base[i * 4] = r(); base[i * 4 + 1] = r(); base[i * 4 + 2] = r(); base[i * 4 + 3] = 0.5 + r(); }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    const c = document.createElement("canvas"); c.width = c.height = 64;
    const g = c.getContext("2d")!; const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.5, "rgba(255,255,255,0.8)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(c);
    return { geo, base, tex };
  }, [count]);
  const pos = geo.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < count; i++) {
    const s = base[i * 4 + 3];
    const y = (((base[i * 4 + 1] - (t * speed * s) / area[1]) % 1) + 1) % 1;
    pos.setXYZ(i, center[0] + (base[i * 4] - 0.5) * area[0] + Math.sin(t * 0.8 + i) * 0.3, center[1] + y * area[1], center[2] + (base[i * 4 + 2] - 0.5) * area[2]);
  }
  pos.needsUpdate = true;
  return (
    <points geometry={geo} layers={LAYER_FX}>
      <pointsMaterial map={tex} size={size} sizeAttenuation transparent depthWrite={false} color="#ffffff" opacity={0.9} />
    </points>
  );
};

// Flat sign with painted lettering
export const Sign: React.FC<{ lines: string[]; pos: V3; w?: number; h?: number; rotY?: number; bg?: string; fg?: string }> = ({ lines, pos, w = 2, h = 1, rotY = 0, bg, fg }) => (
  <mesh position={pos} rotation={[0, rotY, 0]} castShadow>
    <boxGeometry args={[w, h, 0.06]} />
    <meshStandardMaterial attach="material-4" map={signTex(lines, bg, fg)} roughness={0.8} />
    <meshStandardMaterial attach="material-0" color="#3a2416" />
    <meshStandardMaterial attach="material-1" color="#3a2416" />
    <meshStandardMaterial attach="material-2" color="#3a2416" />
    <meshStandardMaterial attach="material-3" color="#3a2416" />
    <meshStandardMaterial attach="material-5" color="#3a2416" />
  </mesh>
);

// Flickering fire (fireplace / stove)
export const Fire: React.FC<{ pos: V3; scale?: number; light?: number }> = ({ pos, scale = 1, light = 8 }) => {
  const frame = useCurrentFrame();
  const f = 0.85 + Math.sin(frame * 0.9) * 0.08 + Math.sin(frame * 2.3) * 0.06;
  return (
    <group position={pos} scale={scale}>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[(i - 1) * 0.22, 0.25 * f, 0]} scale={[1, f * (1 - i * 0.12 + (i === 1 ? 0.3 : 0)), 1]}>
          <coneGeometry args={[0.18, 0.7, 8]} />
          <meshBasicMaterial color={i === 1 ? "#ffd36a" : "#ff8a2a"} fog={false} />
        </mesh>
      ))}
      <pointLight position={[0, 0.6, 0.4]} intensity={light * f} distance={10} decay={1.5} color="#ff9a40" />
    </group>
  );
};

// ================= ep4 additions (sawit episode, 2026-12-03) =================

// Broadleaf rainforest tree: chunky trunk + icosahedron canopy blobs
export const Tree: React.FC<{ pos?: V3; s?: number; rotY?: number; canopy?: string; trunk?: string }> = ({ pos = [0, 0, 0], s = 1, rotY = 0, canopy = "#2e7a34", trunk = "#6a4526" }) => (
  <group position={pos} rotation={[0, rotY, 0]} scale={[s, s, s]}>
    <Cyl r={0.22} r2={0.34} h={2.6} pos={[0, 1.3, 0]} color={trunk} />
    <Cyl r={0.13} r2={0.2} h={1.6} pos={[0.55, 3.0, 0.1]} rot={[0, 0, -0.5]} color={trunk} />
    <Cyl r={0.11} r2={0.17} h={1.4} pos={[-0.5, 3.1, -0.1]} rot={[0, 0, 0.55]} color={trunk} />
    <mesh position={[0, 4.3, 0]} castShadow><icosahedronGeometry args={[1.9, 0]} /><meshStandardMaterial color={canopy} roughness={1} flatShading /></mesh>
    <mesh position={[1.3, 3.6, 0.4]} castShadow><icosahedronGeometry args={[1.25, 0]} /><meshStandardMaterial color={shade(canopy, 1.15)} roughness={1} flatShading /></mesh>
    <mesh position={[-1.25, 3.7, -0.3]} castShadow><icosahedronGeometry args={[1.15, 0]} /><meshStandardMaterial color={shade(canopy, 0.85)} roughness={1} flatShading /></mesh>
  </group>
);

// Oil palm: curved segmented trunk + feathered, drooping fronds (canvas feather texture,
// two crossed ribbons per segment so the crown reads from aerial and side views alike),
// two crown tiers + a dead-frond skirt, orange fruit bunches under the crown.
const frondTex = () => {
  const c = document.createElement("canvas"); c.width = 512; c.height = 160;
  const g = c.getContext("2d")!;
  g.clearRect(0, 0, 512, 160);
  g.strokeStyle = "#4a7a34"; g.lineWidth = 7; g.lineCap = "round";
  g.beginPath(); g.moveTo(4, 80); g.lineTo(508, 80); g.stroke();
  for (let i = 0; i < 27; i++) {
    const x = 16 + i * 18.5;
    const L = 52 + Math.sin((i / 26) * Math.PI) * 22; // leaflets longest mid-frond
    const lean = 16 + i * 0.7; // leaflets angle toward the tip
    for (const s of [-1, 1]) {
      const grad = g.createLinearGradient(x, 80, x + lean, 80 + s * L);
      grad.addColorStop(0, "#3d8a3e"); grad.addColorStop(1, "#63b455");
      g.strokeStyle = grad; g.lineWidth = 5.5;
      g.beginPath(); g.moveTo(x, 80);
      g.quadraticCurveTo(x + lean * 0.5, 80 + s * L * 0.7, x + lean, 80 + s * L);
      g.stroke();
    }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
};
let _frondTex: THREE.Texture | null = null;
const FrondSeg: React.FC<{ len: number; wid: number; pitch: number; tint?: string; children?: React.ReactNode }> = ({ len, wid, pitch, tint = "#ffffff", children }) => {
  if (!_frondTex) _frondTex = frondTex();
  return (
    <group rotation={[0, 0, pitch]}>
      <Box size={[len, 0.04, 0.04]} pos={[len / 2, 0, 0]} color="#4a7a34" />
      {[0, Math.PI / 2].map((rx, i) => (
        <mesh key={i} layers={LAYER_FX} position={[len / 2, 0, 0]} rotation={[rx, 0, 0]}>
          <planeGeometry args={[len, wid]} />
          <meshStandardMaterial map={_frondTex!} color={tint} alphaTest={0.42} side={THREE.DoubleSide} roughness={1} />
        </mesh>
      ))}
      <group position={[len, 0, 0]}>{children}</group>
    </group>
  );
};
export const PalmTree: React.FC<{ pos?: V3; s?: number; rotY?: number; lean?: number }> = ({ pos = [0, 0, 0], s = 1, rotY = 0, lean = 0.12 }) => {
  const segs = [0, 1, 2, 3];
  const top: V3 = [Math.sin(lean) * 3.4, 3.55, 0];
  const tier = (n: number, off: number, l1: number, p1: number, l2: number, p2: number, tint?: string) =>
    Array.from({ length: n }).map((_, i) => (
      <group key={off + "-" + i} position={top} rotation={[0, -((i / n) * Math.PI * 2 + off), 0]}>
        <FrondSeg len={l1} wid={0.95} pitch={p1} tint={tint}>
          <FrondSeg len={l2} wid={0.8} pitch={p2} tint={tint} />
        </FrondSeg>
      </group>
    ));
  return (
    <group position={pos} rotation={[0, rotY, 0]} scale={[s, s, s]}>
      {segs.map((i) => (
        <Cyl key={i} r={0.17 - i * 0.015} r2={0.2 - i * 0.015} h={0.95} pos={[Math.sin(lean) * i * 0.85, 0.45 + i * 0.88, 0]} rot={[0, 0, -lean]} color={i % 2 ? "#8a7355" : "#7d684c"} />
      ))}
      {/* fruit bunches tucked under the crown */}
      {[[0.34, 0.1], [-0.3, -0.14]].map(([ox, oz], b) => (
        <group key={"fb" + b} position={[top[0] + ox, top[1] - 0.42, oz]}>
          {[[0, 0, 0], [0.17, -0.12, 0.07], [-0.16, -0.1, -0.04], [0.04, -0.24, -0.09], [-0.05, -0.22, 0.11], [0.13, -0.26, -0.02]].map((p, i) => (
            <mesh key={i} position={p as V3} castShadow><sphereGeometry args={[0.155, 8, 6]} /><meshStandardMaterial color={i % 2 ? "#e07b1e" : "#d1541e"} roughness={0.65} /></mesh>
          ))}
        </group>
      ))}
      {tier(7, 0.25, 1.9, 0.22, 1.5, -0.58)}
      {tier(6, 0, 1.7, 0.66, 1.3, -0.18)}
      {tier(3, 0.7, 1.25, -0.95, 0.8, -0.35, "#c2a15a")}
      <mesh position={top} castShadow><sphereGeometry args={[0.3, 10, 8]} /><meshStandardMaterial color="#6d5a3a" roughness={1} /></mesh>
    </group>
  );
};

// Press-conference podium with a name plate + mic
export const Podium: React.FC<{ pos?: V3; rotY?: number; lines?: string[]; wood?: string }> = ({ pos = [0, 0, 0], rotY = 0, lines = ["PEJABAT"], wood = "#5a3018" }) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <Box size={[1.5, 1.15, 0.7]} pos={[0, 0.58, 0]} map={planks(wood, [1, 1])} />
    <Box size={[1.7, 0.09, 0.85]} pos={[0, 1.2, 0]} color="#3a2416" />
    <Box size={[1.6, 0.2, 0.06]} pos={[0, 1.26, -0.28]} rot={[0.42, 0, 0]} color="#2a170b" />
    <Sign lines={lines} pos={[0, 0.62, 0.37]} w={1.15} h={0.42} bg="#20242e" fg="#e8c45a" />
    <Cyl r={0.025} h={0.4} pos={[0.35, 1.38, -0.15]} rot={[0.5, 0, -0.25]} color="#191920" />
    <mesh position={[0.41, 1.55, -0.27]} castShadow><sphereGeometry args={[0.075, 10, 8]} /><meshStandardMaterial color="#26262e" roughness={0.6} /></mesh>
  </group>
);

// Chainsaw leaning / held: orange body, long grey bar
export const Chainsaw: React.FC<{ pos?: V3; rotY?: number; on?: boolean }> = ({ pos = [0, 0, 0], rotY = 0, on = false }) => {
  const frame = useCurrentFrame();
  const j = on ? Math.sin(frame * 2.6) * 0.03 : 0;
  return (
    <group position={pos} rotation={[j, rotY, j * 0.6]}>
      <Box size={[0.52, 0.3, 0.24]} pos={[0, 0.16, 0]} color="#e07b1e" />
      <Box size={[0.2, 0.12, 0.26]} pos={[-0.05, 0.36, 0]} color="#2a2a30" />
      <Box size={[0.95, 0.13, 0.045]} pos={[0.72, 0.14, 0]} color="#b9bec8" />
      {Array.from({ length: 7 }).map((_, i) => <Box key={i} size={[0.07, 0.06, 0.05]} pos={[0.35 + i * 0.13, 0.06, 0]} color="#8f959f" />)}
      <Cyl r={0.045} h={0.4} pos={[-0.3, 0.3, 0]} rot={[0, 0, 0.7]} color="#2a2a30" />
    </group>
  );
};

// Inflatable rubber boat (orange tubes, grey floor)
export const RubberBoat: React.FC<{ pos?: V3; rotY?: number; s?: number }> = ({ pos = [0, 0, 0], rotY = 0, s = 1 }) => (
  <group position={pos} rotation={[0, rotY, 0]} scale={[s, s, s]}>
    <Box size={[2.5, 0.16, 1.3]} pos={[0, 0.12, 0]} color="#5a6068" />
    <Cyl r={0.21} h={2.6} pos={[0, 0.3, 0.62]} rot={[0, 0, Math.PI / 2]} color="#e8762a" />
    <Cyl r={0.21} h={2.6} pos={[0, 0.3, -0.62]} rot={[0, 0, Math.PI / 2]} color="#e8762a" />
    <Cyl r={0.21} h={1.25} pos={[1.28, 0.3, 0]} rot={[Math.PI / 2, 0, 0]} color="#e8762a" />
    <Cyl r={0.21} h={1.25} pos={[-1.28, 0.3, 0]} rot={[Math.PI / 2, 0, 0]} color="#e8762a" />
    <Box size={[1.4, 0.09, 0.5]} pos={[0, 0.32, 0]} color="#7d4a26" />
  </group>
);

// Wall AC unit with a spinning fan behind the grille
export const AcUnit: React.FC<{ pos?: V3; rotY?: number; on?: boolean }> = ({ pos = [0, 0, 0], rotY = 0, on = true }) => {
  const frame = useCurrentFrame();
  const a = on ? frame * 0.9 : 0;
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <Box size={[1.5, 0.55, 0.34]} pos={[0, 0, 0]} color="#eef0ee" />
      <Box size={[1.34, 0.3, 0.03]} pos={[0, -0.04, 0.18]} color="#c9cdc9" />
      {[0.09, 0, -0.09].map((y, i) => <Box key={i} size={[1.3, 0.025, 0.02]} pos={[0, y - 0.04, 0.2]} color="#9aa09a" />)}
      <group position={[0.45, 0.02, 0.19]} rotation={[0, 0, a]}>
        {[0, 1, 2].map((i) => <Box key={i} size={[0.3, 0.07, 0.015]} pos={[0, 0, 0]} rot={[0, 0, (i * Math.PI) / 3]} color="#7d827d" />)}
      </group>
      <mesh position={[-0.55, -0.18, 0.19]}><circleGeometry args={[0.045, 10]} /><meshBasicMaterial color={on ? "#39d353" : "#555"} /></mesh>
    </group>
  );
};

// Cooking-oil bottle (amber, red cap, white label)
export const OilBottle: React.FC<{ pos?: V3; s?: number; rotY?: number }> = ({ pos = [0, 0, 0], s = 1, rotY = 0 }) => (
  <group position={pos} rotation={[0, rotY, 0]} scale={[s, s, s]}>
    <Cyl r={0.16} r2={0.19} h={0.5} pos={[0, 0.25, 0]} color="#e8a41c" rough={0.25} />
    <Cyl r={0.07} r2={0.15} h={0.14} pos={[0, 0.56, 0]} color="#e8a41c" rough={0.25} />
    <Cyl r={0.075} h={0.09} pos={[0, 0.67, 0]} color="#c2262e" rough={0.4} />
    <Box size={[0.24, 0.26, 0.02]} pos={[0, 0.26, 0.185]} color="#f6f1e2" />
    <Box size={[0.24, 0.07, 0.02]} pos={[0, 0.36, 0.187]} color="#2f7a34" />
  </group>
);

// Falling rain (Snow's machinery, blue-grey and fast)
export const Rain: React.FC<{ count?: number; area?: [number, number, number]; center?: V3; speed?: number }> = ({ count = 1600, area = [46, 20, 40], center = [0, 0, 0], speed = 2.6 }) => (
  <Snow count={count} area={area} center={center} speed={speed} size={0.055} />
);


// ================= moved from ep4/sets (kit inventory, 2026-12-03) =================
const earthTex = () => {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 512;
  const g = c.getContext("2d")!; const r = rng(4);
  const grad = g.createLinearGradient(0, 0, 0, 512); grad.addColorStop(0, "#274f9e"); grad.addColorStop(0.5, "#2f66b8"); grad.addColorStop(1, "#274f9e");
  g.fillStyle = grad; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 26; i++) { // continents: green blobs
    const x = r() * 1024, y = 70 + r() * 370, rad = 26 + r() * 74;
    g.fillStyle = i % 5 === 4 ? "#8fa653" : "#3f9142";
    for (let j = 0; j < 7; j++) { g.beginPath(); g.ellipse(x + (r() - 0.5) * rad * 1.5, y + (r() - 0.5) * rad, rad * (0.4 + r() * 0.5), rad * (0.3 + r() * 0.4), r() * 3, 0, 7); g.fill(); }
  }
  g.fillStyle = "rgba(255,255,255,0.92)"; g.fillRect(0, 0, 1024, 26); g.fillRect(0, 486, 1024, 26);
  g.strokeStyle = "rgba(255,255,255,0.5)"; g.lineWidth = 9; // cloud swirls
  for (let i = 0; i < 22; i++) { g.beginPath(); const y = r() * 512; g.moveTo(r() * 500, y); g.bezierCurveTo(300, y - 24, 650, y + 24, 1024, y - 8); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};
export const EarthGlobe: React.FC = () => {
  const tex = useMemo(earthTex, []);
  const grp = useRef<THREE.Group>(null);
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  useFrame(() => { if (grp.current) grp.current.rotation.y = frame / fps * 0.05; });
  return (
    <group>
      <group ref={grp} position={[0, 0.4, -4]}>
        <mesh castShadow><sphereGeometry args={[6.4, 40, 28]} /><meshStandardMaterial map={tex} roughness={0.85} /></mesh>
      </group>
      <mesh position={[0, 0.4, -4]}><sphereGeometry args={[6.75, 32, 24]} /><meshBasicMaterial color="#5f8fe8" transparent opacity={0.13} /></mesh>
    </group>
  );
};

export const Scooter: React.FC<{ pos: V3; rotY?: number }> = ({ pos, rotY = 0 }) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    {[0.85, -0.85].map((x, i) => (
      <mesh key={i} position={[x, 0.42, 0]} rotation={[0, 0, Math.PI / 2]} castShadow><torusGeometry args={[0.34, 0.09, 8, 20]} /><meshStandardMaterial color="#1d1d22" roughness={0.9} /></mesh>
    ))}
    <Box size={[1.5, 0.22, 0.42]} pos={[0, 0.55, 0]} color="#1f9d4d" />
    <Box size={[0.7, 0.34, 0.4]} pos={[-0.55, 0.78, 0]} color="#146c34" />
    <Box size={[0.34, 0.5, 0.36]} pos={[0.72, 0.85, 0]} rot={[0, 0, -0.35]} color="#1f9d4d" />
    <Cyl r={0.035} h={0.62} pos={[0.95, 1.25, 0]} rot={[0, 0, 0.5]} color="#26262c" />
    <Box size={[0.06, 0.06, 0.56]} pos={[1.05, 1.42, 0]} color="#26262c" />
  </group>
);

export const Thermometer: React.FC<{ pos: V3; heat: number }> = ({ pos, heat }) => (
  <group position={pos}>
    <Box size={[0.62, 3.1, 0.18]} pos={[0, 1.55, -0.06]} color="#e8e2d2" />
    <Cyl r={0.13} h={2.5} pos={[0, 1.7, 0.05]} color="#dfe9ee" rough={0.2} />
    <Cyl r={0.075} h={0.25 + heat * 2.2} pos={[0, 0.35 + (0.25 + heat * 2.2) / 2, 0.06]} color="#d92b20" rough={0.3} />
    <mesh position={[0, 0.32, 0.06]}><sphereGeometry args={[0.21, 12, 10]} /><meshStandardMaterial color="#d92b20" roughness={0.3} /></mesh>
    {[0.5, 1.1, 1.7, 2.3, 2.85].map((y, i) => <Box key={i} size={[0.2, 0.035, 0.02]} pos={[0.16, y, 0.06]} color="#333340" />)}
    <Sign lines={["SUHU"] } pos={[0, 3.35, 0]} w={0.9} h={0.4} bg="#8c2f39" fg="#ffffff" />
  </group>
);
export const TokenMeter: React.FC<{ pos: V3 }> = ({ pos }) => {
  const frame = useCurrentFrame();
  return (
    <group position={pos}>
      <Box size={[1.05, 1.35, 0.3]} pos={[0, 0, 0]} color="#d8d3c4" />
      <Box size={[0.8, 0.42, 0.03]} pos={[0, 0.28, 0.16]} color="#20242c" />
      <group position={[0, 0.28, 0.18]} rotation={[0, 0, -frame * 0.55]}>
        <Box size={[0.5, 0.07, 0.02]} pos={[0, 0, 0]} color="#e8c45a" />
        <Box size={[0.07, 0.5, 0.02]} pos={[0, 0, 0]} color="#e8c45a" />
      </group>
      <Sign lines={["TOKEN", "LISTRIK"]} pos={[0, -0.42, 0.16]} w={0.85} h={0.42} bg="#27407a" fg="#ffffff" />
      {[ -0.25, 0, 0.25 ].map((x, i) => <Box key={i} size={[0.14, 0.1, 0.02]} pos={[x, -0.08, 0.16]} color={i === 1 ? "#d92b20" : "#3a3f4a"} />)}
    </group>
  );
};

export const FruitPile: React.FC<{ pos: V3; n?: number }> = ({ pos, n = 14 }) => {
  const balls = useMemo(() => { const r = rng(7); return Array.from({ length: n }).map(() => [(r() - 0.5) * 1.5, 0.14 + r() * 0.55, (r() - 0.5) * 1.5]); }, [n]);
  return (
    <group position={pos}>
      {balls.map((p, i) => <mesh key={i} position={p as V3} castShadow><sphereGeometry args={[0.17, 8, 6]} /><meshStandardMaterial color={i % 3 ? "#e07b1e" : "#c2262e"} roughness={0.6} /></mesh>)}
    </group>
  );
};

export const PriceTag: React.FC<{ pos: V3; price: number }> = ({ pos, price }) => {
  const card = useMemo(() => { const c = document.createElement("canvas"); c.width = 512; c.height = 320; const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; return { c, g: c.getContext("2d")!, tex }; }, []);
  const g = card.g;
  g.fillStyle = "#fdf6dd"; g.fillRect(0, 0, 512, 320);
  g.strokeStyle = "#c2262e"; g.lineWidth = 14; g.strokeRect(10, 10, 492, 300);
  g.fillStyle = "#333340"; g.font = "900 44px Arial"; g.textAlign = "center"; g.fillText("MINYAK 1L", 256, 78);
  g.fillStyle = "#c2262e"; g.font = "900 92px Arial"; g.fillText("Rp" + price.toLocaleString("id-ID"), 256, 200);
  g.fillStyle = "#333340"; g.font = "700 36px Arial"; g.fillText("BARU NAIK LAGI", 256, 272);
  card.tex.needsUpdate = true;
  return <mesh position={pos} castShadow><boxGeometry args={[1.7, 1.06, 0.06]} /><meshStandardMaterial map={card.tex} roughness={0.85} /></mesh>;
};

const izinPaperTex = () => {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 700; const g = c.getContext("2d")!;
  g.fillStyle = "#f3ecd8"; g.fillRect(0, 0, 1024, 700);
  g.fillStyle = "rgba(40,30,20,0.85)"; g.font = "700 52px Georgia"; g.textAlign = "center"; g.fillText("PERMOHONAN IZIN", 512, 110);
  g.font = "700 34px Georgia"; g.fillText("Alih Fungsi Lahan — Kebun Sawit", 512, 165);
  for (let i = 0; i < 8; i++) { g.fillStyle = "rgba(40,30,20,0.35)"; g.fillRect(140, 220 + i * 48, i % 3 === 2 ? 460 : 740, 13); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};
const izinInkTex = () => {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 700; const g = c.getContext("2d")!;
  g.translate(512, 430); g.rotate(-0.1);
  g.strokeStyle = "#c0262c"; g.lineWidth = 20; g.strokeRect(-300, -105, 600, 210);
  g.fillStyle = "#c0262c"; g.font = "900 128px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("IZIN", 0, -18);
  g.font = "900 44px Arial"; g.fillText("DISETUJUI", 0, 62);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};
export const IzinStamp: React.FC<{ pos: V3; at: number }> = ({ pos, at }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const k = spring({ frame: frame - Math.round(at * fps), fps, config: { damping: 13, stiffness: 230 } });
  const lift = frame > (at + 0.45) * fps ? Math.min(1.4, (frame - (at + 0.45) * fps) / 9) : 0;
  const y = 2.1 - 1.95 * Math.min(1, k) + lift;
  const inked = frame > (at + 0.16) * fps;
  const paper = useMemo(izinPaperTex, []); const ink = useMemo(izinInkTex, []);
  return (
    <group position={pos}>
      <mesh rotation={[-Math.PI / 2, 0, 0.06]} position={[0, 0.02, 0]} receiveShadow><planeGeometry args={[2.3, 1.55]} /><meshStandardMaterial map={paper} roughness={1} /></mesh>
      {inked ? <mesh rotation={[-Math.PI / 2, 0, 0.06]} position={[0, 0.026, 0]}><planeGeometry args={[2.3, 1.55]} /><meshStandardMaterial map={ink} transparent roughness={1} /></mesh> : null}
      <group position={[0, y, 0]}>
        <Box size={[1.45, 0.17, 0.6]} pos={[0, 0.09, 0]} color="#2a1a12" />
        <Box size={[1.35, 0.08, 0.52]} pos={[0, 0.005, 0]} color="#c0262c" />
        <Cyl r={0.11} h={0.65} pos={[0, 0.48, 0]} color="#6b3a1e" />
        <mesh position={[0, 0.92, 0]} castShadow><sphereGeometry args={[0.23, 14, 10]} /><meshStandardMaterial color="#6b3a1e" roughness={0.6} /></mesh>
      </group>
    </group>
  );
};

// ================= orangutan (moved from ep4/Orang.tsx) =================
const INK = "#161212";
export type OrangVariant = "walk" | "sign" | "ojol";

function drawOrang(g: CanvasRenderingContext2D, t: number, v: OrangVariant, sad: boolean) {
  g.clearRect(0, 0, 768, 1024);
  const cx = 384, bob = v === "walk" ? Math.sin(t * 6) * 10 : Math.sin(t * 1.8) * 4;
  const hipY = 640 + bob, headY = 300 + bob;
  g.lineCap = "round"; g.lineJoin = "round";
  const limb = (pts: number[][], w = 26) => { g.strokeStyle = "#7a4a22"; g.lineWidth = w + 7; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); g.stroke(); g.strokeStyle = INK; g.lineWidth = 5; g.stroke(); };
  const fur = "#9a5a28", furD = "#7d4520", face = "#d9a066";
  // legs (short, wide stance; walking = scissor)
  const sw = v === "walk" ? Math.sin(t * 6) * 55 : 0;
  limb([[cx - 60, hipY + 90], [cx - 85 + sw, 860], [cx - 95 + sw, 985]], 30);
  limb([[cx + 60, hipY + 90], [cx + 85 - sw, 860], [cx + 95 - sw, 985]], 30);
  // long arms
  if (v === "sign") {
    limb([[cx - 105, hipY - 160], [cx - 190, hipY + 10], [cx - 150, hipY + 130]], 24); // left down
    limb([[cx + 105, hipY - 160], [cx + 215, hipY - 20], [cx + 185, hipY + 105]], 24); // right reaching to paper
  } else if (v === "ojol") {
    limb([[cx - 105, hipY - 160], [cx - 215, hipY - 30], [cx - 235, hipY + 90]], 24);
    limb([[cx + 105, hipY - 160], [cx + 205, hipY - 90], [cx + 175, hipY + 20]], 24); // holding phone up
  } else {
    limb([[cx - 105, hipY - 160], [cx - 225, hipY + 40], [cx - 205, hipY + 235]], 24);
    limb([[cx + 105, hipY - 160], [cx + 225, hipY + 40], [cx + 215, hipY + 215]], 24); // right hand drags suitcase
  }
  // body: big round belly
  g.fillStyle = fur; g.strokeStyle = INK; g.lineWidth = 8;
  g.beginPath(); g.ellipse(cx, hipY, 165, 185, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = "#b57a3e"; g.beginPath(); g.ellipse(cx, hipY + 45, 105, 125, 0, 0, Math.PI * 2); g.fill();
  if (v === "ojol") { // green ojol jacket over the torso
    g.fillStyle = "#1f9d4d"; g.strokeStyle = INK; g.lineWidth = 7;
    g.beginPath(); g.ellipse(cx, hipY - 30, 168, 130, 0, Math.PI, Math.PI * 2); g.lineTo(cx + 168, hipY + 30); g.lineTo(cx - 168, hipY + 30); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#146c34"; g.fillRect(cx - 168, hipY - 6, 336, 16);
    g.fillStyle = "#f2f2f2"; g.fillRect(cx - 40, hipY - 105, 80, 26);
  }
  // head: fur ring + tan face
  g.fillStyle = furD; g.strokeStyle = INK; g.lineWidth = 8;
  g.beginPath(); g.arc(cx, headY, 128, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = face; g.beginPath(); g.ellipse(cx, headY + 18, 92, 84, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  // ears
  g.fillStyle = furD; for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * 128, headY + 5, 26, 0, Math.PI * 2); g.fill(); g.stroke(); }
  // eyes + brows (sad = raised inner brows)
  g.fillStyle = INK;
  for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * 38, headY - 8, 11, 0, Math.PI * 2); g.fill(); }
  g.strokeStyle = INK; g.lineWidth = 8;
  for (const s of [-1, 1]) { g.beginPath(); if (sad) { g.moveTo(cx + s * 58, headY - 48); g.lineTo(cx + s * 20, headY - 34); } else { g.moveTo(cx + s * 58, headY - 40); g.lineTo(cx + s * 20, headY - 44); } g.stroke(); }
  // nose + mouth
  g.lineWidth = 6; g.beginPath(); g.ellipse(cx - 12, headY + 34, 7, 5, 0, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.ellipse(cx + 12, headY + 34, 7, 5, 0, 0, Math.PI * 2); g.stroke();
  g.lineWidth = 8; g.beginPath();
  if (sad) g.arc(cx, headY + 88, 34, Math.PI * 1.15, Math.PI * 1.85); else g.arc(cx, headY + 52, 34, Math.PI * 0.15, Math.PI * 0.85);
  g.stroke();
  if (v === "ojol") { // helmet over the top of the head
    g.fillStyle = "#1f9d4d"; g.strokeStyle = INK; g.lineWidth = 8;
    g.beginPath(); g.arc(cx, headY - 12, 132, Math.PI * 1.02, Math.PI * 1.98); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#0f5c2a"; g.fillRect(cx - 132, headY - 22, 264, 14);
  }
  // props in hand
  if (v === "walk") { // suitcase dragged by the right hand
    const sx = cx + 268, sy = 800 + bob * 0.4;
    g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.moveTo(cx + 215, hipY + 215); g.lineTo(sx - 30, sy - 60); g.stroke();
    g.fillStyle = "#8a4a6b"; g.strokeStyle = INK; g.lineWidth = 7;
    g.beginPath(); g.roundRect(sx - 78, sy - 60, 156, 120, 14); g.fill(); g.stroke();
    g.fillStyle = "#e8dcc2"; g.fillRect(sx - 78, sy - 8, 156, 14);
    g.fillStyle = "#3a3a42"; g.beginPath(); g.arc(sx - 48, sy + 74, 13, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(sx + 48, sy + 74, 13, 0, Math.PI * 2); g.fill();
  }
  if (v === "sign") { // pen in the right hand
    g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.moveTo(cx + 185, hipY + 105); g.lineTo(cx + 228, hipY + 168); g.stroke();
    g.fillStyle = "#27407a"; g.beginPath(); g.moveTo(cx + 228, hipY + 168); g.lineTo(cx + 214, hipY + 140); g.lineTo(cx + 240, hipY + 146); g.closePath(); g.fill();
  }
  if (v === "ojol") { // phone in the raised right hand
    g.fillStyle = "#191922"; g.strokeStyle = INK; g.lineWidth = 6;
    g.beginPath(); g.roundRect(cx + 148, hipY - 32, 54, 96, 9); g.fill(); g.stroke();
    g.fillStyle = "#bfe3ff"; g.fillRect(cx + 156, hipY - 22, 38, 62);
    g.fillStyle = "#1f9d4d"; g.fillRect(cx + 156, hipY + 18, 38, 10);
  }
}

export const Orangutan: React.FC<{ pos: V3; h?: number; variant?: OrangVariant; sad?: boolean; flip?: boolean; seed?: number; path?: { from: V3; to: V3; start?: number; end?: number } }> = ({ pos, h = 1.7, variant = "walk", sad = true, flip, seed = 0, path }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps + seed * 1.37;
  const card = useMemo(() => {
    const c = document.createElement("canvas"); c.width = 768; c.height = 1024;
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.5 });
    return { c, g: c.getContext("2d")!, tex, depth };
  }, []);
  drawOrang(card.g, t, variant, sad);
  card.tex.needsUpdate = true;
  const grp = useRef<THREE.Group>(null);
  let p = pos;
  if (path) {
    const s = path.start ?? 0, e = path.end ?? s + 3;
    const k = Math.min(1, Math.max(0, (t - seed * 1.37 - s) / (e - s)));
    p = [path.from[0] + (path.to[0] - path.from[0]) * k, path.from[1] + (path.to[1] - path.from[1]) * k, path.from[2] + (path.to[2] - path.from[2]) * k];
  }
  useFrame(({ camera }) => { if (grp.current) grp.current.rotation.y = Math.atan2(camera.position.x - grp.current.position.x, camera.position.z - grp.current.position.z); });
  const W = h * 0.75, feet = (24 / 1024) * h;
  return (
    <group ref={grp} position={[p[0], p[1] - feet, p[2]]}>
      <mesh layers={LAYER_CHAR} position={[0, h / 2, 0]} scale={[flip ? -1 : 1, 1, 1]} castShadow customDepthMaterial={card.depth}>
        <planeGeometry args={[W, h]} />
        <meshStandardMaterial map={card.tex} alphaTest={0.5} side={THREE.DoubleSide} roughness={1} metalness={0} emissive="#ffffff" emissiveMap={card.tex} emissiveIntensity={0.32} />
      </mesh>
    </group>
  );
};

// ================= more ep4 kit inventory (2026-12-03) =================

// Star field for space shots (static points on a far shell)
export const Stars: React.FC<{ count?: number; radius?: number }> = ({ count = 500, radius = 90 }) => {
  const { geo, tex } = useMemo(() => {
    const r = rng(99);
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const th = r() * Math.PI * 2, ph = Math.acos(2 * r() - 1), rad = radius * (0.75 + r() * 0.35);
      pos[i * 3] = rad * Math.sin(ph) * Math.cos(th); pos[i * 3 + 1] = rad * Math.cos(ph) * 0.7; pos[i * 3 + 2] = rad * Math.sin(ph) * Math.sin(th) - 20;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const c = document.createElement("canvas"); c.width = c.height = 32;
    const g = c.getContext("2d")!; const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.4, "rgba(255,255,255,0.7)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
    return { geo, tex: new THREE.CanvasTexture(c) };
  }, [count, radius]);
  return (<points geometry={geo} layers={LAYER_FX}><pointsMaterial map={tex} size={1.5} sizeAttenuation transparent depthWrite={false} color="#dfe8ff" opacity={0.95} /></points>);
};

// Dark rain clouds: flattened blob clusters
export const RainClouds: React.FC<{ y?: number; spread?: number; n?: number; dark?: string }> = ({ y = 11, spread = 30, n = 7, dark = "#454f60" }) => {
  const clouds = useMemo(() => { const r = rng(31); return Array.from({ length: n }).map(() => [(r() - 0.5) * spread, y + (r() - 0.5) * 1.6, -2 + (r() - 0.5) * spread * 0.7, 1.6 + r() * 1.8]); }, [n, spread, y]);
  return (
    <group>
      {clouds.map(([x, cy, z, s], i) => (
        <group key={i} position={[x, cy, z]} scale={[s, s * 0.42, s]}>
          <mesh castShadow><sphereGeometry args={[1.6, 12, 9]} /><meshStandardMaterial color={dark} roughness={1} /></mesh>
          <mesh position={[1.2, -0.15, 0.3]}><sphereGeometry args={[1.15, 11, 8]} /><meshStandardMaterial color={shade(dark, 1.12)} roughness={1} /></mesh>
          <mesh position={[-1.25, -0.1, -0.2]}><sphereGeometry args={[1.05, 11, 8]} /><meshStandardMaterial color={shade(dark, 0.9)} roughness={1} /></mesh>
        </group>
      ))}
    </group>
  );
};

// Animated flood water: sheet + foam streaks drifting with the current
export const FloodWater: React.FC<{ y: number; w?: number; d?: number; base?: string }> = ({ y, w = 110, d = 80, base = "#3d5a52" }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const t = frame / fps;
  const streaks = useMemo(() => { const r = rng(53); return Array.from({ length: 9 }).map(() => [(r() - 0.5) * w * 0.85, (r() - 0.5) * d * 0.7, 2 + r() * 5, 0.8 + r() * 1.6]); }, [w, d]);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y, -2]} receiveShadow>
        <planeGeometry args={[w, d]} /><meshStandardMaterial map={water(base, [14, 10])} transparent opacity={0.88} roughness={0.2} />
      </mesh>
      {streaks.map(([sx, sz, len, sp], i) => {
        const x = ((((sx + t * sp) + w / 2) % w) + w) % w - w / 2;
        return <Box key={i} size={[len, 0.03, 0.3]} pos={[x, y + 0.03, sz]} color="#bcd6cf" />;
      })}
    </group>
  );
};

// Fuel/oil jerrycan
export const Jerrycan: React.FC<{ pos?: V3; rotY?: number; s?: number; color?: string }> = ({ pos = [0, 0, 0], rotY = 0, s = 1, color = "#d8a017" }) => (
  <group position={pos} rotation={[0, rotY, 0]} scale={[s, s, s]}>
    <Box size={[0.58, 0.78, 0.3]} pos={[0, 0.39, 0]} color={color} />
    <Box size={[0.5, 0.1, 0.32]} pos={[0, 0.72, 0]} color={shade(color, 0.8)} />
    <Box size={[0.34, 0.07, 0.1]} pos={[0, 0.83, 0]} color={shade(color, 0.7)} />
    <Cyl r={0.07} h={0.1} pos={[0.19, 0.82, 0.08]} color="#2a2a30" />
    <Box size={[0.4, 0.4, 0.02]} pos={[0, 0.38, 0.16]} color={shade(color, 1.12)} />
  </group>
);

// Inflatable swim ring (pelampung): orange torus with white segments
export const SwimRing: React.FC<{ pos?: V3; rot?: V3; s?: number }> = ({ pos = [0, 0, 0], rot = [0, 0, 0], s = 1 }) => (
  <group position={pos} rotation={rot} scale={[s, s, s]}>
    <mesh castShadow><torusGeometry args={[0.44, 0.15, 10, 24]} /><meshStandardMaterial color="#e8762a" roughness={0.55} /></mesh>
    {[0, Math.PI / 2, Math.PI, Math.PI * 1.5].map((a, i) => (
      <mesh key={i} position={[Math.cos(a) * 0.44, Math.sin(a) * 0.44, 0]} rotation={[0, 0, a]}><boxGeometry args={[0.2, 0.16, 0.32]} /><meshStandardMaterial color="#f4f1e8" roughness={0.6} /></mesh>
    ))}
  </group>
);

// AC remote control (lies flat)
export const AcRemote: React.FC<{ pos?: V3; rotY?: number }> = ({ pos = [0, 0, 0], rotY = 0 }) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <Box size={[0.11, 0.03, 0.26]} pos={[0, 0.015, 0]} color="#eef0ee" />
    <Box size={[0.07, 0.012, 0.06]} pos={[0, 0.032, -0.07]} color="#9fc4d8" />
    <mesh position={[0, 0.034, 0.02]}><cylinderGeometry args={[0.02, 0.02, 0.012, 10]} /><meshStandardMaterial color="#d92b20" /></mesh>
    {[-0.025, 0.025].map((x, i) => <Box key={i} size={[0.03, 0.01, 0.03]} pos={[x, 0.032, 0.07]} color="#3a3f4a" />)}
  </group>
);

// A paper document with a title and ruled lines (contracts, letters)
export const PaperDoc: React.FC<{ pos?: V3; rotY?: number; title?: string; w?: number }> = ({ pos = [0, 0, 0], rotY = 0, title = "SURAT KONTRAK", w = 0.85 }) => {
  const tex = useMemo(() => {
    const c = document.createElement("canvas"); c.width = 512; c.height = 362;
    const g = c.getContext("2d")!;
    g.fillStyle = "#f6f1e0"; g.fillRect(0, 0, 512, 362);
    g.fillStyle = "#2c2c34"; g.font = "900 34px Arial"; g.textAlign = "center"; g.fillText(title, 256, 58);
    g.strokeStyle = "#2c2c34"; g.lineWidth = 3; g.beginPath(); g.moveTo(60, 78); g.lineTo(452, 78); g.stroke();
    for (let i = 0; i < 8; i++) { g.fillStyle = "rgba(40,40,50,0.4)"; g.fillRect(52, 108 + i * 26, i % 3 === 2 ? 260 : 408, 7); }
    g.strokeStyle = "#7a2a8c"; g.lineWidth = 4; g.beginPath(); g.moveTo(300, 322); g.bezierCurveTo(340, 290, 380, 340, 430, 308); g.stroke();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }, [title]);
  return (
    <mesh position={pos} rotation={[-Math.PI / 2, 0, rotY]} receiveShadow>
      <planeGeometry args={[w, w * 0.707]} /><meshStandardMaterial map={tex} roughness={1} />
    </mesh>
  );
};

// Shop shelf unit: two uprights + three boards
export const ShelfUnit: React.FC<{ pos?: V3; w?: number; wood?: string }> = ({ pos = [0, 0, 0], w = 11, wood = "#5a3018" }) => (
  <group position={pos}>
    {[1.1, 2.2, 3.3].map((y, i) => <Box key={i} size={[w, 0.12, 1.0]} pos={[0, y, 0]} map={planks(wood, [4, 1])} />)}
    {[-w / 2 + 0.3, w / 2 - 0.3].map((x, i) => <Box key={"u" + i} size={[0.14, 3.6, 1.0]} pos={[x, 1.8, 0]} color="#3a2416" />)}
  </group>
);
