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
      <Rise d={14} style={{marginTop: 24}}><H size={112}>웍스AI,</H></Rise>
      <Rise d={22}><H size={112}><span style={{color: C.blue}}>이렇게 써 보세요!</span></H></Rise>
      <div style={{display: 'flex', gap: 24, marginTop: 48}}>
        <div style={{...chip(52, -1), padding: '20px 34px', borderRadius: 26, background: C.navy, color: '#fff', fontSize: 40, fontWeight: 800}}>직원 에이전트 4종</div>
        <div style={{...chip(62, 1), padding: '20px 34px', borderRadius: 26, background: '#fff', color: C.navy, fontSize: 40, fontWeight: 800, border: '3px solid ' + C.navy}}>나만의 에이전트 · 스킬</div>
      </div>
    </div>
    <Sfx at={52} s="pop.wav" /><Sfx at={62} s="pop.wav" />
    <In d={18} y={260} blur={0} cfg={{damping: 11, stiffness: 110}} style={{position: 'absolute', right: 80, bottom: 70}}><Bob><Img src={staticFile('m-teach.png')} style={{width: 760}} /></Bob></In>
  </Scene>;
};

// Rectangles use the original screenshot's pixel coordinates.
const Walk = ({dur, tag, title, file, crop, cues, wide = false, note, children}) => {
  const f = useCurrentFrame();
  const [x, y, w, h] = crop;
  const scale = Math.min((wide ? 1660 : 975) / w, (wide ? 520 : 820) / h);
  const left = (wide ? 960 : 1300) - w * scale / 2;
  const top = (wide ? 540 : 530) - h * scale / 2;
  const active = cues.filter(([at]) => f >= at).length - 1;
  const keys = [[0, w - 45, h - 25]];
  for (const [at, , bx, by, bw, bh] of cues) {
    const point = [bx + bw * .85 - x, by + bh * .68 - y];
    keys.push([at, ...point], [at + 32, ...point]);
  }
  return <Scene dur={dur}>
    <div style={{position:'absolute', left:120, top:wide ? 74 : 145, width:wide ? 1680 : 640}}>
      <In><Tag>{tag}</Tag></In>
      <Rise d={5} style={{marginTop:22}}><H size={wide ? 62 : 66}>{title}</H></Rise>
    </div>
    <In d={6} style={{position:'absolute', left, top, width:w*scale, height:h*scale, background:'#fff', borderRadius:24, boxShadow:'0 24px 64px rgba(7,45,110,.14)', overflow:'hidden'}}>
      <div style={{position:'absolute', transformOrigin:'0 0', transform:'scale('+scale+')', width:w, height:h}}>
        <Img src={staticFile(file)} style={{position:'absolute', left:-x, top:-y}} />
        {children}
        {cues.map(([at,,bx,by,bw,bh],i) => <div key={at} style={{position:'absolute',left:bx-x,top:by-y,width:bw,height:bh,borderRadius:9,boxShadow:'0 0 0 '+4/scale+'px '+C.blue,background:'rgba(3,81,156,.06)',opacity:active===i ? 1 : 0}} />)}
      </div>
      <Cursor keys={keys.map(([at,a,b])=>[at,a*scale,b*scale])} clicks={cues.map(c=>c[0])} show={[15,dur-18]} />
    </In>
    <div style={{position:'absolute',left:120,top:wide ? 858 : 404,display:'flex',flexDirection:wide?'row':'column',gap:22,width:wide?1680:625}}>
      {cues.map(([at,text],i) => <In key={at} d={8+i*5} y={18} style={{flex:wide?1:undefined}}>
        <div style={{display:'flex',gap:18,alignItems:'center',padding:'20px 24px',borderRadius:22,fontSize:wide?34:36,fontWeight:700,lineHeight:1.35,background:active===i?C.navy:'#fff',color:active===i?'#fff':C.navy}}>
          <span style={{color:active===i?C.peach:C.blue,fontWeight:900}}>0{i+1}</span>{text}
        </div>
      </In>)}
    </div>
    <div style={{position:'absolute',left:122,bottom:wide?54:112,width:wide?1680:620,fontSize:wide?28:32,lineHeight:1.45,color:C.blue,fontWeight:600}}>{note}</div>
  </Scene>;
};

const Home = ({dur}) => <Walk dur={dur} wide tag="01 직원 에이전트" title="왼쪽 메뉴에서 에이전트를 찾아요" file="start.png" crop={[0,0,1248,210]}
  cues={[[32,'에이전트에서 업무 도우미를 골라요',12,30,230,32],[103,'스킬에서 자주 쓰는 업무 요령을 찾아요',12,98,230,32]]}
  note="gov.wrks.ai/ko  ·  웍스AI 첫 화면  ·  2026. 12. 12." />;
