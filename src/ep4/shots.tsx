// Episode 4 shot list: one entry per voice line (episodes/ep4/shots.json). Camera always glides; focus = distance to subject.
import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import type { CamKeys, Look } from "../engine/Stage";
import { ToonKita } from "./ToonKita";
import { Box, RubberBoat, OilBottle, SwimRing } from "../engine/kit";
import { SpaceEarth, PlantationMorph, PodiumSet, RainPlantation, RootsSection, FloodVillage, BlameSet, ForestEdge, CitySet, HotRoom, OilYard, ShopShelf, IzinOffice, PlanetSawit, spaceLook, dayLook, stormLook, heatLook, indoorLook } from "./sets";
import { Orang } from "./Orang";
import { C } from "./cast";

export type Shot = { look: Look; cam: CamKeys; focus: number; Body: React.FC<{ dur: number }> };

const useT = () => { const f = useCurrentFrame(); const { fps } = useVideoConfig(); return f / fps; };
const B = (fn: (t: number, dur: number) => React.ReactNode): React.FC<{ dur: number }> => ({ dur }) => { const t = useT(); return <>{fn(t, dur)}</>; };
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const space = spaceLook();
const day = dayLook();
const storm = stormLook();
const heat = heatLook();
const indoor = indoorLook();

export const SHOTS: Record<number, Shot> = {
  // S1 hook: Earth from space, still green, slow push-in
  1: { look: space, focus: 13, cam: { from: [0, 3.6, 16.5], to: [0, 2.4, 12.8], lookFrom: [0, 0.4, -4], lookTo: [0, 0.4, -4], fov: 55 },
    Body: B(() => <SpaceEarth />) },
  // S2 aerial: the forest morphs into a palm grid (ink: 0 on the world, per ricks-clips.md)
  2: { look: { ...day, ink: 0 }, focus: 16, cam: { from: [11, 13.5, 13], to: [7.5, 10.5, 10.5], lookFrom: [0, 0, -2], lookTo: [0, 0, -2], fov: 55 },
    Body: B((t) => (
      <>
        <PlantationMorph morph={interpolate(t, [0.5, 2.5], [0, 1], clamp)} />
        {/* workers in the lanes between the palm rows (density pass) */}
        <ToonKita spec={C.pekerja1} pose={{ armR: "up", eyes: "dot", mouth: "flat" }} pos={[-5.8, 0, 0.6]} seed={21} />
        <ToonKita spec={C.pekerja2} pose={{ armL: "up", eyes: "dot", mouth: "flat" }} pos={[0, 0, -6.9]} seed={22} />
        <ToonKita spec={C.ibuPanen} pose={{ armR: "up", eyes: "dot", mouth: "smile" }} pos={[4.6, 0, -2.3]} seed={23} />
        <ToonKita spec={C.warga4} pose={{ eyes: "dot", mouth: "flat" }} pos={[0.5, 0, 0.8]} seed={24} />
      </>
    )) },
  // S3 the official at the podium: "sama-sama ijo" + the big green check (wider framing: official + whole sign in frame)
  3: { look: day, focus: 7.5, cam: { from: [4.4, 2.7, 7.6], to: [3.5, 2.4, 6.1], lookFrom: [-0.5, 1.55, -2.2], lookTo: [-0.5, 1.55, -2.2], fov: 56 },
    Body: B((t) => (
      <PodiumSet>
        <ToonKita spec={C.pejabat} pose={{ armR: t < 2 ? "point" : "up", armL: "hips", eyes: "dot", mouth: "open", talk: true }} pos={[0.8, 0.65, -2.1]} h={2.05} />
        {/* audience / press row ON the platform (y 0.35), pulled inside the portrait frame */}
        <ToonKita spec={C.warga1} pose={{ eyes: "half", mouth: "flat", look: 1 }} pos={[-3.2, 0.35, -3.2]} seed={2} />
        <ToonKita spec={C.ibu} pose={{ eyes: "dot", mouth: "smile", look: -1 }} pos={[2.35, 0.35, -1.7]} seed={5} />
        <ToonKita spec={C.cewekKantor} pose={{ armR: "hold", prop: "newspaper", eyes: "dot", mouth: "flat", look: 1 }} pos={[-2.8, 0.35, -4.2]} seed={8} />
        <ToonKita spec={C.bapak2} pose={{ armL: "hips", armR: "hips", eyes: "half", mouth: "flat", look: 1 }} pos={[-0.85, 0.35, 0.7]} seed={11} />
      </PodiumSet>
    )) },
  // S4 first rain on the plantation: nothing absorbs it
  4: { look: storm, focus: 11, cam: { from: [-6.5, 3.4, 9.5], to: [-4.6, 2.7, 7.6], lookFrom: [0, 1.6, -4], lookTo: [0, 1.6, -4], fov: 54 },
    Body: B((t) => (
      <>
        <RainPlantation runoff={interpolate(t, [0.4, 2.8], [0, 1], clamp)} />
        {/* workers caught in the first rain, standing in the runoff sheet between the trunks */}
        <ToonKita spec={C.pekerja1} pose={{ armR: "up", eyes: "sad", mouth: "wavy" }} pos={[-2.2, 0, -2.8]} seed={21} />
        <ToonKita spec={C.pekerja2} pose={{ armL: "up", eyes: "sad", mouth: "frown" }} pos={[2.2, 0, -2.8]} seed={22} />
        <ToonKita spec={C.ibuPanen} pose={{ armR: "up", eyes: "sad", mouth: "wavy" }} pos={[-0.1, 0, -3.3]} seed={23} />
      </>
    )) },
  // S5 cross-section: shallow palm roots vs deep forest roots
  5: { look: storm, focus: 12.5, cam: { from: [0, 1.4, 15.5], to: [0, 1.2, 14.0], lookFrom: [0, 0.9, 0], lookTo: [0, 0.9, 0], fov: 48 },
    Body: B((t) => <RootsSection t={t} />) },
  // S6 flood everywhere (short hit)
  6: { look: storm, focus: 13, cam: { from: [0, 4.6, 11.5], to: [0, 3.6, 9.2], lookFrom: [0, 1, -6], lookTo: [0, 1, -6], fov: 55 },
    Body: B(() => (
      <FloodVillage waterY={0.85}>
        <ToonKita spec={C.warga1} pose={{ eyes: "sad", mouth: "wavy", armL: "warm", armR: "warm", shiver: true }} pos={[-2.6, 0, -0.8]} seed={2} />
        <ToonKita spec={C.ibu} pose={{ eyes: "sad", mouth: "frown", armR: "up" }} pos={[2.9, 0, -1.5]} seed={5} />
        {/* more warga wading: one carries the family's box over his head, a kid stays by her ibu */}
        <ToonKita spec={C.warga2} pose={{ eyes: "sad", mouth: "frown", armL: "warm", armR: "warm", shiver: true }} pos={[-3.3, 0, -3.3]} seed={6} />
        <ToonKita spec={C.warga3} pose={{ armL: "up", armR: "up", eyes: "sad", mouth: "frown" }} pos={[-1.1, 0, -3.8]} seed={3} />
        <Box size={[1.05, 0.55, 0.8]} pos={[-1.1, 2.0, -3.8]} rot={[0, 0.3, 0.03]} color="#8a6a42" />
        <ToonKita spec={C.ibuDaster} pose={{ eyes: "sad", mouth: "frown", armR: "up" }} pos={[3.35, 0, -3.6]} seed={12} />
        <ToonKita spec={C.anakCewek} pose={{ eyes: "sad", mouth: "wavy", armL: "warm", armR: "warm", shiver: true }} pos={[2.15, 0, -1.1]} seed={15} />
        <SwimRing pos={[-2.9, 0.9, 0.5]} rot={[Math.PI / 2.15, 0, 0.4]} s={1.1} />
      </FloodVillage>
    )) },
  // S7 the official shrugs: the rain was "too enthusiastic"
  7: { look: storm, focus: 5.5, cam: { from: [2.6, 2.0, 5.2], to: [1.9, 1.85, 4.3], lookFrom: [0.3, 1.6, -2.0], lookTo: [0.3, 1.6, -2.0], fov: 52 },
    Body: B((t) => (
      <BlameSet>
        <ToonKita spec={C.pejabat} pose={{ armL: "shrug", armR: "shrug", eyes: "half", mouth: t < 1.2 ? "flat" : "open", talk: t >= 1.2 }} pos={[0, 0.45, -2.5]} h={2.05} />
        {/* two warga stand in the rain behind him, hearing the excuse (kept clear of the sign) */}
        <ToonKita spec={C.warga2} pose={{ eyes: "sad", mouth: "frown", armL: "warm", armR: "warm", shiver: true }} pos={[-2.3, 0, -3.9]} seed={6} />
        <ToonKita spec={C.ibuHijab2} pose={{ eyes: "sad", mouth: "frown", armR: "up" }} pos={[1.8, 0, -4.1]} seed={13} />
      </BlameSet>
    )) },
  // S8 the orangutan leaves the forest with a suitcase
  8: { look: day, focus: 7, cam: { from: [-4.2, 2.1, 6.8], to: [-2.7, 1.85, 5.3], lookFrom: [0.5, 1.0, -3], lookTo: [0.5, 1.0, -3], fov: 53 },
    Body: B(() => (
      <ForestEdge>
        <Orang variant="walk" h={1.9} pos={[-1.5, 0, -3.2]} path={{ from: [-2.2, 0, -3.4], to: [1.8, 0, -0.6], start: 0.15, end: 1.75 }} />
      </ForestEdge>
    )) },
  // S9 city: signs a rental contract, then revealed as an ojol driver
  9: { look: day, focus: 7.5, cam: { from: [0.4, 2.3, 7.0], to: [2.9, 2.0, 5.4], lookFrom: [1.6, 1.1, -3], lookTo: [2.2, 1.1, -3], fov: 53 },
    Body: B((t) => (
      <CitySet>
        {t < 2.1 ? (
          <>
            <Orang variant="sign" h={1.9} pos={[0.9, 0, -2.1]} />
            <ToonKita spec={C.penjual} pose={{ armR: "point", eyes: "dot", mouth: "grin", look: -1 }} pos={[3.3, 0, -3.2]} seed={4} />
            {/* street life around the kontrakan: a neighbour watching, a passerby */}
            <ToonKita spec={C.ibuDaster} pose={{ armR: "point", eyes: "dot", mouth: "smile", look: 1 }} pos={[-0.5, 0, -4.8]} seed={12} />
            <ToonKita spec={C.warga4} pose={{ eyes: "dot", mouth: "flat" }} pos={[4.9, 0, -4.6]} seed={14} />
          </>
        ) : (
          <>
            <Orang variant="ojol" sad={false} h={1.95} pos={[3.4, 0, -2.2]} />
            {/* a female passenger sits on the scooter seat in front of the driver */}
            <ToonKita spec={C.ibuHijab2} pose={{ sit: true, eyes: "dot", mouth: "smile" }} pos={[3.95, 0.5, -2.95]} h={1.3} seed={13} />
            <ToonKita spec={C.warga4} pose={{ eyes: "dot", mouth: "flat", look: -1 }} pos={[4.35, 0, -4.5]} seed={14} />
          </>
        )}
      </CitySet>
    )) },
  // S10 carbon + heat: thermometer climbs, AC blasts, token meter spins (long glide)
  10: { look: heat, focus: 8.5, cam: { from: [-5.8, 2.7, 7.8], to: [4.6, 2.3, 6.2], lookFrom: [-3.2, 1.6, -3.4], lookTo: [3.6, 1.6, -3.8], fov: 55 },
    Body: B((t) => (
      <HotRoom heat={interpolate(t, [0.5, 7.5], [0.25, 1], clamp)}>
        <ToonKita spec={C.warga2} pose={{ sit: true, eyes: "half", mouth: "wavy", armR: "hold", prop: "newspaper" }} pos={[2.2, 0.82, -1.55]} h={1.7} seed={6} />
        <ToonKita spec={C.anak} pose={{ sit: true, eyes: "closed", mouth: "frown" }} pos={[3.3, 0.82, -1.7]} seed={9} />
      </HotRoom>
    )) },
  // S11 the one upside: cooking oil everywhere
  11: { look: day, focus: 8, cam: { from: [-3.2, 2.7, 8.2], to: [-1.2, 2.3, 6.5], lookFrom: [2.0, 1.0, -2.6], lookTo: [2.0, 1.0, -2.6], fov: 54 },
    Body: B((t) => (
      <>
        <OilYard bottles={Math.min(8, Math.floor(interpolate(t, [0.4, 4.6], [0, 8.4], clamp)))} />
        <ToonKita spec={C.penjual} pose={{ armR: "up", eyes: "happy", mouth: "grin" }} pos={[3.2, 0, -1.0]} seed={4} />
        {/* buyers crowding the stall front */}
        <ToonKita spec={C.ibu} pose={{ armR: "up", eyes: "happy", mouth: "grin" }} pos={[0.0, 0, 1.2]} seed={5} />
        <ToonKita spec={C.ibuDaster} pose={{ armR: "point", eyes: "happy", mouth: "grin", look: -1 }} pos={[2.4, 0, 1.0]} seed={12} />
        <ToonKita spec={C.anakCewek} pose={{ armR: "up", eyes: "happy", mouth: "grin" }} pos={[-0.75, 0, 1.05]} seed={15} />
        <ToonKita spec={C.warga2} pose={{ eyes: "happy", mouth: "grin" }} pos={[3.9, 0, -1.3]} seed={6} />
      </>
    )) },
  // S12 the irony: empty shelf, long queue, price spikes
  12: { look: indoor, focus: 7.5, cam: { from: [1.6, 2.4, 6.4], to: [1.1, 2.1, 5.2], lookFrom: [0.4, 1.7, -4], lookTo: [0.4, 1.7, -4], fov: 52 },
    Body: B((t) => {
      const price = Math.round((t < 3 ? 14000 + t * 250 : 14750 + Math.min(1, (t - 3) / 1.1) * 33250) / 250) * 250;
      return (
        <ShopShelf price={price}>
          {/* a real queue, mostly ibu-ibu, snaking from the empty shelf back toward camera */}
          <ToonKita spec={C.ibuAntre} pose={{ eyes: "sad", mouth: "frown", armR: "hold", prop: "plate" }} pos={[1.9, 0, -2.2]} h={1.72} seed={16} />
          <ToonKita spec={C.ibuHijab2} pose={{ eyes: "sad", mouth: "frown" }} pos={[1.35, 0, -1.2]} h={1.78} seed={13} />
          <ToonKita spec={C.ibuDaster} pose={{ eyes: "sad", mouth: "wavy", armL: "hold", prop: "plate", propHand: "L" }} pos={[0.8, 0, -0.2]} h={1.7} seed={12} />
          <ToonKita spec={C.anak} pose={{ eyes: "wide", mouth: "o", armR: "up" }} pos={[1.25, 0, 0.85]} seed={9} />
          <ToonKita spec={C.ibu} pose={{ eyes: "sad", mouth: "frown" }} pos={[0.25, 0, 0.8]} seed={5} />
          <ToonKita spec={C.cewekKantor} pose={{ eyes: "half", mouth: "flat" }} pos={[0.08, 0, 1.75]} h={1.73} seed={8} />
          <ToonKita spec={C.warga1} pose={{ eyes: "sad", mouth: "wavy" }} pos={[0.42, 0, 2.7]} seed={2} />
          <ToonKita spec={C.bapak} pose={{ eyes: "angry", mouth: "flat", armL: "hips", armR: "hips" }} pos={[0.95, 0, 3.05]} seed={7} />
          <group position={[3.4, 1.05, 0.9]} rotation={[0, 0.4, Math.PI]}><OilBottle pos={[0, 0, 0]} s={0.8} /></group>
        </ShopShelf>
      );
    }) },
  // S13 the permit is stamped before the tree is even cut
  13: { look: indoor, focus: 5, cam: { from: [0.6, 2.9, 5.6], to: [0.2, 2.5, 4.4], lookFrom: [-0.3, 1.35, -1.7], lookTo: [-0.3, 1.35, -1.7], fov: 52 },
    Body: B((t) => (
      <IzinOffice t={t}>
        <ToonKita spec={C.pejabat2} pose={{ armR: t < 2.2 ? "point" : "up", eyes: t < 2.2 ? "dot" : "happy", mouth: t < 2.2 ? "open" : "grin", talk: t < 2.2 }} pos={[0.2, 0.35, -3.3]} h={1.9} seed={1} />
      </IzinOffice>
    )) },
  // S14 the verdict: a few eat well, everyone else floods
  14: { look: storm, focus: 12, cam: { from: [-6.5, 4.2, 10.5], to: [-4.4, 3.3, 8.6], lookFrom: [0, 1, -5], lookTo: [0, 1, -5], fov: 55 },
    Body: B(() => (
      <FloodVillage waterY={0.8} rain={false}>
        <Box size={[3.2, 0.9, 2.4]} pos={[2.2, 0.45, -3.4]} color="#5a4028" />
        <ToonKita spec={C.pejabat} pose={{ sit: true, eyes: "closed", mouth: "grin", armR: "drink", prop: "sandwich" }} pos={[2.2, 0.95, -3.4]} h={1.8} seed={1} />
        <ToonKita spec={C.warga1} pose={{ eyes: "sad", mouth: "wavy", shiver: true, armL: "warm", armR: "warm" }} pos={[-2.4, 0, -0.6]} seed={2} />
        <ToonKita spec={C.bapak} pose={{ eyes: "angry", mouth: "frown", armR: "point", look: 1 }} pos={[-0.4, 0, 0.4]} seed={7} />
        <ToonKita spec={C.ibu} pose={{ eyes: "sad", mouth: "frown" }} pos={[1.8, 0, -1.2]} seed={5} />
        {/* the rest of the kampung in the same water: a dad carries his kid on his shoulders */}
        <ToonKita spec={C.warga2} pose={{ eyes: "sad", mouth: "frown", armL: "warm", armR: "warm", shiver: true }} pos={[-4.0, 0, -2.2]} seed={6} />
        <ToonKita spec={C.ibuDaster} pose={{ eyes: "sad", mouth: "frown", armR: "up" }} pos={[-2.9, 0, -4.3]} seed={12} />
        <ToonKita spec={C.warga3} pose={{ armL: "up", armR: "up", eyes: "sad", mouth: "frown" }} pos={[0.2, 0, -3.2]} seed={3} />
        <ToonKita spec={C.anak} pose={{ sit: true, eyes: "wide", mouth: "o", armR: "up" }} pos={[0.2, 1.04, -3.38]} seed={9} />
      </FloodVillage>
    )) },
  // S15 closing: welcome to planet sawit (bookend on the water)
  15: { look: heat, focus: 6.5, cam: { from: [3.6, 2.5, 6.8], to: [2.7, 2.05, 5.3], lookFrom: [0, 1.2, -1], lookTo: [0, 1.2, -1], fov: 53 },
    Body: B((t) => {
      const bob = Math.sin(t * 1.5) * 0.05;
      return (
        <PlanetSawit>
          <group position={[0, bob, 0]}>
            <RubberBoat pos={[0, 0.52, -0.4]} s={1.15} />
            <ToonKita spec={C.warga1} pose={{ sit: true, eyes: "happy", mouth: "grin", armR: "wave" }} pos={[0, 0.95, -0.4]} h={1.7} seed={2} />
            <OilBottle pos={[1.05, 0.78, -0.25]} s={0.85} />
            <SwimRing pos={[-1.45, 0.85, -0.3]} rot={[0.15, 0.3, 1.15]} s={1.05} />
          </group>
          <SwimRing pos={[1.9, 0.6, 0.9]} rot={[Math.PI / 2.1, 0, 0.8]} s={1.0} />
          <group position={[-1.2, 0.6 + Math.sin(t * 1.9 + 1) * 0.05, 0.2]} rotation={[0, 0.5, 0.15]}><OilBottle pos={[0, 0, 0]} s={0.8} /></group>
          {/* fellow survivors: an ibu on a floating door, a girl in a swim ring, a waving warga */}
          <Box size={[1.8, 0.14, 1.15]} pos={[1.35, 0.58, -3.1]} rot={[0, 0.4, 0]} color="#7a4a26" />
          <ToonKita spec={C.ibuDaster} pose={{ sit: true, eyes: "happy", mouth: "smile", armR: "wave" }} pos={[1.35, 0.68, -3.1]} seed={12} />
          <SwimRing pos={[-2.2, 0.58, -2.8]} rot={[Math.PI / 2.05, 0, 0.3]} s={0.95} />
          <ToonKita spec={C.anakCewek} pose={{ eyes: "happy", mouth: "grin", armR: "wave" }} pos={[-2.2, 0.32, -2.8]} seed={15} />
          <ToonKita spec={C.warga2} pose={{ eyes: "happy", mouth: "smile", armR: "wave" }} pos={[-3.3, 0, -4.6]} seed={6} />
        </PlanetSawit>
      );
    }) },
};
