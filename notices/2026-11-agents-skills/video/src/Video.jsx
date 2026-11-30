import React from 'react';
import {AbsoluteFill, Series, Img, staticFile, useCurrentFrame, useVideoConfig, spring, interpolate, Easing} from 'remotion';

const C = {navy:'#072D6E', blue:'#03519C', sky:'#E8F0FA', sky2:'#F4F8FD', peach:'#FFBDA6', peachSoft:'#FFF1EB', ink:'#1A2433', muted:'#6B7686', green:'#E7F6EE'};
const FONT = 'Pretendard, "Apple SD Gothic Neo", sans-serif';

const useIn = (delay = 0, damping = 14) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  return spring({frame: f - delay, fps, config: {damping}});
};
const Fade = ({delay = 0, y = 30, children, style}) => {
  const p = useIn(delay);
  return <div style={{opacity: p, transform: 'translateY(' + (1 - p) * y + 'px)', ...style}}>{children}</div>;
};
const Pop = ({delay = 0, children, style}) => {
  const p = useIn(delay, 10);
  return <div style={{transform: 'scale(' + (0.6 + 0.4 * p) + ')', opacity: Math.min(1, p * 1.5), ...style}}>{children}</div>;
};
const Bob = ({children, style, amp = 10, speed = 30}) => {
  const f = useCurrentFrame();
  return <div style={{transform: 'translateY(' + Math.sin(f / speed * Math.PI) * amp + 'px)', ...style}}>{children}</div>;
};
const Typing = ({text, delay = 0, cps = 22}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  const n = Math.max(0, Math.floor((f - delay) / fps * cps));
  const shown = [...text].slice(0, n).join('');
  const caret = n < [...text].length && Math.floor(f / 8) % 2 === 0;
  return <span>{shown}<span style={{opacity: caret ? 1 : 0}}>|</span></span>;
};
const SceneFade = ({children, dur}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 10, dur - 10, dur], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{opacity: o}}>{children}</AbsoluteFill>;
};
const Light = ({children}) => <AbsoluteFill style={{background: 'linear-gradient(160deg,#FFFFFF 0%,' + C.sky2 + ' 55%,' + C.sky + ' 100%)', fontFamily: FONT, color: C.ink}}>{children}</AbsoluteFill>;
const Dark = ({children}) => <AbsoluteFill style={{background: 'linear-gradient(135deg,' + C.navy + ' 0%,' + C.blue + ' 100%)', fontFamily: FONT, color: '#fff'}}>{children}</AbsoluteFill>;
const Tag = ({children, dark}) => <div style={{display: 'inline-block', padding: '8px 22px', borderRadius: 99, background: dark ? 'rgba(255,255,255,.16)' : C.sky, color: dark ? '#fff' : C.blue, fontWeight: 700, fontSize: 30}}>{children}</div>;
const Title = ({children, size = 72, color = C.navy}) => <div style={{fontSize: size, fontWeight: 800, letterSpacing: -1.5, lineHeight: 1.22, color}}>{children}</div>;
const Shot = ({src, style}) => <div style={{borderRadius: 24, overflow: 'hidden', boxShadow: '0 20px 60px rgba(7,45,110,.18)', border: '2px solid #D8E2EF', background: '#fff', ...style}}><Img src={staticFile(src)} style={{display: 'block', width: '100%'}} /></div>;
const Bubble = ({face, who, children, tone = C.sky, delay = 0, width = 1300}) => (
  <Fade delay={delay} style={{display: 'flex', alignItems: 'flex-start', gap: 26, width}}>
    <Img src={staticFile(face)} style={{width: 120, flex: 'none'}} />
    <div style={{background: tone, borderRadius: 32, padding: '24px 34px', fontSize: 36, lineHeight: 1.5, color: C.ink}}>
      {who ? <div style={{fontSize: 26, fontWeight: 800, color: C.blue, marginBottom: 4}}>{who}</div> : null}
      {children}
    </div>
  </Fade>
);
const Code = ({children}) => <span style={{fontFamily: '"JetBrains Mono", Menlo, monospace', background: C.sky, color: C.blue, padding: '2px 12px', borderRadius: 10, fontWeight: 700}}>{children}</span>;

