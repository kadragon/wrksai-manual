import React from 'react';
import {AbsoluteFill, Sequence, Img, Audio, staticFile, useCurrentFrame, spring, interpolate, Easing} from 'remotion';

// Design tokens
const C = {navy: '#072D6E', blue: '#03519C', sky: '#E8F0FA', sky2: '#F4F8FD', peach: '#FFBDA6', peachSoft: '#FFF1EB', ink: '#1A2433', muted: '#6B7686', line: '#D8E2EF', green: '#E7F6EE', violet: '#5B5BD6'};
const FONT = 'Pretendard, "Apple SD Gothic Neo", sans-serif';
const MONO = '"JetBrains Mono", Menlo, monospace';
const FPS = 30;
const CL = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'};
const OVER = 14; // scene overlap in frames

const sp = (f, d = 0, config = {damping: 16, stiffness: 130, mass: 0.9}) => spring({frame: f - d, fps: FPS, config});
const smooth = (f, d = 0) => spring({frame: f - d, fps: FPS, config: {damping: 200, stiffness: 100}});

// ---------- sound ----------
const Sfx = ({at = 0, s, v = 0.45}) => <Sequence from={Math.round(at)} durationInFrames={45} layout="none"><Audio src={staticFile('sfx/' + s)} volume={v} /></Sequence>;

// ---------- motion primitives ----------
// Entrance: opacity + translate + blur (+ optional scale), spring-driven.
const In = ({d = 0, x = 0, y = 36, blur = 10, s = 1, cfg, children, style}) => {
  const f = useCurrentFrame();
  const p = sp(f, d, cfg);
  const q = Math.max(0, Math.min(1, p));
  return <div style={{opacity: q, transform: 'translate(' + (1 - p) * x + 'px,' + (1 - p) * y + 'px) scale(' + (s + (1 - s) * p) + ')', filter: 'blur(' + (1 - q) * blur + 'px)', ...style}}>{children}</div>;
};
// Masked rise for headlines: each line slides up from behind a mask.
const Rise = ({d = 0, children, style}) => {
  const f = useCurrentFrame();
  const p = sp(f, d, {damping: 20, stiffness: 120});
  return <div style={{overflow: 'hidden', paddingBottom: 6, ...style}}><div style={{transform: 'translateY(' + (1 - p) * 110 + '%)'}}>{children}</div></div>;
};
// Per-character kinetic type.
const Kinetic = ({text, d = 0, step = 2, style}) => {
  const f = useCurrentFrame();
  return <div style={{display: 'flex', flexWrap: 'wrap', ...style}}>{[...text].map((ch, k) => {
    const p = sp(f, d + k * step, {damping: 12, stiffness: 160});
    const q = Math.max(0, Math.min(1, p));
    return <span key={k} style={{display: 'inline-block', whiteSpace: 'pre', opacity: q, transform: 'translateY(' + (1 - p) * 60 + 'px) scale(' + (0.6 + 0.4 * p) + ')', filter: 'blur(' + (1 - q) * 8 + 'px)'}}>{ch}</span>;
  })}</div>;
};
const Bob = ({children, amp = 8, speed = 34, style}) => {
  const f = useCurrentFrame();
  return <div style={{transform: 'translateY(' + Math.sin(f / speed * Math.PI) * amp + 'px)', ...style}}>{children}</div>;
};
// Typewriter with tick sounds.
const typedCount = (f, d, cps) => Math.max(0, Math.floor((f - d) / FPS * cps));
const Typing = ({text, d = 0, cps = 18, caret = true, sound = true}) => {
  const f = useCurrentFrame();
  const chars = [...text];
  const n = typedCount(f, d, cps);
  const on = caret && n < chars.length + 6 && Math.floor(f / 8) % 2 === 0;
  return <span>{chars.slice(0, n).join('')}<span style={{opacity: on ? 1 : 0, fontWeight: 400}}>|</span>
    {sound ? chars.map((c, k) => (k % 2 === 0 && c !== ' ') ? <Sfx key={k} at={d + (k + 1) * FPS / cps} s="tick.wav" v={0.25} /> : null) : null}
  </span>;
};

// ---------- backgrounds ----------
const GRAIN = "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='260' height='260'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";
const Bg = ({dark}) => {
  const f = useCurrentFrame();
  const a = f / 90;
  const g1 = dark ? 'rgba(80,150,255,.28)' : 'rgba(3,81,156,.10)';
  const g2 = dark ? 'rgba(255,189,166,.16)' : 'rgba(255,189,166,.22)';
  return <AbsoluteFill style={{background: dark ? 'linear-gradient(135deg,' + C.navy + ' 0%,#0A3F8A 60%,' + C.blue + ' 100%)' : 'linear-gradient(160deg,#FFFFFF 0%,' + C.sky2 + ' 55%,' + C.sky + ' 100%)'}}>
    <div style={{position: 'absolute', width: 900, height: 900, borderRadius: '50%', left: 1200 + Math.sin(a) * 80, top: -380 + Math.cos(a) * 60, background: 'radial-gradient(circle,' + g1 + ' 0%,transparent 65%)'}} />
    <div style={{position: 'absolute', width: 800, height: 800, borderRadius: '50%', left: -300 + Math.cos(a * 0.8) * 70, top: 520 + Math.sin(a * 0.8) * 50, background: 'radial-gradient(circle,' + g2 + ' 0%,transparent 65%)'}} />
    <AbsoluteFill style={{backgroundImage: GRAIN, opacity: dark ? 0.10 : 0.06, mixBlendMode: dark ? 'overlay' : 'multiply'}} />
  </AbsoluteFill>;
};

// Scene shell: wipe or circle reveal on entry, content slides out to the left on exit (momentum).
const Scene = ({dur, dark, enter = 'wipe', origin = [960, 540], first, children}) => {
  const f = useCurrentFrame();
  const t = first ? 1 : interpolate(f, [0, OVER], [0, 1], {...CL, easing: Easing.bezier(0.16, 1, 0.3, 1)});
  const clip = enter === 'circle'
    ? 'circle(' + (t * 2300) + 'px at ' + origin[0] + 'px ' + origin[1] + 'px)'
    : 'inset(0 0 0 ' + (1 - t) * 100 + '%)';
  const inP = first ? 1 : smooth(f, 2);
  const out = interpolate(f, [dur - OVER, dur], [0, 1], {...CL, easing: Easing.in(Easing.cubic)});
  const dx = (1 - inP) * 140 - out * 160;
  return <AbsoluteFill style={{clipPath: t < 1 ? clip : undefined, fontFamily: FONT, color: dark ? '#fff' : C.ink, wordBreak: 'keep-all'}}>
    <Bg dark={dark} />
    <AbsoluteFill style={{transform: 'translateX(' + dx + 'px) scale(' + (1 - out * 0.04) + ')', opacity: 1 - out, filter: 'blur(' + (out * 8) + 'px)'}}>{children}</AbsoluteFill>
    {first ? null : <Sfx at={0} s="whoosh.wav" v={0.35} />}
  </AbsoluteFill>;
};

