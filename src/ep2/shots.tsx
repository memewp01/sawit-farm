// Episode 2 shot list: 17 shots grouped from episodes/ep2/phrases.json (see timing.json).
// Picture column follows episodes/ep2/SHOTPLAN.md. Camera always glides; focus = distance to subject.
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import type { CamKeys, Look } from "../engine/Stage";
import { Toon } from "../engine/Toon";
import { Apothecary, EgyptTomb, Port, DryingYard, GallowsDusk, MummyProp, Slab, apothecaryLook, apothecaryCoolLook, tombLook, portLook, yardLook, duskLook } from "./sets";
import { C } from "./cast";

export type Shot = { look: Look; cam: CamKeys; focus: number; Body: React.FC<{ dur: number }> };

const useT = () => { const f = useCurrentFrame(); const { fps } = useVideoConfig(); return f / fps; };
const B = (fn: (t: number, dur: number) => React.ReactNode): React.FC<{ dur: number }> => ({ dur }) => { const t = useT(); return <>{fn(t, dur)}</>; };

const shop = apothecaryLook();
const shopCool = apothecaryCoolLook();
const tomb = tombLook();
const port = portLook();
const yard = yardLook();
const dusk = duskLook();

// the apothecary opening framing, reused for the S16/S17 bookend
const shopWideCam: CamKeys = { from: [1.8, 2.8, 10.5], to: [1.2, 2.3, 8.6], lookFrom: [0.3, 1.5, -1.0], lookTo: [0.3, 1.5, -1.0], fov: 57 };