// 1. Intro
const Intro = ({dur}) => {
  const f = useCurrentFrame();
  const glow = interpolate(f, [0, dur], [0, 40]);
  return <SceneFade dur={dur}><Dark>
    <div style={{position: 'absolute', right: -200 + glow, top: -220, width: 760, height: 760, borderRadius: '50%', background: 'rgba(255,255,255,.07)'}} />
    <div style={{position: 'absolute', left: 140, top: 250, width: 960}}>
      <Fade delay={4}><Tag dark>정보전산원 · 교직원 안내</Tag></Fade>
      <Fade delay={10}><Title size={104} color="#fff">웍스AI에<br /><span style={{color: C.peach}}>새 기능</span>이 생겼어요!</Title></Fade>
      <Fade delay={22}><div style={{fontSize: 40, marginTop: 26, opacity: .95}}>직원 에이전트 4명 · 스킬 기능 안내</div></Fade>
    </div>
    <Pop delay={14} style={{position: 'absolute', right: 110, bottom: 120}}><Bob><Img src={staticFile('m-teach.png')} style={{width: 760}} /></Bob></Pop>
  </Dark></SceneFade>;
};

// 2. Hello
const Hello = ({dur}) => <SceneFade dur={dur}><Light>
  <div style={{position: 'absolute', left: 160, top: 170}}>
    <Fade><Title>안녕하세요, 청라미예요!</Title></Fade>
    <Fade delay={10}><div style={{fontSize: 40, color: C.muted, marginTop: 14}}>오늘은 두 가지를 알려 드릴게요.</div></Fade>
  </div>
  <div style={{position: 'absolute', left: 160, top: 430, display: 'flex', gap: 40}}>
    {[['1', '직원 에이전트 4명', '우리 학교 업무 자료를 미리 넣어 둔 AI 담당자'], ['2', '스킬', '자주 하는 일을 /명령어 하나로']].map(([n, t, d], i) =>
      <Pop key={n} delay={20 + i * 10} style={{width: 640, background: '#fff', borderRadius: 36, padding: '40px 44px', boxShadow: '0 16px 50px rgba(7,45,110,.12)'}}>
        <div style={{width: 72, height: 72, borderRadius: 22, background: C.blue, color: '#fff', fontSize: 42, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{n}</div>
        <div style={{fontSize: 54, fontWeight: 800, color: C.navy, marginTop: 22}}>{t}</div>
        <div style={{fontSize: 32, color: C.muted, marginTop: 8}}>{d}</div>
      </Pop>)}
  </div>
  <Pop delay={30} style={{position: 'absolute', right: 120, bottom: 90}}><Bob amp={8}><Img src={staticFile('m-basic.png')} style={{width: 330}} /></Bob></Pop>
</Light></SceneFade>;

// 3. Where are agents
const Where = ({dur}) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [20, dur], [1, 1.08], {extrapolateLeft: 'clamp'});
  return <SceneFade dur={dur}><Light>
    <div style={{position: 'absolute', left: 120, top: 90}}>
      <Fade><Tag>01 직원 에이전트</Tag></Fade>
      <Fade delay={6}><Title size={64}>첫 화면 아래에서 만나요</Title></Fade>
      <Fade delay={14}><div style={{fontSize: 36, color: C.muted, marginTop: 8}}>직원 에이전트 → 행정 → 카드를 누르면 바로 대화 시작!</div></Fade>
    </div>
    <Fade delay={12} style={{position: 'absolute', left: 310, top: 330, width: 1300}}>
      <div style={{transform: 'scale(' + z + ')', transformOrigin: '50% 30%'}}><Shot src="05-agents.png" /></div>
    </Fade>
  </Light></SceneFade>;
};