// ---------- shared UI bits ----------
const Tag = ({children, dark}) => <div style={{display: 'inline-block', padding: '8px 22px', borderRadius: 99, background: dark ? 'rgba(255,255,255,.16)' : C.sky, color: dark ? '#fff' : C.blue, fontWeight: 700, fontSize: 28}}>{children}</div>;
const H = ({children, size = 68, color = C.navy, style}) => <div style={{fontSize: size, fontWeight: 800, letterSpacing: -1.5, lineHeight: 1.22, color, ...style}}>{children}</div>;
const Code = ({children, dark}) => <span style={{fontFamily: MONO, background: dark ? 'rgba(255,255,255,.14)' : C.sky, color: dark ? C.peach : C.blue, padding: '2px 12px', borderRadius: 10, fontWeight: 700}}>{children}</span>;

// Pointer with eased travel, press-scale and ripple on clicks. keys: [frame, x, y]
const Cursor = ({keys, clicks = [], show = [0, 9999]}) => {
  const f = useCurrentFrame();
  if (f < show[0] || f > show[1]) return null;
  let x = keys[0][1], y = keys[0][2];
  for (let i = 0; i < keys.length - 1; i++) {
    const [f0, x0, y0] = keys[i], [f1, x1, y1] = keys[i + 1];
    if (f >= f0 && f <= f1) { const t = interpolate(f, [f0, f1], [0, 1], {...CL, easing: Easing.bezier(0.65, 0, 0.35, 1)}); x = x0 + (x1 - x0) * t; y = y0 + (y1 - y0) * t; }
    else if (f > f1) { x = x1; y = y1; }
  }
  const pressed = clicks.some(c => f >= c && f < c + 5);
  const fade = interpolate(f, [show[0], show[0] + 8], [0, 1], CL);
  return <>
    {clicks.map(c => (f >= c && f < c + 20) ? <div key={c} style={{position: 'absolute', left: x - 40, top: y - 40, width: 80, height: 80, borderRadius: '50%', border: '4px solid ' + C.blue, opacity: interpolate(f, [c, c + 20], [0.7, 0]), transform: 'scale(' + interpolate(f, [c, c + 20], [0.2, 1.4]) + ')'}} /> : null)}
    {clicks.map(c => <Sfx key={'s' + c} at={c} s="click.wav" v={0.5} />)}
    <svg width="46" height="56" viewBox="0 0 23 28" style={{position: 'absolute', left: x - 4, top: y - 2, opacity: fade, transform: 'scale(' + (pressed ? 0.85 : 1) + ')', transformOrigin: '4px 2px', filter: 'drop-shadow(0 6px 10px rgba(7,45,110,.35))'}}>
      <path d="M2 1 L2 22 L7.5 16.8 L11.2 25.5 L14.6 24 L11 15.6 L18.5 15.6 Z" fill="#fff" stroke={C.navy} strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  </>;
};

// Browser-like frame
const Window = ({w, h, url = 'gov.wrks.ai/ko', children, style}) => <div style={{position: 'absolute', width: w, height: h, borderRadius: 26, background: '#fff', overflow: 'hidden', boxShadow: '0 30px 80px rgba(7,45,110,.20)', border: '2px solid ' + C.line, ...style}}>
  <div style={{height: 52, display: 'flex', alignItems: 'center', gap: 10, padding: '0 22px', borderBottom: '1.5px solid #E8EEF6', background: '#FAFCFE'}}>
    {['#FF6B6B', '#FFC94D', '#4CD07D'].map(c => <div key={c} style={{width: 14, height: 14, borderRadius: '50%', background: c}} />)}
    <div style={{marginLeft: 18, padding: '6px 18px', borderRadius: 99, background: '#EEF3F9', color: C.muted, fontSize: 20}}>{url}</div>
  </div>
  <div style={{position: 'relative', width: '100%', height: h - 52, overflow: 'hidden'}}>{children}</div>
</div>;

// ================= 1. Hook =================
const Hook = ({dur}) => {
  const f = useCurrentFrame();
  const lines = [['공문 다듬고,', 6], ['규정 찾고,', 22], ['매번 같은 양식으로 보고서 쓰고…', 38]];
  const squeeze = interpolate(f, [84, 112], [0, 1], {...CL, easing: Easing.in(Easing.cubic)});
  const dot = interpolate(f, [100, 128], [0, 1], {...CL, easing: Easing.out(Easing.cubic)});
  return <Scene dur={dur} dark first>
    <div style={{position: 'absolute', left: 220, top: 260, transform: 'translate(' + squeeze * 480 + 'px,' + squeeze * 40 + 'px) scale(' + (1 - squeeze * 0.92) + ')', opacity: 1 - squeeze, transformOrigin: '0 50%'}}>
      {lines.map(([t, d], k) => <In key={k} d={d} y={0} x={-60} s={1.35} blur={14} cfg={{damping: 13, stiffness: 190}} style={{marginBottom: 18}}>
        <div style={{fontSize: k === 2 ? 96 : 120, fontWeight: 800, letterSpacing: -2, color: k === 2 ? C.peach : '#fff'}}>{t}</div>
      </In>)}
    </div>
    {lines.map(([, d], k) => <Sfx key={k} at={d + 2} s="stamp.wav" v={0.35} />)}
    <div style={{position: 'absolute', left: 960 - 60, top: 540 - 60, width: 120, height: 120, borderRadius: '50%', background: '#fff', opacity: dot, transform: 'scale(' + dot * 1.2 + ')', boxShadow: '0 0 120px 60px rgba(255,255,255,.55)'}} />
  </Scene>;
};

