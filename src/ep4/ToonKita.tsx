// ep4-local character card: same placement machinery as engine/Toon (camera-facing card,
// lit by the world, real shadow) but draws OUR OWN "Kita" cast (drawKita.ts) instead of
// the channel-style engine figures. Episode-local on purpose — engine behaviour untouched.
import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { drawKita, KitaSpec, KitaPose } from "./drawKita";
import { LAYER_CHAR, V3 } from "../engine/Stage";

type Path = { from: V3; to: V3; start?: number; end?: number };

const useCard = (w: number, h: number) =>
  useMemo(() => {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.5 });
    return { c, g: c.getContext("2d")!, tex, depth };
  }, [w, h]);

export const ToonKita: React.FC<{
  spec: KitaSpec; pose?: Omit<KitaPose, "t">; pos: V3; h?: number; path?: Path; flip?: boolean; seed?: number; yaw?: number; light?: number;
}> = ({ spec, pose = {}, pos, h = 1.75, path, flip, seed = 0, yaw, light = 0.32 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const card = useCard(768, 1024);
  const grp = useRef<THREE.Group>(null);
  let p = pos, walking = pose.walk ?? 0;
  if (path) {
    const s = path.start ?? 0, e = path.end ?? s + 3;
    const k = Math.min(1, Math.max(0, (t - s) / (e - s)));
    p = [path.from[0] + (path.to[0] - path.from[0]) * k, path.from[1] + (path.to[1] - path.from[1]) * k, path.from[2] + (path.to[2] - path.from[2]) * k];
    walking = k > 0 && k < 1 ? walking || 1 : 0;
  }
  drawKita(card.g, spec, { ...pose, walk: walking, t: t + seed * 1.37 });
  card.tex.needsUpdate = true;
  useFrame(({ camera }) => {
    if (!grp.current) return;
    if (yaw !== undefined) { grp.current.rotation.y = yaw; return; }
    grp.current.rotation.y = Math.atan2(camera.position.x - grp.current.position.x, camera.position.z - grp.current.position.z);
  });
  const W = h * 0.75, feet = (24 / 1024) * h * 1.0;
  return (
    <group ref={grp} position={[p[0], p[1] - feet, p[2]]}>
      <mesh layers={LAYER_CHAR} position={[0, h / 2, 0]} scale={[flip ? -1 : 1, 1, 1]} castShadow customDepthMaterial={card.depth}>
        <planeGeometry args={[W, h]} />
        <meshStandardMaterial map={card.tex} alphaTest={0.5} side={THREE.DoubleSide} roughness={1} metalness={0} emissive="#ffffff" emissiveMap={card.tex} emissiveIntensity={light} />
      </mesh>
    </group>
  );
};