// 4. Agent card
const AGENTS = [
  {icon: '공', name: '공문다듬이', when: '공문을 공문서 작성 기준에 맞게 다듬어 줘요', q: '이 공문의 제목과 표현이 적절한지 검토해줘', src: '행정업무운영 규정·실무 편람, 공공언어 바로 쓰기, 한글 맞춤법'},
  {icon: '메', name: '메일다듬이', when: '업무 메일을 받는 사람과 목적에 맞게 다듬어 줘요', q: '외부 기관에 보내는 메일인데 공식적으로 다듬어줘', src: '제목·어조·요청사항 정리, 빠진 일정·첨부 확인'},
  {icon: '예', name: '예산길잡이', when: '예산 집행 기준을 지침과 법령 근거로 알려 줘요', q: '관서업무추진비는 꼭 법인카드로 결제해야 하나요?', src: '예산집행 기본지침 · 대학회계 자체지침 · 2차 추경 (2026. 9. 14. 기준)'},
  {icon: '규', name: '규정길잡이', when: '학내 규정을 조항 근거와 함께 알려 줘요', q: '자퇴하려면 언제까지 신청해야 하나요?', src: '한국교원대학교 규정 · 국가법령정보 (2026. 8. 31. 기준)'},
];
const Agent = ({dur, i}) => {
  const a = AGENTS[i];
  return <SceneFade dur={dur}><Light>
    <div style={{position: 'absolute', left: 120, top: 80, display: 'flex', gap: 14}}>
      {AGENTS.map((x, k) => <div key={k} style={{padding: '8px 24px', borderRadius: 99, fontSize: 28, fontWeight: 700, background: k === i ? C.blue : '#fff', color: k === i ? '#fff' : C.muted, border: '2px solid ' + (k === i ? C.blue : '#D8E2EF')}}>{x.name}</div>)}
    </div>
    <Pop delay={4} style={{position: 'absolute', left: 120, top: 220, width: 760, background: '#fff', borderRadius: 40, padding: '56px 56px', boxShadow: '0 20px 60px rgba(7,45,110,.14)'}}>
      <div style={{width: 120, height: 120, borderRadius: 34, background: C.sky, color: C.blue, fontWeight: 900, fontSize: 64, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{a.icon}</div>
      <div style={{fontSize: 80, fontWeight: 800, color: C.navy, marginTop: 28}}>{a.name}</div>
      <div style={{fontSize: 38, color: C.ink, marginTop: 14, lineHeight: 1.45}}>{a.when}</div>
      <div style={{fontSize: 27, color: C.muted, marginTop: 26, lineHeight: 1.5}}>근거: {a.src}</div>
    </Pop>
    <div style={{position: 'absolute', left: 960, top: 300, width: 840}}>
      <Fade delay={14}><div style={{fontSize: 30, color: C.muted, marginBottom: 16}}>이렇게 물어보세요</div></Fade>
      <Fade delay={18}><div style={{display: 'inline-block', background: C.blue, color: '#fff', fontSize: 44, lineHeight: 1.45, padding: '28px 38px', borderRadius: '40px 40px 40px 10px', fontWeight: 600}}><Typing text={a.q} delay={20} /></div></Fade>
    </div>
    <Pop delay={30} style={{position: 'absolute', right: 120, bottom: 60}}><Bob amp={6}><Img src={staticFile(i % 2 ? 'f-smile.png' : 'f-curious.png')} style={{width: 260}} /></Bob></Pop>
  </Light></SceneFade>;
};

// 5. Agent tip
const AgentTip = ({dur}) => <SceneFade dur={dur}><Light>
  <div style={{position: 'absolute', left: 160, top: 260}}>
    <Fade><Title size={64}>청라미의 꿀팁</Title></Fade>
    <div style={{marginTop: 50, display: 'flex', flexDirection: 'column', gap: 30}}>
      <Bubble face="f-curious.png" tone={C.green} delay={8}>한 대화에는 <b>한 가지 질문</b>만 해 주세요.</Bubble>
      <Bubble face="f-smile.png" tone={C.green} delay={22}>예산·규정 답변은 실제로 쓰기 전에 <b>원문 조항</b>을 한 번 더 확인해요.</Bubble>
    </div>
  </div>
</Light></SceneFade>;

// 6. Skill concept
const SkillWhat = ({dur}) => <SceneFade dur={dur}><Dark>
  <div style={{position: 'absolute', left: 140, top: 140, width: 1000}}>
    <Fade><Tag dark>02 새 기능 · 스킬</Tag></Fade>
    <Fade delay={6}><Title size={84} color="#fff">자주 하는 일,<br />이제 <span style={{color: C.peach}}>/명령어</span> 하나로</Title></Fade>
    <Fade delay={16}><div style={{fontSize: 38, marginTop: 24, opacity: .95, lineHeight: 1.5}}>스킬은 업무 요령을 AI에게 미리 알려 둔 <b>업무 메모장</b>이에요.<br />부를 때마다 같은 방식으로 처리해 줘요.</div></Fade>
    <Fade delay={30} style={{marginTop: 50}}>
      <div style={{display: 'inline-block', background: '#fff', color: C.ink, borderRadius: 26, padding: '26px 40px', fontSize: 46, fontFamily: '"JetBrains Mono", Menlo, monospace', fontWeight: 700, minWidth: 820}}>
        <span style={{color: C.blue}}><Typing text="/hwpx-docs" delay={34} cps={10} /></span>
        <span style={{color: C.muted, fontFamily: FONT, fontWeight: 500, fontSize: 36}}>{' '}<Typing text=" 회의 결과 보고서 만들어줘" delay={66} cps={16} /></span>
      </div>
    </Fade>
  </div>
  <Pop delay={20} style={{position: 'absolute', right: 140, bottom: 140}}><Bob><Img src={staticFile('m-basic.png')} style={{width: 420}} /></Bob></Pop>
</Dark></SceneFade>;

// 7. How to call
const HowCall = ({dur}) => <SceneFade dur={dur}><Light>
  <div style={{position: 'absolute', left: 120, top: 90}}>
    <Fade><Tag>스킬 부르는 법</Tag></Fade>
    <Fade delay={6}><Title size={64}>입력창에 / 를 쳐 보세요</Title></Fade>
  </div>
  <div style={{position: 'absolute', left: 120, top: 330, width: 780, display: 'flex', flexDirection: 'column', gap: 34}}>
    {['첫 화면 입력창에 / 입력', '목록에서 스킬 고르기 (앞글자만 쳐도 OK)', '스킬 이름 뒤에 할 일을 적고 보내기'].map((t, k) =>
      <Fade key={k} delay={14 + k * 14} style={{display: 'flex', alignItems: 'center', gap: 24}}>
        <div style={{width: 70, height: 70, borderRadius: '50%', background: C.peach, color: C.navy, fontSize: 38, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none'}}>{k + 1}</div>
        <div style={{fontSize: 40, fontWeight: 600}}>{t}</div>
      </Fade>)}
  </div>
  <Fade delay={18} style={{position: 'absolute', right: 90, top: 310, width: 880}}><Shot src="06-slash.png" /></Fade>
  <Fade delay={60} style={{position: 'absolute', left: 120, bottom: 90}}>
    <div style={{background: C.peachSoft, border: '3px solid #F7C9B6', borderRadius: 28, padding: '22px 34px', fontSize: 32, display: 'flex', alignItems: 'center', gap: 20}}>
      <Img src={staticFile('f-panic.png')} style={{width: 90}} />
      <span>스킬은 <b>첫 화면 기본 대화창</b>에서! 직원 에이전트 대화에서는 실행되지 않아요.</span>
    </div>
  </Fade>
</Light></SceneFade>;

// 8. Official skills
const SKILLS = [['/hwpx-docs', '한글 문서 만들기'], ['/gaejosik', '개조식 정리'], ['/docx-report', '워드 보고서'], ['/pptx-deck', '발표자료'], ['/xlsx-sheet', '엑셀 양식'], ['/xlsx-merge', '엑셀 취합'], ['/xlsx-compare', '엑셀 대조'], ['/xlsx-survey', '설문 집계'], ['/minwon-reply', '민원 답변'], ['/weekly-merge', '주간보고 취합']];
const Official = ({dur}) => <SceneFade dur={dur}><Light>
  <div style={{position: 'absolute', left: 120, top: 90}}>
    <Fade><Tag>웍스 공식 스킬 16종</Tag></Fade>
    <Fade delay={6}><Title size={64}>이런 스킬을 바로 쓸 수 있어요</Title></Fade>
  </div>
  <div style={{position: 'absolute', left: 120, top: 330, width: 1680, display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 26}}>
    {SKILLS.map(([c, d], k) => <Pop key={c} delay={12 + k * 5} style={{background: '#fff', borderRadius: 28, padding: '30px 26px', boxShadow: '0 12px 36px rgba(7,45,110,.10)', border: '2px solid #E3EAF4'}}>
      <div style={{fontFamily: '"JetBrains Mono", Menlo, monospace', fontWeight: 700, fontSize: 30, color: C.blue}}>{c}</div>
      <div style={{fontSize: 32, fontWeight: 700, marginTop: 10}}>{d}</div>
    </Pop>)}
  </div>
  <Fade delay={70} style={{position: 'absolute', left: 120, bottom: 110, fontSize: 32, color: C.muted}}>왼쪽 메뉴 <b style={{color: C.navy}}>스킬</b>에서 전체 목록을 볼 수 있어요.</Fade>
  <Pop delay={60} style={{position: 'absolute', right: 120, bottom: 40}}><Bob amp={6}><Img src={staticFile('f-smile.png')} style={{width: 220}} /></Bob></Pop>
</Light></SceneFade>;

// 9. Make your own intro
const MakeIntro = ({dur}) => <SceneFade dur={dur}><Dark>
  <div style={{position: 'absolute', left: 140, top: 300, width: 1100}}>
    <Fade><Tag dark>03 나만의 스킬</Tag></Fade>
    <Fade delay={6}><Title size={86} color="#fff">“이 설명 또 쓰고 있네?”<br />그럼 <span style={{color: C.peach}}>스킬</span>로 만들 때예요</Title></Fade>
    <Fade delay={18}><div style={{fontSize: 38, marginTop: 24, opacity: .95}}>교육훈련 결과 보고서 스킬을 실제로 만들어 봤어요.</div></Fade>
  </div>
  <Pop delay={16} style={{position: 'absolute', right: 150, bottom: 150}}><Bob><Img src={staticFile('m-cheer.png')} style={{width: 520}} /></Bob></Pop>
</Dark></SceneFade>;

// 10. Make step
const STEPS = [
  {n: 1, t: '할 일 적고, 예전 보고서 올리기', d: '스킬 → 대화로 만들기에서 할 일을 평소 말투로 적고 예전에 쓴 보고서(HWPX)를 올려요.', img: 'c1'},
  {n: 2, t: 'AI가 묻는 말에 답하기', d: 'AI가 스킬 초안을 보여 주고 정할 것을 선택지로 물어봐요.', img: 'c-choice.png'},
  {n: 3, t: '“등록해줘” 하면 완성', d: '내 스킬에 /training-report-writer가 생겼어요. 아쉬우면 /skill-creator로 대화하며 고쳐요.', img: 'c-registered.png'},
  {n: 4, t: '이제는 메모만 주면 한글 파일이 뚝딱', d: '먼저 /hwpx-docs를 불러 두고, 다음 메시지에서 내 스킬과 메모를 보내요.', img: 'c-preview-crop.png'},
];
const MakeStep = ({dur, i}) => {
  const s = STEPS[i];
  const f = useCurrentFrame();
  const pan = s.img === 'c-preview-crop.png' ? interpolate(f, [20, dur - 10], [0, -260], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.ease)}) : 0;
  const src = s.img === 'c1' ? '10-create-filled.png' : s.img;
  return <SceneFade dur={dur}><Light>
    <div style={{position: 'absolute', left: 120, top: 120, width: 700}}>
      <Fade><div style={{display: 'flex', gap: 12}}>{STEPS.map(x => <div key={x.n} style={{width: 56, height: 10, borderRadius: 99, background: x.n <= s.n ? C.blue : '#D8E2EF'}} />)}</div></Fade>
      <Fade delay={4} style={{marginTop: 34}}><div style={{width: 96, height: 96, borderRadius: 30, background: C.blue, color: '#fff', fontSize: 54, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{s.n}</div></Fade>
      <Fade delay={8} style={{marginTop: 30}}><Title size={60}>{s.t}</Title></Fade>
      <Fade delay={16} style={{marginTop: 22}}><div style={{fontSize: 36, color: C.ink, lineHeight: 1.55}}>{s.d}</div></Fade>
    </div>
    <Fade delay={10} style={{position: 'absolute', left: 900, top: 120, width: 900, height: 840, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{width: s.img === 'c-registered.png' ? 820 : 900, maxHeight: 840, overflow: 'hidden', borderRadius: 24, boxShadow: '0 20px 60px rgba(7,45,110,.18)', border: '2px solid #D8E2EF', background: '#fff'}}>
        <Img src={staticFile(src)} style={{display: 'block', width: '100%', transform: 'translateY(' + pan + 'px)'}} />
      </div>
    </Fade>
  </Light></SceneFade>;
};

// 11. Notes
const Notes = ({dur}) => <SceneFade dur={dur}><Light>
  <div style={{position: 'absolute', left: 160, top: 150}}>
    <Fade><Title size={64}>알아 두면 좋아요</Title></Fade>
    <div style={{marginTop: 50, display: 'flex', flexDirection: 'column', gap: 30}}>
      <Bubble face="f-curious.png" tone={C.green} delay={8}>한 메시지에는 스킬을 <b>하나만</b> 부를 수 있어요.</Bubble>
      <Bubble face="f-smile.png" tone={C.green} delay={22}>스킬을 만들거나 고칠 땐 모델을 <b>Claude Sonnet 이상</b>으로 바꾸면 더 안정적이에요.</Bubble>
      <Bubble face="f-basic.png" tone={C.green} delay={36}>만든 한글 파일은 꼭 <b>직접 열어서</b> 확인하고 써요.</Bubble>
    </div>
  </div>
</Light></SceneFade>;

// 12. Rules
const Rules = ({dur}) => <SceneFade dur={dur}><Light>
  <div style={{position: 'absolute', left: 140, top: 150, width: 1150}}>
    <Fade><Tag>04 꼭 지켜 주세요</Tag></Fade>
    <Fade delay={6}><Title size={64}>이것만은 약속해요</Title></Fade>
    <div style={{marginTop: 50, display: 'flex', flexDirection: 'column', gap: 30}}>
      {[['개인정보·민감정보는 넣지 않아요', '이름·학번·주민번호·연락처·성적·상담 기록은 ○○○으로'], ['결과는 꼭 확인하고 써요', '날짜·금액·조항 번호는 원문과 대조'], ['밖으로 나가는 문서는 사람이 마지막으로 봐요', '결재 전 담당자 검토']].map(([t, d], k) =>
        <Fade key={k} delay={14 + k * 14} style={{background: '#fff', borderRadius: 28, padding: '26px 34px', boxShadow: '0 10px 30px rgba(7,45,110,.08)', display: 'flex', gap: 24, alignItems: 'center'}}>
          <div style={{fontSize: 46, color: C.blue, fontWeight: 900}}>✓</div>
          <div><div style={{fontSize: 40, fontWeight: 800, color: C.navy}}>{t}</div><div style={{fontSize: 30, color: C.muted, marginTop: 4}}>{d}</div></div>
        </Fade>)}
    </div>
  </div>
  <Pop delay={20} style={{position: 'absolute', right: 130, bottom: 130}}><Bob><Img src={staticFile('m-cheer.png')} style={{width: 480}} /></Bob></Pop>
</Light></SceneFade>;

// 13. Outro
const Outro = ({dur}) => <SceneFade dur={dur}><Light>
  <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', textAlign: 'center'}}>
    <Pop><Bob amp={8}><Img src={staticFile('f-smile.png')} style={{width: 240}} /></Bob></Pop>
    <Fade delay={8}><Title size={72}>오늘부터 웍스AI, 같이 써 봐요!</Title></Fade>
    <Fade delay={16}><div style={{fontSize: 36, color: C.muted, marginTop: 18}}>gov.wrks.ai/ko · 기관 메일로 로그인</div></Fade>
    <Fade delay={24}><div style={{fontSize: 32, color: C.ink, marginTop: 34}}>궁금한 점은 <b style={{color: C.navy}}>정보전산원 강동욱(043-230-3346)</b>에게 물어봐 주세요</div></Fade>
    <Fade delay={34} style={{marginTop: 50}}><Img src={staticFile('logo.png')} style={{width: 220}} /></Fade>
  </AbsoluteFill>
</Light></SceneFade>;

const S = 30;
const PLAN = [
  [Intro, 6 * S], [Hello, 6 * S], [Where, 6 * S],
  ...AGENTS.map((_, i) => [(p) => <Agent {...p} i={i} />, 5.5 * S]),
  [AgentTip, 6 * S], [SkillWhat, 8 * S], [HowCall, 8 * S], [Official, 7 * S],
  [MakeIntro, 5 * S],
  ...STEPS.map((_, i) => [(p) => <MakeStep {...p} i={i} />, 6 * S]),
  [Notes, 7 * S], [Rules, 7 * S], [Outro, 6 * S],
];
export const TOTAL = PLAN.reduce((a, [, d]) => a + d, 0);
export const WrksGuide = () => (
  <AbsoluteFill style={{background: '#fff'}}>
    <Series>{PLAN.map(([Comp, d], k) => <Series.Sequence key={k} durationInFrames={d}><Comp dur={d} /></Series.Sequence>)}</Series>
  </AbsoluteFill>
);