// ================= 2. Reveal =================
const Reveal = ({dur}) => {
  const f = useCurrentFrame();
  const chip = (d, dir) => { const p = sp(f, d, {damping: 14, stiffness: 120}); return {opacity: Math.min(1, p), transform: 'translateX(' + (1 - p) * dir * -220 + 'px) scale(' + (0.7 + 0.3 * p) + ')'}; };
  return <Scene dur={dur} enter="circle">
    <div style={{position: 'absolute', left: 150, top: 230, width: 1100}}>
      <In d={8}><Tag>정보전산원 · 교직원 안내</Tag></In>
      <Rise d={14} style={{marginTop: 24}}><H size={112}>웍스AI에</H></Rise>
      <Rise d={22}><H size={112}><span style={{color: C.blue}}>새 기능</span>이 생겼어요</H></Rise>
      <div style={{display: 'flex', gap: 24, marginTop: 48}}>
        <div style={{...chip(52, -1), padding: '20px 34px', borderRadius: 26, background: C.navy, color: '#fff', fontSize: 40, fontWeight: 800}}>① 직원 에이전트 4종</div>
        <div style={{...chip(62, 1), padding: '20px 34px', borderRadius: 26, background: '#fff', color: C.navy, fontSize: 40, fontWeight: 800, border: '3px solid ' + C.navy}}>② <span style={{fontFamily: MONO}}>/</span>스킬</div>
      </div>
    </div>
    <Sfx at={52} s="pop.wav" /><Sfx at={62} s="pop.wav" />
    <In d={18} y={260} blur={0} cfg={{damping: 11, stiffness: 110}} style={{position: 'absolute', right: 80, bottom: 70}}><Bob><Img src={staticFile('m-teach.png')} style={{width: 760}} /></Bob></In>
  </Scene>;
};

// ================= 3. Where (redrawn home screen) =================
const CARDS = [
  {e: '📝', t: '공문다듬이', d: '「행정업무의 운영 및 혁신에 관한 규정」, 「행정업무운영실무」…'},
  {e: '✉️', t: '메일다듬이', d: '대학 업무 이메일을 수신자와 목적에 맞게 다듬어 드립니다…'},
  {e: '💰', t: '예산길잡이', d: '2026학년도 국립대학회계 예산집행 기본지침, 대학회계 자체지침…'},
  {e: '⚖️', t: '규정길잡이', d: '한국교원대학교 규정 및 국가법령정보를 기반으로 답합니다…'},
];
const WrksHome = ({f, tabOn, chipOn, cardsOn}) => <div style={{position: 'absolute', inset: 0, display: 'flex'}}>
  <div style={{width: 76, borderRight: '1.5px solid #EEF2F7', background: '#FAFBFD', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, paddingTop: 26}}>
    {[0, 1, 2, 3].map(k => <div key={k} style={{width: 30, height: 30, borderRadius: 9, background: '#E6ECF4'}} />)}
  </div>
  <div style={{flex: 1, padding: '34px 120px 0'}}>
    <div style={{textAlign: 'center', fontSize: 34, fontWeight: 700, color: C.ink}}>안녕하세요.</div>
    <div style={{margin: '22px auto 0', width: 980, height: 106, borderRadius: 20, border: '2px solid #DCE3EE', boxShadow: '0 6px 20px rgba(0,0,0,.04)', padding: '20px 24px', fontSize: 22, color: '#9AA4B2', position: 'relative'}}>
      무엇이든 물어보세요. 요약·번역·초안 작성까지 맡길 수 있어요.
      <div style={{position: 'absolute', right: 18, bottom: 14, width: 42, height: 42, borderRadius: 12, background: '#E4E8FF'}} />
    </div>
    <div style={{textAlign: 'center', fontSize: 18, color: C.muted, marginTop: 12}}>개인정보 등 민감정보는 입력·업로드하지 마세요.</div>
    <div style={{marginTop: 48, fontSize: 26, fontWeight: 800}}>에이전트를 골라 일을 맡겨주세요.</div>
    <div style={{display: 'flex', gap: 34, marginTop: 18, fontSize: 22, borderBottom: '1.5px solid #E8EEF6'}}>
      {['직원 에이전트', '나만의 에이전트', '팀 에이전트'].map((t, k) => <div key={t} style={{paddingBottom: 12, fontWeight: k === 0 && tabOn ? 800 : 500, color: k === 0 && tabOn ? C.ink : C.muted, borderBottom: '3px solid ' + (k === 0 && tabOn ? C.violet : 'transparent')}}>{t}</div>)}
    </div>
    <div style={{display: 'flex', gap: 12, marginTop: 18}}>
      <div style={{padding: '8px 20px', borderRadius: 99, fontSize: 20, fontWeight: 700, background: chipOn ? C.violet : '#fff', color: chipOn ? '#fff' : C.muted, border: '1.5px solid ' + (chipOn ? C.violet : '#DCE3EE')}}>행정</div>
      <div style={{padding: '8px 20px', borderRadius: 99, fontSize: 20, color: C.muted, border: '1.5px solid #DCE3EE'}}>비활성</div>
    </div>
    <div style={{display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 18, marginTop: 20}}>
      {CARDS.map((c, k) => { const p = cardsOn ? sp(f, cardsOn + k * 5, {damping: 14, stiffness: 140}) : 0; const q = Math.max(0, Math.min(1, p));
        return <div key={c.t} style={{opacity: 0.25 + 0.75 * q, transform: 'translateY(' + (1 - p) * 24 + 'px)', border: '1.5px solid ' + (q > 0.5 ? '#CFD8E6' : '#E8EEF6'), borderRadius: 18, padding: '18px 20px', background: '#fff', boxShadow: q > 0.5 ? '0 10px 26px rgba(7,45,110,.08)' : 'none'}}>
          <div style={{fontSize: 24, fontWeight: 800}}>{c.e} {c.t}</div>
          <div style={{fontSize: 18, color: C.muted, marginTop: 8, lineHeight: 1.45}}>{c.d}</div>
        </div>; })}
    </div>
  </div>
