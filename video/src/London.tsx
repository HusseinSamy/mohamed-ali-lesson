import { Audio } from "@remotion/media";
import { loadFont as loadZain } from "@remotion/google-fonts/Zain";
import { loadFont as loadNaskh } from "@remotion/google-fonts/NotoNaskhArabic";
import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const { fontFamily: HEAD } = loadZain("normal", { weights: ["400", "700"], subsets: ["arabic"] });
const { fontFamily: BODY } = loadNaskh("normal", { weights: ["400", "600"], subsets: ["arabic"] });

const C = {
  ink: "#13233F",
  stone: "#E7ECEA",
  paper: "#F8FAF9",
  faience: "#0F7C76",
  brass: "#C8962E",
  brassL: "#F3E7C4",
  seal: "#B0362A",
  sand: "#E9DDB8",
  sea: "#9FCFC9",
};

// Narration = vo.mp3 (sentences 1–4, 31.95s) + vo-b.mp3 from 4.2s (sentences 5–7; its first 4.2s repeats sentence 4).
// Scene starts in seconds, aligned to sentence boundaries found with Whisper segment timestamps + silence detection.
const VO_A_END = 31.95;
const VO_B_TRIM = 4.2;
const VO_B_AT = VO_A_END + 0.35;
export const T = {
  advance: 0,
  treaty: 7.75,
  terms: 16.0,
  refuse: 24.5,
  submit: VO_B_AT,
  results: 36.2,
  end: 47.1,
  outro: 1.8, // extra seconds after the narration
};
export const FPS = 30;
export const DURATION = Math.round((T.end + T.outro) * FPS);

const ease = Easing.bezier(0.2, 0.8, 0.2, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const sec = (s: number) => Math.round(s * FPS);

const useIn = (delay = 0, dur = 14) => {
  const f = useCurrentFrame();
  return interpolate(f, [delay, delay + dur], [0, 1], { ...clamp, easing: ease });
};

// Arabic: animate whole words (never letters) inside a dir="rtl" container so letters stay joined.
const Words: React.FC<{ text: string; delay?: number; step?: number; style?: React.CSSProperties }> = ({
  text,
  delay = 0,
  step = 4,
  style,
}) => {
  const f = useCurrentFrame();
  return (
    <div dir="rtl" lang="ar" style={{ fontFamily: HEAD, lineHeight: 1.15, ...style }}>
      {text.split(" ").map((w, i) => {
        const p = interpolate(f, [delay + i * step, delay + i * step + 12], [0, 1], { ...clamp, easing: ease });
        return (
          <span key={i} style={{ display: "inline-block", opacity: p, translate: `0 ${(1 - p) * 30}px`, marginInlineEnd: "0.25em" }}>
            {w}
          </span>
        );
      })}
    </div>
  );
};

const KenBurns: React.FC<{ src: string; from?: number; to?: number; x?: string; dim?: number }> = ({
  src,
  from = 1.05,
  to = 1.18,
  x = "50%",
  dim = 0.45,
}) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const s = interpolate(f, [0, durationInFrames], [from, to]);
  return (
    <AbsoluteFill style={{ backgroundColor: C.ink }}>
      <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: `${x} 50%`, scale: String(s) }} />
      <AbsoluteFill style={{ background: `linear-gradient(to top, ${C.ink} 10%, rgba(19,35,63,${dim}) 60%, rgba(19,35,63,0.15))` }} />
    </AbsoluteFill>
  );
};

const Stamp: React.FC<{ children: React.ReactNode; delay?: number; size?: number; color?: string }> = ({
  children,
  delay = 0,
  size = 260,
  color = C.seal,
}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - delay, fps, config: { damping: 11, stiffness: 140 } });
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: color,
        color: C.brassL,
        display: "grid",
        placeItems: "center",
        fontFamily: HEAD,
        fontSize: size * 0.3,
        boxShadow: "inset 0 0 0 12px rgba(0,0,0,.14)",
        scale: String(interpolate(s, [0, 1], [2.6, 1])),
        rotate: `${interpolate(s, [0, 1], [-25, -8])}deg`,
        opacity: interpolate(f - delay, [0, 4], [0, 1], clamp),
      }}
    >
      {children}
    </div>
  );
};