const Where = ({dur}) => <Walk dur={dur} wide tag="01 직원 에이전트" title="행정 업무에 맞는 카드를 누르세요" file="05-agents.png" crop={[0,0,913,405]}
  cues={[[28,'직원 에이전트',12,43,89,36],[77,'행정',7,90,50,33],[124,'공문다듬이 선택',10,140,291,118]]}
  note="자주 쓰는 에이전트는 카드 오른쪽 위의 별표를 눌러 즐겨찾기에 담아 두세요." />;
const Mine = ({dur}) => <Walk dur={dur} tag="02 나만의 에이전트" title={<>회의록 도우미를<br/>만들어 볼까요?</>} file="mine.png" crop={[0,0,355,177]}
  cues={[[32,'나만의 에이전트 탭 선택',102,6,112,36],[102,'＋ 에이전트 만들기',9,62,291,104]]}
  note="회의 메모를 보낼 때마다 결정 사항과 할 일을 정리해 주는 도우미예요." />;
const Setup = ({dur}) => <Walk dur={dur} tag="02 나만의 에이전트" title={<>모델을 고르고<br/>이름을 붙여요</>} file="filled.png" crop={[0,0,600,382]}
  cues={[[35,'유형은 대화형으로 두세요',24,119,70,39],[95,'모델은 Auto를 선택해요',24,219,260,40],[155,'이름에 ‘회의록 도우미’를 적어요',24,324,552,40]]}
  note="아이콘과 설명은 건너뛰어도 돼요." />;
const Prompt = ({dur}) => <Walk dur={dur} tag="02 나만의 에이전트" title={<>프롬프트에<br/>맡길 일을 적어요</>} file="filled.png" crop={[0,661,600,252]}
  cues={[[36,'결정 사항을 먼저 요약해 줘.',22,679,88,28],[108,'할 일은 담당자와 기한을 함께 표로 정리해 줘.',24,767,552,106],[202,'메모에 없는 정보는 ‘미정’으로 표시해 줘.',24,767,552,106]]}
  note="한글 파일도 받으려면 만들기를 누르기 전에 아래로 스크롤하세요." />;
const LinkSkill = ({dur}) => <Walk dur={dur} tag="02 나만의 에이전트" title={<>한글 문서 스킬을<br/>연결해요</>} file="link.png" crop={[0,0,600,648]}
  cues={[[32,'웍스 공식 스킬에서 hwpx 검색',24,104,552,36],[101,'hwpx-docs 카드 선택',24,192,272,118],[165,'코드 실행 체크 표시 확인',24,379,272,48],[228,'오른쪽 아래 만들기 선택',514,592,62,36]]}
  note="만든 뒤에는 나만의 에이전트에서 회의록 도우미를 열어 보세요." />;