</div>;
const Where = ({dur}) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [100, 150], [0, 1], {...CL, easing: Easing.bezier(0.65, 0, 0.35, 1)});
  return <Scene dur={dur}>
    <div style={{position: 'absolute', left: 120, top: 70}}>
      <In><Tag>01 직원 에이전트</Tag></In>
      <Rise d={4} style={{marginTop: 12}}><H size={60}>첫 화면 아래에서 바로 만나요</H></Rise>
    </div>
    <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: 'scale(' + (1 + z * 0.38) + ')', transformOrigin: '800px 860px'}}>
      <In d={6} y={60} style={{position: 'absolute', left: 210, top: 210}}>
        <Window w={1500} h={840}><WrksHome f={f} tabOn={f >= 52} chipOn={f >= 76} cardsOn={f >= 80 ? 82 : 0} /></Window>
      </In>
      <Cursor keys={[[20, 1500, 900], [46, 470, 612], [62, 470, 612], [72, 446, 680], [104, 446, 680], [128, 600, 805]]} clicks={[50, 74, 134]} show={[20, 999]} />
    </div>
  </Scene>;
};

// ================= 4. Agents (real answers) =================
const S_IMG = 1000 / 792; // image CSS px -> window px
const AG = [
  {name: '공문다듬이', does: '공문을 공문서 작성 기준에 맞게 다듬어 줘요', q: '이 공문의 제목과 표현이 적절한지 검토해줘', chips: ['행정업무 운영·혁신 규정', '행정업무운영실무', '공공언어 바로 쓰기'], img: 'ans-gongmun.png', h: 820, scroll: 150, hl: [[272, 404, 96, '수정 요약'], [404, 434, 122, '제목 제안']]},
  {name: '메일다듬이', does: '받는 사람과 목적에 맞게 다듬고, 빠진 정보를 짚어 줘요', q: '외부 기관에 보내는 메일인데 공식적으로 다듬어줘', chips: ['제목·어조 정리', '요청사항 명확화', '빠진 정보 확인'], img: 'ans-mail.png', h: 809, scroll: 160, hl: [[200, 230, 96, '구체적인 제목'], [456, 586, 122, '고친 이유']]},
  {name: '예산길잡이', does: '예산 집행 기준을 지침과 법령 근거로 알려 줘요', q: '관서업무추진비는 꼭 법인카드로 결제해야 하나요?', chips: ['예산집행 기본지침', '대학회계 자체지침', '자료 기준 2026. 9. 14.'], img: 'ans-budget.png', h: 578, scroll: 0, hl: [[106, 140, 96, '결론부터'], [146, 240, 122, '지침 근거']]},
  {name: '규정길잡이', does: '학내 규정을 조항 근거와 함께 알려 줘요', q: '일반휴학은 최대 몇 학기까지 할 수 있나요?', chips: ['한국교원대학교 규정', '국가법령정보', '규정 기준 2026. 8. 31.'], img: 'ans-rule.png', h: 763, scroll: 0, hl: [[106, 160, 96, '결론부터'], [162, 296, 122, '근거 조문']]},
];
const AGENT_LEN = 186;
const Highlight = ({y0, y1, d, label, scroll}) => {
  const f = useCurrentFrame();
  const p = sp(f, d, {damping: 18, stiffness: 120});
  const q = Math.max(0, Math.min(1, p));
  const top = (y0 - scroll) * S_IMG, hh = (y1 - y0) * S_IMG;
  return <>
    <div style={{position: 'absolute', left: 8, top: top - 4, width: (984) * q, height: hh + 8, borderRadius: 14, border: '4px solid ' + C.peach, background: 'rgba(255,189,166,.16)', opacity: q}} />
    <div style={{position: 'absolute', right: 14, top: top - 22, opacity: q, transform: 'scale(' + (0.6 + 0.4 * p) + ')', padding: '6px 16px', borderRadius: 99, background: C.navy, color: '#fff', fontSize: 22, fontWeight: 800}}>{label}</div>
    <Sfx at={d} s="pop.wav" v={0.35} />
  </>;
};
const AgentPanel = ({a}) => {
  const f = useCurrentFrame();
  const scrollT = interpolate(f, [70, 100], [0, 1], {...CL, easing: Easing.bezier(0.65, 0, 0.35, 1)});
  const scroll = a.scroll * scrollT;
  const out = interpolate(f, [AGENT_LEN - 14, AGENT_LEN], [0, 1], {...CL, easing: Easing.in(Easing.cubic)});
  const inn = smooth(f, 0);
  return <AbsoluteFill style={{transform: 'translateX(' + ((1 - inn) * 220 - out * 260) + 'px)', opacity: Math.min(1, inn * 1.5) * (1 - out), filter: 'blur(' + out * 8 + 'px)'}}>
    <div style={{position: 'absolute', left: 120, top: 200, width: 640}}>
      <Kinetic text={a.name} d={2} step={3} style={{fontSize: 96, fontWeight: 800, color: C.navy, letterSpacing: -2}} />
      <In d={14}><div style={{fontSize: 36, marginTop: 10, lineHeight: 1.45}}>{a.does}</div></In>
      <In d={22}><div style={{fontSize: 26, color: C.muted, marginTop: 46, marginBottom: 12}}>이렇게 물어보세요</div></In>
      <In d={24}><div style={{display: 'inline-block', background: C.blue, color: '#fff', fontSize: 36, lineHeight: 1.45, padding: '22px 30px', borderRadius: '34px 34px 34px 8px', fontWeight: 600}}><Typing text={a.q} d={28} cps={20} /></div></In>
      <div style={{display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 40}}>
        {a.chips.map((c, k) => <In key={c} d={96 + k * 5} y={20} s={0.8}><div style={{padding: '10px 20px', borderRadius: 99, background: '#fff', border: '2px solid ' + C.line, fontSize: 24, fontWeight: 700, color: C.blue}}>{k === 0 ? '근거 · ' : ''}{c}</div></In>)}
      </div>
    </div>
    <In d={16} x={180} y={0} blur={12} style={{position: 'absolute', left: 820, top: 150}}>
      <Window w={1000} h={830}>
        <div style={{position: 'absolute', left: 0, top: 0, width: 1000, transform: 'translateY(' + (-scroll * S_IMG + 14) + 'px)'}}>
          <Img src={staticFile(a.img)} style={{display: 'block', width: 1000}} />
        </div>
        {a.hl.map(([y0, y1, d, label]) => <Highlight key={label} y0={y0} y1={y1} d={d} label={label} scroll={a.scroll - 14 / S_IMG} />)}
      </Window>
      <div style={{fontSize: 20, color: C.muted, marginTop: 12, textAlign: 'right'}}>실제 답변 화면 · 2026. 12. 1.</div>
    </In>
  </AbsoluteFill>;
};
const Agents = ({dur}) => {
  const f = useCurrentFrame();
  const idx = Math.min(3, Math.floor(f / AGENT_LEN));
  const pos = AG.reduce((acc, _, i) => acc + (i === 0 ? 0 : sp(f, i * AGENT_LEN - 4, {damping: 18, stiffness: 120})), 0);
  return <Scene dur={dur}>
    <div style={{position: 'absolute', left: 120, top: 70, display: 'flex', gap: 14}}>
      <div style={{position: 'absolute', left: pos * 214, top: 0, width: 200, height: 60, borderRadius: 99, background: C.blue}} />
      {AG.map((a, k) => <div key={k} style={{position: 'relative', width: 200, height: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 99, fontSize: 28, fontWeight: 700, color: k === idx ? '#fff' : C.muted, border: '2px solid ' + (k === idx ? 'transparent' : C.line)}}>{a.name}</div>)}
    </div>
    {AG.map((a, i) => <Sequence key={i} from={i * AGENT_LEN} durationInFrames={AGENT_LEN}><AgentPanel a={a} /></Sequence>)}
  </Scene>;
};

