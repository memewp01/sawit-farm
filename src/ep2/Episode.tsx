import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { loadFont } from "@remotion/fonts";
import { Stage } from "../engine/Stage";
import { SHOTS } from "./shots";
import timing from "../../episodes/ep2/timing.json";

// Sunpeb's caption style (overrides the kit default for this episode):
// word-by-word, ONE word at a time, UPPERCASE, bold YELLOW, thick black outline,
// centred low, NO punctuation in the displayed words.
const fontFamily = "Montserrat";
loadFont({ family: fontFamily, url: staticFile("fonts/Montserrat-800.ttf"), weight: "800", format: "truetype" });
loadFont({ family: fontFamily, url: staticFile("fonts/Montserrat-900.ttf"), weight: "900", format: "truetype" });

type Word = { w: string; start: number; end: number };

export const YellowCaptions: React.FC<{ words: Word[] }> = ({ words }) => {
  const frame = useCurrentFrame();
  const { fps, height, width } = useVideoConfig();
  const t = frame / fps;
  const cur = words.find((w) => t >= w.start && t < w.end + 0.04);
  if (!cur) return null;
  const text = cur.w.replace(/[^\p{L}\p{N}'-]/gu, "").toUpperCase();
  if (!text) return null;
  const k = interpolate(t - cur.start, [0, 0.07, 0.13], [0.8, 1.08, 1], { extrapolateRight: "clamp" });
  const scale = Math.min(width, height) / 1080;
  const size = Math.min(92, Math.max(54, 760 / Math.max(4, text.length)));
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", top: height * 0.82, left: 0, right: 0, textAlign: "center", transform: `translateY(-50%) scale(${k})` }}>
        <span style={{ fontFamily, fontWeight: 900, fontSize: size * scale, color: "#ffd91a", letterSpacing: -0.5,
          WebkitTextStroke: `${13 * scale}px #111014`, paintOrder: "stroke fill", textShadow: `0 ${6 * scale}px ${12 * scale}px rgba(0,0,0,0.5)` }}>{text}</span>
      </div>
    </AbsoluteFill>
  );
};

export const TAIL = 0.7; // seconds after the last word
export const totalFrames = (fps: number) => Math.ceil((timing.total + TAIL) * fps);

// shot i is on screen from its first word until the next shot's first word
export const shotSpans = (fps: number) =>
  timing.shots.map((s, i) => {
    const a = i === 0 ? 0 : Math.round(s.start * fps);
    const b = i + 1 < timing.shots.length ? Math.round(timing.shots[i + 1].start * fps) : totalFrames(fps);
    return { id: s.id, from: a, dur: b - a };
  });

export const ShotView: React.FC<{ id: number; dur: number }> = ({ id, dur }) => {
  const S = SHOTS[id];
  return (
    <Stage look={S.look} cam={S.cam} dur={dur} focus={S.focus}>
      <S.Body dur={dur} />
    </Stage>
  );
};

export const Episode: React.FC<{ captions?: boolean; music?: boolean }> = ({ captions = true, music = true }) => {
  const { fps } = useVideoConfig();
  const words = timing.shots.flatMap((s) => s.words);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {shotSpans(fps).map((s) => (
        <Sequence key={s.id} from={s.from} durationInFrames={s.dur} name={"shot " + s.id}>
          <ShotView id={s.id} dur={s.dur} />
        </Sequence>
      ))}
      {captions ? <YellowCaptions words={words} /> : null}
      <Audio src={staticFile(music ? "ep2/mix.wav" : "ep2/voice.wav")} />
    </AbsoluteFill>
  );
};

// One shot on its own (for checking stills before the full render)
export const ShotStill: React.FC<{ id: number }> = ({ id }) => {
  const { fps } = useVideoConfig();
  const s = shotSpans(fps).find((x) => x.id === id)!;
  return <ShotView id={id} dur={s.dur} />;
};