const TryMemo = ({dur}) => <Scene dur={dur} dark>
  <div style={{position:'absolute',left:145,top:118,width:1630}}>
    <Tag dark>02 회의록 도우미 · 가상 실습 예시</Tag>
    <Rise d={4} style={{marginTop:22}}><H size={66} color="white">메모에 없는 내용은 ‘미정’으로 남았나요?</H></Rise>
    <In d={15} style={{marginTop:40,padding:'28px 42px',borderRadius:24,background:'#ffffff19',fontSize:39,lineHeight:1.55}}>
      신입생 설명회는 3월 5일에 열기로 함. 학생지원팀은 2월 20일까지 안내문 작성.<br/>
      강의실 예약도 필요. <b style={{color:C.peach}}>회의록을 한글 파일로 만들어 줘.</b>
    </In>
    <In d={80} style={{marginTop:34,padding:'32px 48px',background:'white',borderRadius:30,color:C.navy}}>
      <H size={43}>결정 사항　 신입생 설명회를 3월 5일에 열어요.</H>
      {[['할 일','담당자','기한'],['안내문 작성','학생지원팀','2월 20일'],['강의실 예약','미정','미정']].map((row,i)=>
        <In key={i} d={90+i*16} style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',fontSize:36,fontWeight:700,marginTop:14,padding:'15px 26px',borderRadius:12,background:i===0?C.sky:i===2?C.peachSoft:'#fff'}}>{row.map((v,k)=><span key={k}>{v}</span>)}</In>)}
    </In>
    <Sfx at={80} s="pop.wav" />
  </div>
</Scene>;

// ================= 4. Agents (real answers) =================
const S_IMG = 1000 / 792; // image CSS px -> window px
const AG = [
  {name: '공문다듬이', does: '공문을 공문서 작성 기준에 맞게 다듬어 줘요', q: '이 공문의 제목과 표현이 적절한지 검토해줘', chips: ['행정업무 운영·혁신 규정', '행정업무운영실무', '공공언어 바로 쓰기'], img: 'ans-gongmun.png', h: 820, scroll: 150, hl: [[272, 404, 96, '수정 요약'], [404, 434, 122, '제목 제안']]},
  {name: '메일다듬이', does: '받는 사람과 목적에 맞게 다듬고, 빠진 정보를 짚어 줘요', q: '외부 기관에 보내는 메일인데 공식적으로 다듬어줘', chips: ['제목·어조 정리', '요청사항 명확화', '빠진 정보 확인'], img: 'ans-mail.png', h: 809, scroll: 160, hl: [[200, 230, 96, '구체적인 제목'], [456, 586, 122, '고친 이유']]},
  {name: '예산길잡이', does: '지침과 법령을 근거로 예산 집행 기준을 알려 줘요', q: '관서업무추진비는 꼭 법인카드로 결제해야 하나요?', chips: ['예산집행 기본지침', '대학회계 자체지침', '자료 기준 2026. 9. 14.'], img: 'ans-budget.png', h: 578, scroll: 0, hl: [[106, 140, 96, '결론부터'], [146, 240, 122, '지침 근거']]},
  {name: '규정길잡이', does: '학내 규정에서 해당 조항을 찾아 설명해 줘요', q: '일반휴학은 최대 몇 학기까지 할 수 있나요?', chips: ['한국교원대학교 규정', '국가법령정보', '규정 기준 2026. 8. 31.'], img: 'ans-rule.png', h: 763, scroll: 0, hl: [[106, 160, 96, '결론부터'], [162, 296, 122, '근거 조문']]},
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
        {a.chips.map((c, k) => <In key={c} d={96 + k * 5} y={20} s={0.8}><div style={{padding: '10px 20px', borderRadius: 99, background: '#fff', border: '2px solid ' + C.line, fontSize: 24, fontWeight: 700, color: C.blue}}>{k === 0 && a.name !== '메일다듬이' ? '근거 · ' : ''}{c}</div></In>)}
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
      <In d={52}><Tag dark>03 스킬</Tag></In>
      <Rise d={58} style={{marginTop: 22}}><H size={92} color="#fff">자주 하는 일,</H></Rise>
      <Rise d={66}><H size={92} color="#fff">이제 <span style={{color: C.peach}}>/명령어</span> 하나로</H></Rise>
      <In d={80}><div style={{fontSize: 38, marginTop: 30, opacity: .95, lineHeight: 1.5}}>스킬은 AI가 따라 할 <b>업무 요령과 양식</b>을 담은 설명서예요.<br />부를 때마다 같은 방식으로 처리해 줘요.</div></In>
    </div>
    <In d={70} y={200} blur={0} cfg={{damping: 11, stiffness: 110}} style={{position: 'absolute', right: 140, bottom: 120}}><Bob><Img src={staticFile('m-basic.png')} style={{width: 420}} /></Bob></In>
  </Scene>;
};

const Slash = ({dur}) => <Walk dur={dur} wide tag="03 기본 대화창에서 스킬 쓰기" title="입력창에 /hwp를 입력해 보세요" file="06-slash.png" crop={[0,0,916,314]}
  cues={[[32,'/hwp 입력',22,166,62,38],[104,'/hwpx-docs 선택',28,55,319,71],[201,'할 일을 적고 보내기',850,216,49,49]]}
  note="입력 예시  ·  실제 회의 자료 대신 가상 메모로 연습하세요.">
  <Sequence from={120} layout="none">
    <div style={{position:'absolute',left:12,top:0,width:836,height:204,background:'white',borderBottom:'1px solid '+C.line}}>
      <div style={{position:'absolute',left:0,right:0,bottom:0,padding:14,borderTop:'1px solid '+C.line,fontSize:17,color:C.ink}}>
        <b style={{color:C.blue}}>/hwpx-docs</b> <Typing text="설명회는 3월 5일에 열기로 함. 이 메모를 한글 보고서로 만들어 줘." cps={21} sound={false} caret={false}/>
      </div>
    </div>
  </Sequence>
</Walk>;
const Official = ({dur}) => <Walk dur={dur} wide tag="03 웍스 공식 스킬 16종 · 2026. 12. 12." title="왼쪽 메뉴에서 스킬을 눌러도 돼요" file="04-skill-list.png" crop={[0,0,1146,236]}
  cues={[[28,'웍스 공식 스킬',351,11,143,42],[91,'필요한 스킬 찾기',391,74,363,148],[161,'대화에서 쓰기',638,174,109,30]]}
  note="한글 문서, 엑셀 취합, 민원 답변, 발표 자료 만들기 등 업무에 맞게 골라 보세요." />;

// ================= 9. Make your own =================
const MakeIntro = ({dur}) => {
  const f = useCurrentFrame();
  const strike = interpolate(f, [44, 58], [0, 1], {...CL, easing: Easing.out(Easing.cubic)});
  return <Scene dur={dur} dark enter="circle" origin={[1920, 0]}>
    <div style={{position: 'absolute', left: 140, top: 280, width: 1200}}>
      <In><Tag dark>04 나만의 스킬</Tag></In>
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
  {t: '할 일과 보고서 양식 올리기', d: '스킬 → 대화로 만들기에서 할 일을 평소 말투로 적고, 개인정보를 뺀 보고서 양식(HWPX)을 올려요.', img: '10-create-filled.png'},
  {t: 'AI가 묻는 말에 답하기', d: 'AI가 초안을 보여 주고 몇 가지를 물어봐요. 보기에서 고르거나 직접 답을 적으세요.', img: 'c-choice.png'},
  {t: '“등록해줘” 하면 완성', d: '내 스킬에 /training-report-writer가 생겨요. 아쉬우면 /skill-creator로 고쳐요.', img: 'c-registered.png'},
  {t: '한글 파일 열어 보기', d: '먼저 /hwpx-docs를 불러요. 다음 메시지에 내 스킬과 메모를 보내고 한글 파일을 열어 보세요.', img: 'c-preview-crop.png'},
];
const STEP_LEN = 162;
const StepPanel = ({s, i}) => {
  const f = useCurrentFrame();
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
        <div style={{position: 'absolute', inset: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', background: '#F7F9FC'}}>
          <Img src={staticFile(s.img)} style={{width: 870, height: 658, objectFit: 'contain', background: '#fff', borderRadius: 10, boxShadow: '0 8px 24px rgba(7,45,110,.10)'}} />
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
    <In><Tag>05 꼭 지켜 주세요</Tag></In>
    <Rise d={4} style={{marginTop: 14}}><H size={64}>이것만은 약속해요</H></Rise>
    <div style={{marginTop: 40, display: 'flex', flexDirection: 'column', gap: 24}}>
      {[['개인정보·민감정보는 넣지 않아요', '이름·학번·연락처·성적·상담 기록은 빼 주세요'], ['결과는 꼭 확인하고 써요', '날짜·금액·조항 번호는 원문과 대조'], ['외부에 보낼 문서는 담당자가 확인해요', '공문도 결재 전에 꼭 읽어 보세요']].map(([t, d], k) =>
        <Stamp key={k} d={16 + k * 22} rot={0}><div style={{background: '#fff', borderRadius: 28, padding: '24px 34px', boxShadow: '0 10px 30px rgba(7,45,110,.08)', display: 'flex', gap: 24, alignItems: 'center', border: '2px solid ' + C.line}}>
          <div style={{width: 58, height: 58, borderRadius: '50%', background: C.blue, color: '#fff', fontSize: 34, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none'}}>✓</div>
          <div><div style={{fontSize: 40, fontWeight: 800, color: C.navy}}>{t}</div><div style={{fontSize: 28, color: C.muted, marginTop: 4}}>{d}</div></div>
        </div></Stamp>)}
    </div>
    <In d={100} style={{marginTop: 40}}>
      <div style={{fontSize: 26, fontWeight: 800, color: C.blue, marginBottom: 10}}>알아 두면 좋아요</div>
      <div style={{display: 'flex', gap: 14, flexWrap: 'wrap'}}>
        {['한 메시지에는 스킬 하나만', '등록 후 새 대화에서 시험하기', '만든 한글 파일은 직접 열어 확인'].map((t, k) => <In key={t} d={106 + k * 8} x={40} y={0}><div style={{padding: '12px 22px', borderRadius: 99, background: C.green, fontSize: 28, fontWeight: 700}}>{t}</div></In>)}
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
  [Hook, 140], [Reveal, 170], [Home, 200], [Where, 196], [Agents, AGENT_LEN * 4 + 4], [Tip, 140],
  [Mine, 185], [Setup, 236], [Prompt, 299], [LinkSkill, 310], [TryMemo, 300],
  [SkillWhat, 215],
  [Slash, 266], [Official, 240], [MakeIntro, 150], [MakeSteps, STEP_LEN * 4 + 4], [Rules, 288], [Outro, 190],
];
let acc = 0;
const TL = PLAN.map(([Comp, d], i) => { const from = i === 0 ? 0 : acc - OVER; acc = from + d; return {Comp, d, from}; });
export const TOTAL = acc;
export const WrksGuide = () => <AbsoluteFill style={{background: C.navy}}>
  {TL.map(({Comp, d, from}, k) => <Sequence key={k} from={from} durationInFrames={d}><Comp dur={d} /></Sequence>)}
</AbsoluteFill>;