// ================= 5. Tip =================
const Stamp = ({d, children, rot = -3}) => {
  const f = useCurrentFrame();
  const p = sp(f, d, {damping: 10, stiffness: 220});
  const q = Math.max(0, Math.min(1, p * 1.4));
  return <div style={{opacity: q, transform: 'scale(' + (1.7 - 0.7 * p) + ') rotate(' + rot * p + 'deg)'}}>{children}<Sfx at={d + 3} s="stamp.wav" v={0.45} /></div>;
};
const Tip = ({dur}) => <Scene dur={dur}>
  <div style={{position: 'absolute', left: 150, top: 150}}>
    <In><Tag>잘 쓰는 요령</Tag></In>
    <div style={{display: 'flex', gap: 50, marginTop: 80}}>
      <Stamp d={14}><div style={{width: 640, padding: '50px 46px', borderRadius: 36, background: '#fff', border: '5px solid ' + C.blue, boxShadow: '0 20px 50px rgba(7,45,110,.12)'}}><div style={{fontSize: 30, color: C.blue, fontWeight: 800}}>하나</div><div style={{fontSize: 58, fontWeight: 800, color: C.navy, marginTop: 8}}>한 대화엔 한 질문</div></div></Stamp>
      <Stamp d={40} rot={2}><div style={{width: 700, padding: '50px 46px', borderRadius: 36, background: '#fff', border: '5px solid ' + C.peach, boxShadow: '0 20px 50px rgba(7,45,110,.12)'}}><div style={{fontSize: 30, color: '#D9775A', fontWeight: 800}}>둘</div><div style={{fontSize: 58, fontWeight: 800, color: C.navy, marginTop: 8}}>조항은 원문과 대조</div></div></Stamp>
    </div>
  </div>
  <In d={58} y={120} blur={0} style={{position: 'absolute', right: 160, bottom: 80}}><Bob amp={10} speed={14}><Img src={staticFile('f-smile.png')} style={{width: 260}} /></Bob></In>
</Scene>;

// ================= 6. Skill concept =================
const SkillWhat = ({dur}) => {
  const f = useCurrentFrame();
  const m = interpolate(f, [30, 60], [0, 1], {...CL, easing: Easing.bezier(0.65, 0, 0.35, 1)});
  const big = sp(f, 4, {damping: 12, stiffness: 120});
  return <Scene dur={dur} dark enter="circle" origin={[960, 540]}>
    <div style={{position: 'absolute', left: 800 + m * 700, top: 140 + m * 60, opacity: 1 - m, fontFamily: MONO, fontWeight: 800, color: C.peach, fontSize: 620 - m * 300, lineHeight: 1, transform: 'rotate(' + (1 - big) * -40 + 'deg) scale(' + Math.max(0, big) + ')', textShadow: '0 0 60px rgba(255,189,166,.35)'}}>/</div>
    <div style={{position: 'absolute', left: 140, top: 150, width: 1150, opacity: interpolate(f, [52, 62], [0, 1], CL)}}>
      <In d={52}><Tag dark>02 새 기능 · 스킬</Tag></In>
      <Rise d={58} style={{marginTop: 22}}><H size={92} color="#fff">자주 하는 일,</H></Rise>
      <Rise d={66}><H size={92} color="#fff">이제 <span style={{color: C.peach}}>/명령어</span> 하나로</H></Rise>
      <In d={80}><div style={{fontSize: 38, marginTop: 30, opacity: .95, lineHeight: 1.5}}>스킬은 업무 요령을 AI에게 미리 알려 둔 <b>업무 메모장</b>이에요.<br />부를 때마다 같은 방식으로 처리해 줘요.</div></In>
    </div>
    <In d={70} y={200} blur={0} cfg={{damping: 11, stiffness: 110}} style={{position: 'absolute', right: 140, bottom: 120}}><Bob><Img src={staticFile('m-basic.png')} style={{width: 420}} /></Bob></In>
  </Scene>;
};