export const SHOTS: Record<number, Shot> = {
  // S1 hook: apothecary wide, slow push-in, narrator behind the counter with the MUMMIA jar
  1: { look: shop, focus: 9.5, cam: shopWideCam,
    Body: B(() => (
      <Apothecary>
        <Toon spec={C.narrator} pose={{ armR: "up", eyes: "wide", mouth: "open", talk: true }} pos={[0.4, 0.5, -1.7]} />
      </Apothecary>
    )) },
  // S2 "namanya mummia, aku dulu kerja di apotek": closer, narrator taps the jar
  2: { look: shop, focus: 5.5, cam: { from: [2.2, 2.1, 4.8], to: [2.0, 2.0, 4.1], lookFrom: [1.4, 1.6, -1.2], lookTo: [1.4, 1.6, -1.2], fov: 52 },
    Body: B(() => (
      <Apothecary>
        <Toon spec={C.narrator} pose={{ armR: "point", eyes: "dot", mouth: "smile", talk: true, look: 1 }} pos={[0.9, 0.5, -1.7]} />
      </Apothecary>
    )) },
  // S3 "cara kerjanya begini, mumi asli digali dari makam Mesir": tomb, dealers lift the mummy out
  3: { look: tomb, focus: 7.5, cam: { from: [-5.5, 3.6, 7.5], to: [-4.2, 2.8, 6.0], lookFrom: [0, 1.0, -1.6], lookTo: [0.2, 1.0, -1.6], fov: 56 },
    Body: B((t) => (
      <EgyptTomb>
        <MummyProp pos={[0, 0.86 + Math.min(0.35, t * 0.12), -1.6]} />
        <Toon spec={C.dealer} pose={{ armL: "hold", armR: "hold", eyes: "dot", mouth: "grin" }} pos={[-1.9, 0, -1.5]} seed={1} />
        <Toon spec={C.dealer2} pose={{ armL: "hold", armR: "hold", eyes: "happy", mouth: "smile" }} pos={[1.9, 0, -1.7]} seed={2} flip />
      </EgyptTomb>
    )) },
  // S4 "dikirim pakai kapal ke Eropa": port, coffin crate on the dock, ship behind
  4: { look: port, focus: 12, cam: { from: [4.2, 3.4, 10.5], to: [3.6, 3.0, 9.0], lookFrom: [-1.8, 1.6, -5.5], lookTo: [-1.8, 1.6, -5.5], fov: 57 },
    Body: B(() => (
      <Port>
        <Toon spec={C.dealer} pose={{ armR: "point", eyes: "dot", mouth: "smile", look: -1 }} pos={[-1.2, 0, 0.6]} seed={1} />
        <Toon spec={C.dealer2} pose={{ armL: "hips", armR: "hips", eyes: "half", mouth: "flat" }} pos={[-5.8, 0, 1.2]} seed={2} />
      </Port>
    )) },
  // S5 "di apotek mayatnya ditumbuk sampai halus": close on the mortar, narrator pounding
  5: { look: shop, focus: 6, cam: { from: [-2.6, 2.2, 5.0], to: [-2.4, 2.1, 4.2], lookFrom: [-1.9, 1.45, -1.3], lookTo: [-1.9, 1.45, -1.3], fov: 52 },
    Body: B(() => (
      <Apothecary>
        <Toon spec={C.narrator} pose={{ armR: "up", eyes: "half", mouth: "flat", talk: true }} pos={[-1.5, 0.5, -1.7]} />
      </Apothecary>
    )) },
  // S6 "dicampur madu atau anggur, dan diminumkan ke pasien": narrator serves, patient drinks
  6: { look: shop, focus: 7.5, cam: { from: [0.2, 2.3, 7.8], to: [0.2, 2.15, 6.6], lookFrom: [0.2, 1.45, -0.4], lookTo: [0.2, 1.45, -0.4], fov: 55 },
    Body: B(() => (
      <Apothecary>
        <Toon spec={C.narrator} pose={{ armR: "hold", prop: "teacup", eyes: "happy", mouth: "smile" }} pos={[-0.9, 0.5, -1.7]} />
        <Toon spec={C.patient} pose={{ armR: "drink", prop: "mug", eyes: "closed", mouth: "smile" }} pos={[1.3, 0, 1.0]} seed={3} flip />
      </Apothecary>
    )) },
  // S7 "bisa nyembuhin pendarahan, epilepsi, sampai patah tulang": the patient, bandaged arm, feeling grand
  7: { look: shop, focus: 7, cam: { from: [0, 2.2, 7.0], to: [0.1, 2.1, 6.0], lookFrom: [0.2, 1.45, 0], lookTo: [0.2, 1.45, 0], fov: 55 },
    Body: B(() => (
      <Apothecary>
        <Toon spec={C.patient} pose={{ armL: "up", armR: "hold", prop: "mug", eyes: "happy", mouth: "grin", talk: true }} pos={[1.4, 0, 0.9]} seed={3} />
        <Toon spec={C.narrator} pose={{ armL: "cross", armR: "cross", eyes: "half", mouth: "smile", look: 1 }} pos={[-1.6, 0.5, -1.7]} />
      </Apothecary>
    )) },
  // S8 "harganya mahal banget, cuma bangsawan dan raja": coins change hands; the king with his spoonful
  8: { look: shop, focus: 8, cam: { from: [0.9, 2.4, 8.4], to: [0.9, 2.25, 7.0], lookFrom: [0.9, 1.45, -0.3], lookTo: [0.9, 1.45, -0.3], fov: 56 },
    Body: B((t) => (
      <Apothecary>
        <Toon spec={C.narrator} pose={{ armR: "hold", eyes: "happy", mouth: "grin" }} pos={[-1.2, 0.5, -1.7]} />
        <Toon spec={C.patient} pose={{ armR: t < 1.4 ? "point" : "hold", prop: "coin", eyes: "dot", mouth: "smile" }} pos={[1.0, 0, 0.9]} seed={3} flip />
        <Toon spec={C.king} pose={{ armR: "drink", prop: "teacup", eyes: "closed", mouth: "smile" }} pos={[2.9, 0, 0.7]} seed={5} flip />
      </Apothecary>
    )) },
  // S9 "permintaan nggak berhenti, mumi asli makin susah dicari": empty shelves, a queue at the door
  9: { look: shop, focus: 9.5, cam: { from: [-1.8, 2.6, 9.2], to: [-1.9, 2.4, 7.8], lookFrom: [-2.2, 1.5, -1.0], lookTo: [-2.2, 1.5, -1.0], fov: 57 },
    Body: B(() => (
      <Apothecary emptyShelves>
        <Toon spec={C.narrator} pose={{ armL: "shrug", armR: "shrug", eyes: "sad", mouth: "wavy", talk: true }} pos={[0.2, 0.5, -1.7]} />
        <Toon spec={C.patient2} pose={{ armR: "point", eyes: "angry", mouth: "frown" }} pos={[-4.4, 0, 1.6]} seed={4} />
        <Toon spec={C.lady} pose={{ armL: "hips", armR: "hips", eyes: "sad", mouth: "frown" }} pos={[-5.0, 0, 2.8]} seed={6} />
        <Toon spec={C.patient} pose={{ armR: "wave", eyes: "dot", mouth: "open" }} pos={[-3.4, 0, 2.9]} seed={3} />
      </Apothecary>
    )) },
  // S10 "para pedagang mulai bikin mumi palsu": the yard reveal, dealer rubs his hands
  10: { look: yard, focus: 6.5, cam: { from: [8.5, 4.6, 9.5], to: [6.6, 3.6, 7.4], lookFrom: [-1, 1.2, -1.8], lookTo: [-0.6, 1.2, -1.6], fov: 56 },
    Body: B(() => (
      <DryingYard>
        <Toon spec={C.dealer} pose={{ armL: "warm", armR: "warm", eyes: "happy", mouth: "grin", talk: true }} pos={[2.0, 0, 2.4]} seed={1} />
      </DryingYard>
    )) },
  // S11 "mayat penjahat yang baru digantung, atau orang miskin...": gallows silhouette at dusk
  11: { look: dusk, focus: 7, cam: { from: [6.4, 3.2, 8.2], to: [5.2, 2.7, 6.6], lookFrom: [-1.6, 2.2, -3], lookTo: [-1.4, 2.0, -2.8], fov: 55 },
    Body: B(() => (
      <GallowsDusk>
        <Toon spec={C.thief} pose={{ eyes: "sad", mouth: "wavy", armL: "down", armR: "down" }} pos={[1.8, 0, 0.8]} seed={7} />
        <Toon spec={C.beggar} pose={{ sit: true, eyes: "half", mouth: "flat" }} pos={[3.4, 0, 1.6]} seed={8} />
        <Toon spec={C.dealer} pose={{ armR: "point", eyes: "dot", mouth: "flat", look: -1, talk: true }} pos={[0.2, 0, 1.2]} seed={1} />
      </GallowsDusk>
    )) },
  // S12 "dijemur, diisi rempah dan aspal": racks in harsh sun, tar pot, dealer at work
  12: { look: yard, focus: 5.5, cam: { from: [-6.8, 3.4, 7.2], to: [-5.4, 2.8, 5.8], lookFrom: [0.5, 1.0, -1.2], lookTo: [0.8, 1.0, -1.0], fov: 54 },
    Body: B(() => (
      <DryingYard>
        <Toon spec={C.dealer} pose={{ armR: "hold", prop: "plate", eyes: "dot", mouth: "smile", talk: true }} pos={[-0.6, 0, 2.2]} seed={1} />
        <Toon spec={C.dealer2} pose={{ armL: "hips", armR: "point", eyes: "half", mouth: "flat" }} pos={[4.9, 0, 0.9]} seed={2} flip />
      </DryingYard>
    )) },
  // S13 "dijual sebagai jenazah bangsawan Mesir berumur tiga ribu tahun": fancy slab, price sign, proud dealer
  13: { look: yard, focus: 6.5, cam: { from: [4.4, 2.7, 7.0], to: [3.6, 2.4, 5.8], lookFrom: [0, 1.0, 0.8], lookTo: [0, 1.0, 0.8], fov: 54 },
    Body: B(() => (
      <group>
        <DryingYard />
        <group position={[0.2, 0, 1.4]}>
          <Slab pos={[0, 0, 0]} fancy />
          <MummyProp pos={[0, 0.86, 0]} />
        </group>
        <Toon spec={C.dealer} pose={{ armR: "point", eyes: "happy", mouth: "grin", talk: true, look: -1 }} pos={[2.6, 0, 2.2]} seed={1} flip />
        <Toon spec={C.patient} pose={{ armR: "hold", prop: "coin", eyes: "wide", mouth: "o" }} pos={[-2.4, 0, 2.4]} seed={3} />
      </group>
    )) },
  // S14 "aku pernah ngegiling satu yang katanya firaun, tapi dari baunya...": back in the shop, the recoil
  14: { look: shop, focus: 6, cam: { from: [-1.4, 2.2, 5.8], to: [-1.3, 2.1, 4.9], lookFrom: [-1.3, 1.5, -1.2], lookTo: [-1.3, 1.5, -1.2], fov: 53 },
    Body: B((t) => (
      <Apothecary>
        <MummyProp pos={[-2.9, 0.3, 2.3]} rotY={0.45} scale={0.85} />
        <Toon spec={C.narrator} pose={t < 2.6 ? { armR: "up", eyes: "half", mouth: "flat", talk: true } : { armL: "warm", armR: "warm", eyes: "wide", mouth: "wavy" }} pos={[-1.2, 0.5, -1.7]} />
      </Apothecary>
    )) },
  // S15 "pasien-pasien kaya kami sembuh juga tuh... karena mereka percaya": patient struts out, narrator shrugs
  15: { look: shop, focus: 8.5, cam: { from: [-1.2, 2.5, 8.6], to: [-1.3, 2.3, 7.2], lookFrom: [-1.4, 1.45, 0], lookTo: [-1.4, 1.45, 0], fov: 56 },
    Body: B(() => (
      <Apothecary>
        <Toon spec={C.narrator} pose={{ armL: "shrug", armR: "shrug", eyes: "half", mouth: "smile", talk: true }} pos={[-1.4, 0.5, -1.7]} />
        <Toon spec={C.patient} pose={{ eyes: "happy", mouth: "grin" }} pos={[0, 0, 0]} path={{ from: [1.6, 0, 1.2], to: [-4.6, 0, 3.4], start: 0.4, end: 5.2 }} seed={3} />
      </Apothecary>
    )) },
  // S16 "selama lima ratus tahun, orang Eropa minum mayat orang lain": bookend framing, a toast of mummia
  16: { look: shop, focus: 9.5, cam: shopWideCam,
    Body: B(() => (
      <Apothecary>
        <Toon spec={C.narrator} pose={{ armL: "cross", armR: "cross", eyes: "sad", mouth: "flat", talk: true }} pos={[0.4, 0.5, -1.7]} />
        <Toon spec={C.patient} pose={{ armR: "drink", prop: "mug", eyes: "closed", mouth: "smile" }} pos={[2.2, 0, 0.9]} seed={3} flip />
        <Toon spec={C.patient2} pose={{ armR: "drink", prop: "mug", eyes: "closed", mouth: "smile" }} pos={[-1.8, 0, 0.9]} seed={4} />
      </Apothecary>
    )) },
  // S17 twist: "tetangga mereka sendiri yang baru dikubur kemarin" — same framing, cooler light, jar pushed away
  17: { look: shopCool, focus: 9, cam: { from: [1.2, 2.3, 8.6], to: [1.0, 2.15, 7.4], lookFrom: [0.3, 1.5, -1.0], lookTo: [0.3, 1.5, -1.0], fov: 57 },
    Body: B(() => (
      <Apothecary>
        <Toon spec={C.narrator} pose={{ armR: "point", eyes: "wide", mouth: "o", talk: true, look: 1 }} pos={[0.4, 0.5, -1.7]} />
        <Toon spec={C.patient} pose={{ eyes: "wide", mouth: "o", look: -1 }} pos={[2.2, 0, 0.9]} seed={3} flip />
      </Apothecary>
    )) },
};