// 1) Advance on Constantinople: a schematic map, Egypt → Levant → Asia Minor → the capital.
const Advance: React.FC = () => {
  const f = useCurrentFrame();
  const route = interpolate(f, [8, sec(4.2)], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const pulse = 1 + 0.08 * Math.sin(f / 4);
  const pts: [number, number][] = [[560, 640], [700, 470], [600, 320], [380, 220]];
  const len = 1000;
  const capital = interpolate(f, [sec(3.6), sec(4.2)], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: C.sand }}>
      <svg viewBox="0 0 1080 1080" style={{ position: "absolute", inset: 0 }}>
        <path d="M0 0 H1080 V300 Q760 380 520 300 T0 330 Z" fill={C.sea} />
        <path d="M640 600 L720 600 L960 1080 L860 1080 Z" fill={C.sea} />
        <polyline
          points={pts.map((p) => p.join(",")).join(" ")}
          fill="none"
          stroke={C.seal}
          strokeWidth={14}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={len}
          strokeDashoffset={len * (1 - route)}
        />
        <circle cx={560} cy={640} r={70} fill={C.ink} />
        <circle cx={380} cy={220} r={44 * capital * pulse} fill={C.brass} />
      </svg>
      <div style={{ position: "absolute", left: 560, top: 640, translate: "-50% -50%", fontFamily: HEAD, fontSize: 56, color: C.brass }}>مصر</div>
      <div style={{ position: "absolute", left: 730, top: 420, fontFamily: HEAD, fontSize: 60, color: C.ink, opacity: interpolate(route, [0.25, 0.45], [0, 1], clamp) }}>
        الشام
      </div>
      <div style={{ position: "absolute", left: 380, top: 140, translate: "-50% -50%", fontFamily: HEAD, fontSize: 72, color: C.ink, opacity: capital }}>
        الآستانة
      </div>
      <AbsoluteFill style={{ justifyContent: "flex-end", padding: "0 90px 90px" }}>
        <Words text="القوات المصرية على أبواب الآستانة" delay={sec(1)} style={{ fontSize: 84, color: C.ink, textAlign: "right" }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// 2) Europe is alarmed → the London Treaty, 1840.
const Treaty: React.FC = () => (
  <AbsoluteFill>
    <KenBurns src="img/ch5.jpg" x="40%" />
    <AbsoluteFill style={{ justifyContent: "flex-end", padding: "0 90px 120px", gap: 24 }}>
      <Words text="أوروبا تخشى على مصالحها" delay={6} style={{ fontSize: 60, color: C.brassL }} />
      <Words text="معاهدة لندن" delay={sec(2.4)} style={{ fontSize: 150, color: "#fff" }} />
    </AbsoluteFill>
    <div style={{ position: "absolute", top: 110, left: 90 }}>
      <Stamp delay={sec(5.7)} size={230}>١٨٤٠م</Stamp>
    </div>
  </AbsoluteFill>
);

// 3) The three terms, then a 10-day countdown.
const Term: React.FC<{ n: string; title: string; text: string; delay: number }> = ({ n, title, text, delay }) => {
  const p = useIn(delay, 16);
  return (
    <div
      dir="rtl"
      style={{
        display: "flex",
        gap: 34,
        alignItems: "center",
        background: C.paper,
        borderRadius: 28,
        padding: "30px 40px",
        opacity: p,
        translate: `${(1 - p) * -80}px 0`,
      }}
    >
      <div style={{ flex: "none", width: 96, height: 96, borderRadius: "50%", background: C.faience, color: "#fff", display: "grid", placeItems: "center", fontFamily: HEAD, fontSize: 56 }}>
        {n}
      </div>
      <div>
        <div style={{ fontFamily: HEAD, fontSize: 64, color: C.ink, lineHeight: 1.1 }}>{title}</div>
        <div style={{ fontFamily: BODY, fontSize: 40, color: "#2B3E5E", lineHeight: 1.5 }}>{text}</div>
      </div>
    </div>
  );
};
const Terms: React.FC = () => {
  const f = useCurrentFrame();
  const days = Math.max(0, 10 - Math.floor(interpolate(f, [sec(6.6), sec(8.2)], [0, 10], clamp)));
  const arDigits = (n: number) => n.toLocaleString("ar-EG");
  return (
    <AbsoluteFill style={{ background: C.ink, padding: "100px 90px", gap: 30 }}>
      <Words text="شروط المعاهدة" style={{ fontSize: 96, color: C.brass }} />
      <Term n="١" title="حكم مصر وراثيًا" text="في أسرة محمد علي، وتبقى مصر ولاية عثمانية" delay={sec(0.4)} />
      <Term n="٢" title="ولاية عكا" text="مدى حياته" delay={sec(4.3)} />
      <Term n={arDigits(days)} title="مهلة عشرة أيام" text="للموافقة، وإلا تُسحب منه عكا" delay={sec(6.2)} />
    </AbsoluteFill>
  );
};

// 4) Refusal → France steps back → the fleets strike the Levant.
const Beat: React.FC<{ text: string; delay: number; color: string }> = ({ text, delay, color }) => {
  const p = useIn(delay, 12);
  return (
    <div dir="rtl" style={{ display: "flex", alignItems: "center", gap: 28, opacity: p, translate: `0 ${(1 - p) * 40}px` }}>
      <div style={{ width: 34, height: 34, borderRadius: "50%", background: color, flex: "none" }} />
      <div style={{ fontFamily: HEAD, fontSize: 76, color: "#fff", lineHeight: 1.15 }}>{text}</div>
    </div>
  );
};
const Refuse: React.FC = () => {
  const f = useCurrentFrame();
  const shake = f > sec(4.5) ? Math.sin(f * 2.3) * interpolate(f, [sec(4.5), sec(6.5)], [14, 0], clamp) : 0;
  return (
    <AbsoluteFill style={{ translate: `${shake}px 0` }}>
      <KenBurns src="img/ch5.jpg" x="15%" from={1.25} to={1.45} dim={0.7} />
      <AbsoluteFill style={{ justifyContent: "center", padding: "0 90px", gap: 40 }}>
        <Beat text="محمد علي يرفض" delay={4} color={C.seal} />
        <Beat text="فرنسا تتخلى عنه" delay={sec(3)} color={C.brass} />
        <Beat text="الأسطولان يضربان موانئ الشام" delay={sec(4.4)} color={C.seal} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// 5) The firman of dismissal.
const Submit: React.FC = () => (
  <AbsoluteFill style={{ background: C.paper, justifyContent: "center", alignItems: "center", gap: 50 }}>
    <Words text="فرمان العزل" style={{ fontSize: 110, color: C.ink }} />
    <Stamp delay={sec(0.6)} size={300}>ختم</Stamp>
    <Words text="فاضطر إلى الخضوع" delay={sec(2.4)} style={{ fontSize: 72, color: C.seal }} />
  </AbsoluteFill>
);

// 6) What failed, and what remained.
const Loss: React.FC<{ text: string; delay: number }> = ({ text, delay }) => {
  const p = useIn(delay, 10);
  return (
    <div dir="rtl" style={{ fontFamily: HEAD, fontSize: 64, color: C.brassL, opacity: p, translate: `${(1 - p) * -40}px 0` }}>
      <span style={{ color: C.seal, marginInlineEnd: 20 }}>✕</span>
      {text}
    </div>
  );
};
const Results: React.FC = () => {
  const f = useCurrentFrame();
  const glow = interpolate(f, [sec(5.9), sec(6.7)], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <KenBurns src="img/hero.jpg" x="30%" dim={0.75 - glow * 0.35} />
      <AbsoluteFill style={{ padding: "110px 90px", gap: 22 }}>
        <Loss text="فشل مشروع الاستقلال" delay={0} />
        <Loss text="قلّ عدد الجيش" delay={sec(2)} />
        <Loss text="أُغلقت مدارس ومصانع" delay={sec(3.6)} />
      </AbsoluteFill>
      <AbsoluteFill style={{ justifyContent: "flex-end", padding: "0 90px 120px" }}>
        <Words text="لكن أسس الدولة المصرية الحديثة بقيت راسخة" delay={sec(5.9)} step={4} style={{ fontSize: 88, color: "#fff" }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Outro: React.FC = () => (
  <AbsoluteFill style={{ background: C.ink, justifyContent: "center", alignItems: "center", gap: 20 }}>
    <Words text="محمد علي وبناء الدولة الحديثة" style={{ fontSize: 80, color: "#fff", textAlign: "center" }} />
    <Words text="١٨٠٥ – ١٨٤٨م" delay={8} style={{ fontSize: 64, color: C.brass }} />
  </AbsoluteFill>
);

export const London: React.FC = () => {
  const scenes: [number, number, React.FC][] = [
    [T.advance, T.treaty, Advance],
    [T.treaty, T.terms, Treaty],
    [T.terms, T.refuse, Terms],
    [T.refuse, T.submit, Refuse],
    [T.submit, T.results, Submit],
    [T.results, T.end, Results],
    [T.end, T.end + T.outro, Outro],
  ];
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      {scenes.map(([a, b, Scene], i) => (
        <Sequence key={i} name={Scene.name} from={sec(a)} durationInFrames={sec(b) - sec(a)}>
          <Scene />
        </Sequence>
      ))}
      <Audio src={staticFile("vo.mp3")} />
      <Audio src={staticFile("vo-b.mp3")} from={sec(VO_B_AT)} trimBefore={sec(VO_B_TRIM)} />
    </AbsoluteFill>
  );
};