// ================= 7. Slash demo (redrawn input + menu) =================
const MENU = [['/hwpx-docs', '보고서·기안문을 한글 파일로'], ['/gaejosik', '줄글을 보고서 개조식으로'], ['/docx-report', '결재란 갖춘 워드 보고서'], ['/pptx-deck', '보고·교육 발표자료'], ['/xlsx-sheet', '수식·인쇄까지 맞춘 엑셀'], ['/xlsx-merge', '여러 엑셀을 한 표로']];
const Slash = ({dur}) => {
  const f = useCurrentFrame();
  const T_SLASH = 22, T_MENU = 26, T_HWP = 62, T_FILTER = 82, T_PICK = 112, T_REST = 128, T_SEND = 196, T_FILE = 204;
  const rest = ' 회의 결과 보고서 만들어줘';
  const step = f < T_PICK ? (f < T_HWP ? 0 : 1) : (f < T_SEND ? 2 : 3);
  const picked = f >= T_PICK + 2;
  const menuOpen = f >= T_MENU && f < T_PICK + 6;
  const hwpN = Math.min(3, typedCount(f, T_HWP, 10));
  return <Scene dur={dur}>
    <div style={{position: 'absolute', left: 120, top: 70}}>
      <In><Tag>스킬 부르는 법</Tag></In>
      <div style={{display: 'flex', gap: 16, marginTop: 22}}>
        {['① / 입력', '② 골라서', '③ 할 일 적고 보내기'].map((t, k) => <div key={k} style={{padding: '12px 26px', borderRadius: 99, fontSize: 32, fontWeight: 800, transition: 'none', background: step >= k + (k === 2 ? 0 : 0) && step === k || (k === 2 && step === 3) ? C.blue : '#fff', color: (step === k || (k === 2 && step === 3)) ? '#fff' : C.muted, border: '2px solid ' + ((step === k || (k === 2 && step === 3)) ? C.blue : C.line)}}>{t}</div>)}
      </div>
    </div>
    <In d={4} y={50} style={{position: 'absolute', left: 260, top: 300}}>
      <div style={{width: 1400, minHeight: 130, borderRadius: 28, background: '#fff', border: '3px solid ' + (f > T_SLASH ? C.violet : '#DCE3EE'), boxShadow: '0 24px 60px rgba(7,45,110,.14)', padding: '34px 40px', fontSize: 46, display: 'flex', alignItems: 'center', gap: 8}}>
        {f < T_SLASH ? <span style={{color: '#A5AEBB', fontSize: 38}}>무엇이든 물어보세요.</span> : null}
        {f >= T_SLASH && !picked ? <span style={{fontFamily: MONO, fontWeight: 700, color: C.violet}}>{'/' + 'hwp'.slice(0, hwpN)}<span style={{opacity: Math.floor(f / 8) % 2 ? 0 : 1, color: C.ink}}>|</span></span> : null}
        {picked ? <In d={T_PICK + 2} y={0} s={0.6} blur={4}><span style={{fontFamily: MONO, fontWeight: 700, background: '#ECEBFF', color: C.violet, padding: '6px 18px', borderRadius: 14}}>/hwpx-docs</span></In> : null}
        {picked ? <span style={{color: C.ink}}><Typing text={rest} d={T_REST} cps={16} /></span> : null}
        <div style={{marginLeft: 'auto', width: 70, height: 70, borderRadius: 20, background: f >= T_SEND ? C.violet : '#E4E8FF', color: '#fff', fontSize: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: 'scale(' + (f >= T_SEND && f < T_SEND + 5 ? 0.88 : 1) + ')'}}>↑</div>
      </div>
      {menuOpen ? <div style={{width: 820, marginTop: 14, borderRadius: 24, background: '#fff', border: '2px solid #DCE3EE', boxShadow: '0 24px 60px rgba(7,45,110,.16)', padding: 12, overflow: 'hidden'}}>
        <div style={{fontSize: 22, color: C.muted, padding: '8px 18px'}}>스킬</div>
        {MENU.map(([c, d], k) => {
          const p = sp(f, T_MENU + k * 3, {damping: 16, stiffness: 160});
          const keep = c.startsWith('/' + 'hwp'.slice(0, hwpN)) || hwpN === 0;
          const g = keep ? 1 : 1 - smooth(f, T_FILTER);
          const sel = keep && hwpN === 3;
          return <div key={c} style={{height: 78 * g, opacity: Math.min(1, p) * g, transform: 'translateY(' + (1 - p) * -20 + 'px)', overflow: 'hidden', display: 'flex', alignItems: 'center', gap: 20, padding: '0 18px', borderRadius: 16, background: sel ? '#F1F0FF' : 'transparent'}}>
            <span style={{fontFamily: MONO, fontWeight: 700, fontSize: 30, color: C.violet}}>{c}</span><span style={{fontSize: 26, color: C.muted}}>{d}</span>
            {k === 0 ? <span style={{marginLeft: 'auto', fontSize: 18, padding: '4px 12px', borderRadius: 8, background: '#ECEBFF', color: C.violet, fontWeight: 700}}>웍스 공식</span> : null}
          </div>;
        })}
      </div> : null}
    </In>
    <Sfx at={T_SLASH} s="tick.wav" v={0.4} />
    {[0, 1, 2].map(k => <Sfx key={k} at={T_HWP + (k + 1) * 3} s="tick.wav" v={0.3} />)}
    {f >= T_FILE ? <In d={T_FILE} y={-80} s={0.9} cfg={{damping: 12, stiffness: 140}} style={{position: 'absolute', left: 260, top: 500}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 26, width: 760, padding: '26px 32px', borderRadius: 26, background: '#fff', border: '2px solid ' + C.line, boxShadow: '0 20px 50px rgba(7,45,110,.14)'}}>
        <div style={{width: 84, height: 100, borderRadius: 12, background: C.blue, color: '#fff', fontWeight: 800, fontSize: 24, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 12}}>HWPX</div>
        <div><div style={{fontSize: 34, fontWeight: 800}}>회의 결과 보고서.hwpx</div><div style={{fontSize: 24, color: C.muted, marginTop: 6}}>한글 파일로 만들어졌어요 · 내려받아 열어 보세요</div></div>
      </div>
      <Sfx at={T_FILE + 4} s="pop.wav" v={0.45} />
    </In> : null}
    <In d={228} y={30} style={{position: 'absolute', left: 260, bottom: 70}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 20, background: C.peachSoft, border: '3px solid #F7C9B6', borderRadius: 28, padding: '18px 30px', fontSize: 32}}>
        <Img src={staticFile('f-panic.png')} style={{width: 84}} /><span>스킬은 <b>첫 화면 기본 대화창</b>에서! 직원 에이전트에서는 실행되지 않아요.</span>
      </div>
    </In>
    <Cursor keys={[[90, 1500, 900], [108, 560, 470], [116, 560, 470], [180, 1500, 520], [192, 1595, 370]]} clicks={[T_PICK, T_SEND]} show={[90, 225]} />
  </Scene>;
};

// ================= 8. Official skills =================
const SKILLS = [['/hwpx-docs', '한글 문서'], ['/gaejosik', '개조식 정리'], ['/docx-report', '워드 보고서'], ['/pptx-deck', '발표자료'], ['/xlsx-sheet', '엑셀 양식'], ['/xlsx-merge', '엑셀 취합'], ['/xlsx-compare', '엑셀 대조'], ['/xlsx-survey', '설문 집계'], ['/minwon-reply', '민원 회신'], ['/weekly-merge', '주간보고 취합']];
const Official = ({dur}) => {
  const f = useCurrentFrame();
  const n = Math.round(interpolate(f, [10, 46], [0, 16], {...CL, easing: Easing.out(Easing.cubic)}));
  return <Scene dur={dur}>
    <div style={{position: 'absolute', left: 120, top: 90, display: 'flex', alignItems: 'flex-end', gap: 30}}>
      <div style={{fontSize: 220, fontWeight: 900, color: C.blue, lineHeight: 0.9, fontVariantNumeric: 'tabular-nums', width: 300, textAlign: 'right'}}>{n}</div>
      <div style={{paddingBottom: 18}}><In d={6}><Tag>웍스 공식 스킬</Tag></In><Rise d={10} style={{marginTop: 10}}><H size={64}>종을 바로 쓸 수 있어요</H></Rise></div>
    </div>
    <div style={{position: 'absolute', left: 120, top: 400, width: 1680, display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 24, perspective: 1200}}>
      {SKILLS.map(([c, d], k) => { const p = sp(f, 30 + k * 4, {damping: 14, stiffness: 140}); const q = Math.max(0, Math.min(1, p));
        return <div key={c} style={{opacity: q, transform: 'rotateX(' + (1 - p) * 80 + 'deg)', transformOrigin: '50% 0%', background: '#fff', borderRadius: 26, padding: '28px 24px', boxShadow: '0 12px 36px rgba(7,45,110,.10)', border: '2px solid #E3EAF4'}}>
          <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 28, color: C.violet}}>{c}</div>
          <div style={{fontSize: 32, fontWeight: 800, marginTop: 10}}>{d}</div>
        </div>; })}
    </div>
    {[0, 2, 4, 6, 8].map(k => <Sfx key={k} at={30 + k * 4} s="tick.wav" v={0.3} />)}
    <In d={84} style={{position: 'absolute', left: 120, bottom: 120, fontSize: 32, color: C.muted}}>그 밖에 PPT 프로·엑셀 분석·견적서 등 — 왼쪽 메뉴 <b style={{color: C.navy}}>스킬</b>에서 전체 목록을 볼 수 있어요.</In>
  </Scene>;
};

// ================= 9. Make your own =================
const MakeIntro = ({dur}) => {
  const f = useCurrentFrame();
  const strike = interpolate(f, [44, 58], [0, 1], {...CL, easing: Easing.out(Easing.cubic)});
  return <Scene dur={dur} dark enter="circle" origin={[1920, 0]}>
    <div style={{position: 'absolute', left: 140, top: 280, width: 1200}}>
      <In><Tag dark>03 나만의 스킬</Tag></In>
      <div style={{position: 'relative', display: 'inline-block', marginTop: 26}}>
        <H size={88} color="#fff"><Typing text="“이 설명, 또 쓰고 있네?”" d={6} cps={22} caret={false} /></H>
        <div style={{position: 'absolute', left: 0, top: '52%', height: 8, borderRadius: 4, background: C.peach, width: (strike * 100) + '%'}} />
      </div>
      <Rise d={60} style={{marginTop: 18}}><H size={88} color="#fff">그럼 <span style={{color: C.peach}}>스킬</span>로 만들 때예요</H></Rise>
    </div>
    <In d={62} y={220} blur={0} cfg={{damping: 11, stiffness: 110}} style={{position: 'absolute', right: 140, bottom: 120}}><Bob><Img src={staticFile('m-cheer.png')} style={{width: 500}} /></Bob></In>
  </Scene>;
};
const STEPS = [
  {t: '할 일 적고, 예전 보고서 올리기', d: '스킬 → 대화로 만들기에서 할 일을 평소 말투로 적고, 예전에 쓴 보고서(HWPX)를 올려요.', img: '10-create-filled.png', w: 860, zoom: [0.5, 0.3]},
  {t: 'AI가 묻는 말에 답하기', d: 'AI가 스킬 초안을 보여 주고, 정할 것을 선택지로 물어봐요.', img: 'c-choice.png', w: 960, zoom: [0.4, 0.5]},
  {t: '“등록해줘” 하면 완성', d: '내 스킬에 /training-report-writer가 생겨요. 아쉬우면 /skill-creator로 고쳐요.', img: 'c-registered.png', w: 900, zoom: [0.3, 0.4]},
  {t: '이제 메모만 주면 한글 파일이 뚝딱', d: '먼저 /hwpx-docs를 불러 두고, 다음 메시지에서 내 스킬과 메모를 보내요.', img: 'c-preview-crop.png', w: 860, zoom: [0.5, 0.2], pan: 300},
];
const STEP_LEN = 114;
const StepPanel = ({s, i}) => {
  const f = useCurrentFrame();
  const kb = interpolate(f, [10, STEP_LEN], [1, 1.1], CL);
  const pan = s.pan ? interpolate(f, [30, STEP_LEN - 10], [0, -s.pan], {...CL, easing: Easing.bezier(0.65, 0, 0.35, 1)}) : 0;
  const out = interpolate(f, [STEP_LEN - 12, STEP_LEN], [0, 1], {...CL, easing: Easing.in(Easing.cubic)});
  const inn = smooth(f, 0);
  return <AbsoluteFill style={{transform: 'translateX(' + ((1 - inn) * 200 - out * 240) + 'px)', opacity: Math.min(1, inn * 1.5) * (1 - out), filter: 'blur(' + out * 8 + 'px)'}}>
    <div style={{position: 'absolute', left: 120, top: 300, width: 700}}>
      <In d={2} s={0.6}><div style={{width: 96, height: 96, borderRadius: 30, background: C.blue, color: '#fff', fontSize: 54, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{i + 1}</div></In>
      <Rise d={6} style={{marginTop: 26}}><H size={58}>{s.t}</H></Rise>
      <In d={14}><div style={{fontSize: 34, lineHeight: 1.55, marginTop: 20}}>{s.d}</div></In>
    </div>
    <In d={8} x={160} y={0} style={{position: 'absolute', left: 880, top: 220}}>
      <Window w={920} h={760} url="gov.wrks.ai/ko/skills">
        <div style={{position: 'absolute', inset: 0, display: 'flex', justifyContent: 'center', alignItems: s.pan ? 'flex-start' : 'center', background: '#F7F9FC'}}>
          <Img src={staticFile(s.img)} style={{width: s.w, transform: 'translateY(' + pan + 'px) scale(' + kb + ')', transformOrigin: (s.zoom[0] * 100) + '% ' + (s.zoom[1] * 100) + '%', borderRadius: 10, boxShadow: '0 8px 24px rgba(7,45,110,.10)'}} />
        </div>
      </Window>
    </In>
  </AbsoluteFill>;
};
const MakeSteps = ({dur}) => {
  const f = useCurrentFrame();
  const prog = STEPS.reduce((acc, _, i) => acc + (i === 0 ? 0 : sp(f, i * STEP_LEN, {damping: 18, stiffness: 110})), 0);
  return <Scene dur={dur}>
    <div style={{position: 'absolute', left: 120, top: 110, width: 1680, height: 120}}>
      <div style={{position: 'absolute', left: 30, right: 30, top: 28, height: 8, borderRadius: 4, background: C.line}} />
      <div style={{position: 'absolute', left: 30, top: 28, height: 8, borderRadius: 4, background: C.blue, width: (prog / 3) * 1620}} />
      {STEPS.map((s, k) => { const on = prog >= k - 0.05; return <div key={k} style={{position: 'absolute', left: k * 540, top: 0, width: 64, height: 64, borderRadius: '50%', background: on ? C.blue : '#fff', border: '4px solid ' + (on ? C.blue : C.line), color: on ? '#fff' : C.muted, fontSize: 30, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: 'scale(' + (Math.round(prog) === k ? 1.15 : 1) + ')'}}>{k + 1}</div>; })}
    </div>
    {STEPS.map((s, i) => <Sequence key={i} from={i * STEP_LEN} durationInFrames={STEP_LEN}><StepPanel s={s} i={i} /></Sequence>)}
  </Scene>;
};

// ================= 10. Rules =================
const Rules = ({dur}) => <Scene dur={dur}>
  <div style={{position: 'absolute', left: 140, top: 110, width: 1180}}>
    <In><Tag>04 꼭 지켜 주세요</Tag></In>
    <Rise d={4} style={{marginTop: 14}}><H size={64}>이것만은 약속해요</H></Rise>
    <div style={{marginTop: 40, display: 'flex', flexDirection: 'column', gap: 24}}>
      {[['개인정보·민감정보는 넣지 않아요', '이름·학번·주민번호·연락처·성적·상담 기록은 ○○○으로'], ['결과는 꼭 확인하고 써요', '날짜·금액·조항 번호는 원문과 대조'], ['밖으로 나가는 문서는 사람이 마지막으로 봐요', '결재 전 담당자 검토']].map(([t, d], k) =>
        <Stamp key={k} d={16 + k * 22} rot={0}><div style={{background: '#fff', borderRadius: 28, padding: '24px 34px', boxShadow: '0 10px 30px rgba(7,45,110,.08)', display: 'flex', gap: 24, alignItems: 'center', border: '2px solid ' + C.line}}>
          <div style={{width: 58, height: 58, borderRadius: '50%', background: C.blue, color: '#fff', fontSize: 34, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none'}}>✓</div>
          <div><div style={{fontSize: 40, fontWeight: 800, color: C.navy}}>{t}</div><div style={{fontSize: 28, color: C.muted, marginTop: 4}}>{d}</div></div>
        </div></Stamp>)}
    </div>
    <In d={100} style={{marginTop: 40}}>
      <div style={{fontSize: 26, fontWeight: 800, color: C.blue, marginBottom: 10}}>알아 두면 좋아요</div>
      <div style={{display: 'flex', gap: 14, flexWrap: 'wrap'}}>
        {['한 메시지에는 스킬 하나만', '스킬 만들 땐 Claude Sonnet 이상', '만든 한글 파일은 직접 열어 확인'].map((t, k) => <In key={t} d={106 + k * 8} x={40} y={0}><div style={{padding: '12px 22px', borderRadius: 99, background: C.green, fontSize: 28, fontWeight: 700}}>{t}</div></In>)}
      </div>
    </In>
  </div>
  <In d={40} y={240} blur={0} cfg={{damping: 11, stiffness: 110}} style={{position: 'absolute', right: 110, bottom: 110}}><Bob><Img src={staticFile('m-cheer.png')} style={{width: 470}} /></Bob></In>
</Scene>;

// ================= 11. Outro =================
const Outro = ({dur}) => {
  const f = useCurrentFrame();
  const sweep = interpolate(f, [34, 80], [-600, 2400], {...CL, easing: Easing.inOut(Easing.cubic)});
  return <Scene dur={dur} enter="circle" origin={[960, 540]}>
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', textAlign: 'center'}}>
      <In s={0.4} y={0} cfg={{damping: 10, stiffness: 150}}><Bob amp={8}><Img src={staticFile('f-smile.png')} style={{width: 230}} /></Bob></In>
      <Rise d={8}><H size={80}>오늘부터 웍스AI, 같이 써 봐요!</H></Rise>
      <In d={18}><div style={{fontSize: 38, color: C.blue, fontWeight: 700, marginTop: 18}}>gov.wrks.ai/ko · 기관 메일로 로그인</div></In>
      <In d={26}><div style={{fontSize: 32, marginTop: 30}}>궁금한 점은 <b style={{color: C.navy}}>정보전산원 강동욱(043-230-3346)</b>에게 물어봐 주세요</div></In>
      <In d={34} s={0.7} style={{marginTop: 44}}><Img src={staticFile('logo.png')} style={{width: 210}} /></In>
    </AbsoluteFill>
    <div style={{position: 'absolute', top: 0, bottom: 0, left: sweep, width: 260, background: 'linear-gradient(90deg,transparent,rgba(255,255,255,.75),transparent)', transform: 'skewX(-18deg)'}} />
    <Sfx at={34} s="chime.wav" v={0.5} />
  </Scene>;
};

// ================= timeline =================
const PLAN = [
  [Hook, 140], [Reveal, 170], [Where, 180], [Agents, AGENT_LEN * 4 + 4], [Tip, 120], [SkillWhat, 180],
  [Slash, 300], [Official, 170], [MakeIntro, 110], [MakeSteps, STEP_LEN * 4 + 4], [Rules, 240], [Outro, 160],
];
let acc = 0;
const TL = PLAN.map(([Comp, d], i) => { const from = i === 0 ? 0 : acc - OVER; acc = from + d; return {Comp, d, from}; });
export const TOTAL = acc;
export const WrksGuide = () => <AbsoluteFill style={{background: C.navy}}>
  {TL.map(({Comp, d, from}, k) => <Sequence key={k} from={from} durationInFrames={d}><Comp dur={d} /></Sequence>)}
</AbsoluteFill>;
