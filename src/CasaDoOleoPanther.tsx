import {
	AbsoluteFill,
	interpolate,
	spring,
	useCurrentFrame,
	useVideoConfig,
	Sequence,
	Img,
	staticFile,
} from 'remotion';
import {random} from 'remotion';

// ─────────────────────────────────────────────
// PALETA
// ─────────────────────────────────────────────
const C = {
	black: '#060504',
	deepBlack: '#0c0905',
	gold: '#F0A500',
	goldLight: '#FFD060',
	goldDark: '#B07000',
	orange: '#D85800',
	white: '#FFFFFF',
	offWhite: '#F5F0E8',
	gray: '#888880',
};

// ─────────────────────────────────────────────
// UTILS
// ─────────────────────────────────────────────
const fi = (frame: number, [i0, i1]: [number, number], [o0, o1]: [number, number]) =>
	interpolate(frame, [i0, i1], [o0, o1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});

const sp = (frame: number, delay = 0, damping = 12, stiffness = 100) =>
	spring({fps: 30, frame: Math.max(0, frame - delay), config: {damping, stiffness}});

function eio(t: number) {
	return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}
function eased(frame: number, s: number, e: number) {
	return eio(fi(frame, [s, e], [0, 1]));
}

// ─────────────────────────────────────────────
// FUNDO OIL SHIMMER
// ─────────────────────────────────────────────
const OilBg: React.FC<{intensity?: number; tint?: string}> = ({
	intensity = 1,
	tint = C.gold,
}) => {
	const frame = useCurrentFrame();
	const s1 = Math.sin(frame * 0.015) * 0.5 + 0.5;
	const s2 = Math.sin(frame * 0.022 + 1.5) * 0.5 + 0.5;
	const s3 = Math.sin(frame * 0.018 + 3) * 0.5 + 0.5;
	const a1 = Math.round(0.09 * intensity * 255).toString(16).padStart(2, '0');
	const a2 = Math.round(0.05 * intensity * 255).toString(16).padStart(2, '0');
	return (
		<AbsoluteFill>
			<div style={{position: 'absolute', inset: 0, background: C.deepBlack}} />
			<div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse ${600 + s1 * 200}px ${800 + s2 * 200}px at ${40 + s2 * 20}% ${30 + s3 * 20}%, ${tint}${a1}, transparent)`}} />
			<div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse ${500 + s2 * 150}px ${600 + s1 * 100}px at ${60 + s1 * 15}% ${70 + s2 * 15}%, ${C.orange}${a2}, transparent)`}} />
			<div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 100% 120% at 50% 50%, transparent 30%, rgba(0,0,0,0.88) 100%)'}} />
		</AbsoluteFill>
	);
};

// ─────────────────────────────────────────────
// GRID VERTICAL
// ─────────────────────────────────────────────
const Grid: React.FC<{opacity?: number}> = ({opacity = 1}) => {
	const frame = useCurrentFrame();
	const r = fi(frame, [0, 40], [0, 1]);
	return (
		<AbsoluteFill style={{opacity: opacity * r * 0.18}}>
			{[1, 2, 3, 4, 5].map((i) => (
				<div key={`v${i}`} style={{position: 'absolute', left: `${i * (100 / 6)}%`, top: 0, bottom: 0, width: 1, background: `linear-gradient(180deg, transparent, ${C.gold}99 20%, ${C.gold}99 80%, transparent)`}} />
			))}
			{[1, 2, 3, 4, 5, 6, 7].map((i) => (
				<div key={`h${i}`} style={{position: 'absolute', top: `${i * (100 / 8)}%`, left: 0, right: 0, height: 1, background: `linear-gradient(90deg, transparent, ${C.gold}99 20%, ${C.gold}99 80%, transparent)`}} />
			))}
		</AbsoluteFill>
	);
};

// ─────────────────────────────────────────────
// PARTÍCULAS
// ─────────────────────────────────────────────
const Particle: React.FC<{seed: number; total: number}> = ({seed, total}) => {
	const frame = useCurrentFrame();
	const x = random(`x${seed}`) * 1080;
	const size = 5 + random(`sz${seed}`) * 16;
	const speed = 0.25 + random(`sp${seed}`) * 0.65;
	const delay = random(`d${seed}`) * total * 0.5;
	const drift = random(`dr${seed}`) * 80 - 40;
	const bright = 0.35 + random(`br${seed}`) * 0.55;
	const progress = fi(frame, [delay, delay + total * speed], [0, 1]);
	const y = 2000 - progress * 2400;
	const xPos = x + drift * Math.sin(progress * Math.PI * 2);
	const opacity = interpolate(progress, [0, 0.05, 0.85, 1], [0, bright, bright * 0.6, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	if (progress <= 0 || progress >= 1) return null;
	return (
		<div style={{position: 'absolute', left: xPos, top: y, width: size, height: size * 1.4, borderRadius: '50% 50% 45% 45% / 55% 55% 45% 45%', background: `radial-gradient(circle at 35% 30%, ${C.goldLight}, ${C.gold} 50%, ${C.goldDark})`, opacity, boxShadow: `0 0 ${size * 2}px ${C.gold}88`, transform: `rotate(${Math.sin(progress * 6) * 15}deg)`}} />
	);
};

const Particles: React.FC<{count?: number; total?: number}> = ({count = 22, total = 120}) => (
	<AbsoluteFill style={{overflow: 'hidden'}}>
		{Array.from({length: count}).map((_, i) => <Particle key={i} seed={i} total={total} />)}
	</AbsoluteFill>
);

// ─────────────────────────────────────────────
// RAIOS DE LUZ
// ─────────────────────────────────────────────
const Beams: React.FC<{intensity?: number}> = ({intensity = 1}) => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill style={{mixBlendMode: 'screen', overflow: 'hidden'}}>
			{[
				{angle: -20, x: 30, base: 0.1},
				{angle: -8,  x: 46, base: 0.16},
				{angle: 0,   x: 50, base: 0.2},
				{angle: 8,   x: 54, base: 0.16},
				{angle: 20,  x: 70, base: 0.1},
			].map((b, i) => {
				const pulse = Math.sin(frame * 0.02 + i * 1.2) * 0.12 + b.base * intensity;
				const alpha = Math.round(pulse * 255).toString(16).padStart(2, '0');
				return (
					<div key={i} style={{position: 'absolute', left: `${b.x}%`, top: '-10%', width: 100, height: '130%', background: `linear-gradient(180deg, ${C.goldLight}${alpha}, transparent 65%)`, transform: `rotate(${b.angle}deg) translateX(-50%)`, transformOrigin: 'top center', filter: 'blur(24px)'}} />
				);
			})}
		</AbsoluteFill>
	);
};

// ─────────────────────────────────────────────
// LINHA DOURADA
// ─────────────────────────────────────────────
const GoldLine: React.FC<{delay?: number; dur?: number; width?: number; h?: number; center?: boolean}> = ({delay = 0, dur = 28, width = 300, h = 2, center = false}) => {
	const frame = useCurrentFrame();
	const p = eio(fi(frame, [delay, delay + dur], [0, 1]));
	const w = p * width;
	return (
		<div style={{width: w, height: h, background: center ? `linear-gradient(90deg, transparent, ${C.gold}, ${C.goldLight}, ${C.gold}, transparent)` : `linear-gradient(90deg, ${C.gold}, ${C.goldLight}, ${C.gold})`, borderRadius: h, boxShadow: `0 0 ${h * 5}px ${C.gold}88`, marginLeft: center ? (width - w) / 2 : 0}} />
	);
};

// ─────────────────────────────────────────────
// MASK REVEAL
// ─────────────────────────────────────────────
const Reveal: React.FC<{children: React.ReactNode; delay?: number; dur?: number; dir?: 'up' | 'down' | 'left'}> = ({children, delay = 0, dur = 22, dir = 'up'}) => {
	const frame = useCurrentFrame();
	const p = eio(fi(frame, [delay, delay + dur], [0, 1]));
	const tx = dir === 'left' ? `translateX(${(1 - p) * 60}px)` : '';
	const ty = dir === 'up' ? `translateY(${(1 - p) * 110}%)` : dir === 'down' ? `translateY(${-(1 - p) * 110}%)` : '';
	return (
		<div style={{overflow: 'hidden', display: 'inline-block'}}>
			<div style={{transform: `${tx}${ty}`, opacity: dir === 'left' ? p : 1}}>{children}</div>
		</div>
	);
};

// ─────────────────────────────────────────────
// LOGO PANTHER
// ─────────────────────────────────────────────
const Logo: React.FC<{size: number; glow?: boolean; opacity?: number}> = ({size, glow = false, opacity = 1}) => {
	const frame = useCurrentFrame();
	const glowP  = 0.4 + Math.sin(frame * 0.05) * 0.25;
	const border = 0.35 + Math.sin(frame * 0.04) * 0.15;
	const bA     = Math.round(border * 255).toString(16).padStart(2, '0');
	return (
		<div style={{position: 'relative', opacity}}>
			{/* Halo dourado externo */}
			{glow && (
				<div style={{
					position: 'absolute', inset: -16, borderRadius: 24,
					background: `radial-gradient(circle, ${C.gold}${Math.round(glowP * 0.35 * 255).toString(16).padStart(2,'0')}, transparent 70%)`,
					filter: 'blur(20px)',
				}} />
			)}
			{/* Badge com borda dourada */}
			<div style={{
				borderRadius: 20,
				border: `2px solid ${C.gold}${bA}`,
				overflow: 'hidden',
				boxShadow: glow ? `0 0 40px ${C.gold}44, inset 0 0 60px rgba(0,0,0,0.5)` : 'none',
				background: '#000',
			}}>
				<Img
					src={staticFile('panther-logo.jpg')}
					style={{
						width: size,
						height: 'auto',
						display: 'block',
						filter: 'brightness(1.1) contrast(1.05)',
					}}
				/>
			</div>
		</div>
	);
};

// ─────────────────────────────────────────────
// TRANSIÇÃO PREMIUM
// ─────────────────────────────────────────────
const Transition: React.FC = () => {
	const frame = useCurrentFrame();
	const {height} = useVideoConfig();
	const flash = fi(frame, [0, 6, 10], [0, 1, 0]);
	const enter = eio(fi(frame, [2, 12], [0, 1])) * height;
	const exit  = eio(fi(frame, [12, 22], [0, 1])) * height;
	const e2    = eio(fi(frame, [5, 14], [0, 1])) * height;
	const ex2   = eio(fi(frame, [14, 23], [0, 1])) * height;
	return (
		<AbsoluteFill style={{overflow: 'hidden', pointerEvents: 'none'}}>
			<div style={{position: 'absolute', inset: 0, background: C.white, opacity: flash * 0.25}} />
			<div style={{position: 'absolute', left: 0, right: 0, top: -40, height: enter - exit + 60, background: `linear-gradient(135deg, ${C.goldDark}, ${C.gold} 45%, ${C.goldLight})`, transform: `translateY(${exit}px) skewY(-2deg)`, boxShadow: `0 0 60px ${C.gold}88`}} />
			<div style={{position: 'absolute', left: 0, right: 0, top: -20, height: Math.max(0, e2 - ex2 + 30), background: `${C.goldLight}33`, transform: `translateY(${ex2}px) skewY(-2deg)`, filter: 'blur(12px)'}} />
		</AbsoluteFill>
	);
};

// ═══════════════════════════════════════════════════
// CENA 1 — ABERTURA  (frames 0–129)
// ═══════════════════════════════════════════════════
const Scene1: React.FC = () => {
	const frame = useCurrentFrame();
	const logoScale = sp(frame, 10, 9, 72);
	const logoOp    = fi(frame, [10, 28], [0, 1]);
	const lbH       = fi(frame, [0, 28], [220, 0]);      // letterbox
	const ringOp    = fi(frame, [12, 35], [0, 1]);
	const glowP     = 0.35 + Math.sin(frame * 0.06) * 0.25;

	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			<OilBg intensity={1.6} />
			<Grid opacity={0.6} />
			<Particles count={22} total={110} />
			<Beams intensity={1.1} />

			{/* Letterbox */}
			<div style={{position: 'absolute', top: 0, left: 0, right: 0, height: lbH, background: '#000', zIndex: 10}} />
			<div style={{position: 'absolute', bottom: 0, left: 0, right: 0, height: lbH, background: '#000', zIndex: 10}} />

			{/* Conteúdo centrado */}
			<AbsoluteFill style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 0, padding: '0 60px'}}>

				{/* Anéis orbitando */}
				<div style={{position: 'absolute', width: 420, height: 420, borderRadius: '50%', border: `1px solid ${C.gold}44`, transform: `rotate(${frame * 0.35}deg)`, opacity: ringOp * 0.5}} />
				<div style={{position: 'absolute', width: 500, height: 500, borderRadius: '50%', border: `1px solid ${C.gold}22`, transform: `rotate(${-frame * 0.22}deg)`, opacity: ringOp * 0.3}} />

				{/* Glow de fundo */}
				<div style={{position: 'absolute', width: 500, height: 500, borderRadius: '50%', background: `radial-gradient(circle, ${C.gold}${Math.round(glowP * 0.5 * 255).toString(16).padStart(2,'0')}, transparent 70%)`, opacity: logoOp}} />

				{/* LOGO */}
				<div style={{transform: `scale(${logoScale})`, opacity: logoOp, marginBottom: 12}}>
					<Logo size={480} glow />
				</div>

				{/* CASA DO */}
				<div style={{overflow: 'hidden', marginBottom: -14}}>
					<div style={{transform: `translateY(${(1 - eased(frame, 32, 50)) * 110}%)`}}>
						<div style={{fontFamily: '"Arial Black", Impact, sans-serif', fontSize: 76, fontWeight: 900, letterSpacing: 20, color: C.offWhite, textTransform: 'uppercase', opacity: 0.72, textAlign: 'center'}}>
							CASA DO
						</div>
					</div>
				</div>

				{/* ÓLEO */}
				<div style={{overflow: 'hidden', marginBottom: 6}}>
					<div style={{transform: `translateY(${(1 - eased(frame, 40, 58)) * 110}%)`}}>
						<div style={{fontFamily: '"Arial Black", Impact, sans-serif', fontSize: 160, fontWeight: 900, letterSpacing: 16, background: `linear-gradient(135deg, ${C.goldDark}, ${C.gold} 40%, ${C.goldLight} 60%, ${C.gold})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', textTransform: 'uppercase', lineHeight: 1, textAlign: 'center', filter: `drop-shadow(0 4px 28px ${C.gold}44)`}}>
							ÓLEO
						</div>
					</div>
				</div>

				{/* Linha */}
				<div style={{marginBottom: 22, marginTop: 8, display: 'flex', justifyContent: 'center'}}>
					<GoldLine delay={48} dur={24} width={700} h={4} center />
				</div>

				{/* PANTHER */}
				<div style={{overflow: 'hidden', marginBottom: 24}}>
					<div style={{transform: `translateY(${(1 - eased(frame, 54, 70)) * 110}%)`}}>
						<div style={{fontFamily: '"Arial Black", Impact, sans-serif', fontSize: 108, fontWeight: 900, letterSpacing: 24, color: C.offWhite, textTransform: 'uppercase', textAlign: 'center', opacity: 0.88}}>
							PANTHER
						</div>
					</div>
				</div>

				{/* Tagline */}
				<div style={{opacity: fi(frame, [66, 80], [0, 1]), transform: `translateY(${fi(frame, [66, 80], [14, 0])}px)`}}>
					<div style={{fontFamily: 'Arial, sans-serif', fontSize: 30, letterSpacing: 8, color: `${C.gold}cc`, textTransform: 'uppercase', textAlign: 'center'}}>
						Qualidade que move o Brasil
					</div>
				</div>
			</AbsoluteFill>

			{/* Vinheta */}
			<div style={{position: 'absolute', inset: 0, boxShadow: 'inset 0 0 220px rgba(0,0,0,0.75)', pointerEvents: 'none'}} />
		</AbsoluteFill>
	);
};

// ═══════════════════════════════════════════════════
// CENA 2 — SERVIÇOS  (cards 2×2)
// ═══════════════════════════════════════════════════
const services = [
	{
		num: '01',
		title: 'Troca de Óleo',
		items: ['Óleo mineral, semissintético e sintético', 'Troca rápida sem agendamento', 'Verificação completa do nível de fluidos'],
		accent: C.gold,
	},
	{
		num: '02',
		title: 'Filtros e Lubrificantes',
		items: ['Filtro de óleo, ar, combustível e cabine', 'Lubrificantes Panther, Shell, Mobil e mais', 'Produtos originais com nota fiscal'],
		accent: C.goldLight,
	},
	{
		num: '03',
		title: 'Óleo de Motor',
		items: ['Especialistas em motores gasolina, diesel e flex', 'Diagnóstico de consumo e vazamento', 'Indicação correta para cada modelo'],
		accent: C.orange,
	},
	{
		num: '04',
		title: 'Câmbio Manual e Automático',
		items: ['Troca de óleo de câmbio com garantia', 'Atendemos CVT, automatizado e câmbio duplo', 'Mão de obra especializada com 47 anos'],
		accent: C.gold,
	},
];

const ServiceCard: React.FC<{num: string; title: string; items: string[]; accent: string; delay: number; index: number}> = ({num, title, items, accent, delay, index}) => {
	const frame = useCurrentFrame();
	const p    = eio(fi(frame, [delay, delay + 30], [0, 1]));
	const glowP = 0.25 + Math.sin(frame * 0.04 + index * 1.1) * 0.1;
	const borderAlpha = Math.round(glowP * 2 * 255).toString(16).padStart(2, '0');

	return (
		<div style={{
			background: `linear-gradient(150deg, #1e1a10, #110f08)`,
			border: `1px solid ${accent}${borderAlpha}`,
			borderRadius: 24,
			overflow: 'hidden',
			transform: `translateX(${(1 - p) * (index % 2 === 0 ? -80 : 80)}px)`,
			opacity: p,
			position: 'relative',
			boxShadow: `0 20px 50px rgba(0,0,0,0.65), inset 0 1px 0 ${accent}22`,
		}}>
			{/* Faixa topo */}
			<div style={{height: 4, background: `linear-gradient(90deg, transparent 5%, ${accent} 40%, ${C.goldLight} 60%, ${accent} 85%, transparent)`, opacity: glowP * 3}} />

			{/* Glow interno */}
			<div style={{position: 'absolute', top: -60, left: -40, width: 300, height: 300, borderRadius: '50%', background: `radial-gradient(circle, ${accent}0e, transparent 70%)`}} />

			<div style={{padding: '28px 36px 34px', position: 'relative'}}>

				{/* Número como watermark de fundo */}
				<div style={{
					position: 'absolute', right: 20, top: 10,
					fontFamily: '"Arial Black", Impact, sans-serif',
					fontSize: 100, fontWeight: 900, color: accent,
					lineHeight: 1, opacity: 0.07, userSelect: 'none',
				}}>{num}</div>

				{/* Número pequeno */}
				<div style={{
					fontFamily: '"Arial Black", Impact, sans-serif',
					fontSize: 22, fontWeight: 900, color: accent,
					letterSpacing: 8, textTransform: 'uppercase',
					marginBottom: 8, opacity: 0.85,
				}}>— {num} —</div>

				{/* Título grande e pesado */}
				<div style={{
					fontFamily: '"Arial Black", Impact, sans-serif',
					fontSize: 52, fontWeight: 900,
					color: C.offWhite, lineHeight: 1.0,
					textTransform: 'uppercase', letterSpacing: 2,
					marginBottom: 16,
					textShadow: `0 2px 20px rgba(0,0,0,0.6)`,
				}}>{title}</div>

				{/* Linha dourada */}
				<div style={{
					width: fi(frame, [delay + 14, delay + 36], [0, 260]),
					height: 3, borderRadius: 2,
					background: `linear-gradient(90deg, ${accent}, ${C.goldLight}, transparent)`,
					marginBottom: 20,
					boxShadow: `0 0 10px ${accent}88`,
				}} />

				{/* Bullets com tipografia forte */}
				<div style={{display: 'flex', flexDirection: 'column', gap: 14}}>
					{items.map((item, i) => (
						<div key={i} style={{
							display: 'flex', alignItems: 'flex-start', gap: 14,
							opacity: fi(frame, [delay + 22 + i * 12, delay + 40 + i * 12], [0, 1]),
							transform: `translateX(${fi(frame, [delay + 22 + i * 12, delay + 40 + i * 12], [-20, 0])}px)`,
						}}>
							{/* Ícone quadrado dourado */}
							<div style={{
								width: 24, height: 24, borderRadius: 5, flexShrink: 0, marginTop: 4,
								background: `linear-gradient(135deg, ${accent}, ${C.goldDark})`,
								boxShadow: `0 0 10px ${accent}66`,
							}} />
							<span style={{
								fontFamily: '"Arial Black", Arial, sans-serif',
								fontSize: 28, fontWeight: 700,
								color: '#d4cfc5',
								lineHeight: 1.3, letterSpacing: 0.2,
							}}>{item}</span>
						</div>
					))}
				</div>
			</div>
		</div>
	);
};

const Scene2: React.FC = () => {
	const frame = useCurrentFrame();
	const hP = eio(fi(frame, [5, 26], [0, 1]));
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			<OilBg intensity={0.9} />
			<Grid opacity={0.4} />
			<Particles count={12} total={100} />
			<Beams intensity={0.6} />

			<AbsoluteFill style={{display: 'flex', flexDirection: 'column', padding: '90px 44px 60px', gap: 28}}>
				{/* Header */}
				<div style={{transform: `translateY(${(1 - hP) * -28}px)`, opacity: hP, textAlign: 'center', flexShrink: 0}}>
					<div style={{fontFamily: 'Arial', fontSize: 20, letterSpacing: 10, color: C.gold, textTransform: 'uppercase', marginBottom: 10}}>— O que fazemos —</div>
					<div style={{fontFamily: '"Arial Black", Impact, sans-serif', fontSize: 96, fontWeight: 900, color: C.offWhite, letterSpacing: 3, textTransform: 'uppercase', lineHeight: 0.95}}>NOSSOS<br/>SERVIÇOS</div>
					<div style={{marginTop: 18, display: 'flex', justifyContent: 'center'}}><GoldLine delay={10} dur={22} width={700} h={4} center /></div>
				</div>

				{/* Cards empilhados */}
				<div style={{display: 'flex', flexDirection: 'column', gap: 22, flex: 1}}>
					{services.map((s, i) => (
						<ServiceCard key={i} {...s} delay={20 + i * 32} index={i} />
					))}
				</div>
			</AbsoluteFill>

			<div style={{position: 'absolute', inset: 0, boxShadow: 'inset 0 0 200px rgba(0,0,0,0.6)', pointerEvents: 'none'}} />
		</AbsoluteFill>
	);
};

// ═══════════════════════════════════════════════════
// CENA 3 — NÚMEROS (2×2 grid de stats)
// ═══════════════════════════════════════════════════
const stats = [
	{val: 47,   suf: '',  label: 'Anos de\nHistória'},
	{val: 5000, suf: '+', label: 'Clientes\nSatisfeitos'},
	{val: 200,  suf: '+', label: 'Produtos\nem Estoque'},
	{val: 100,  suf: '%', label: 'Satisfação\nGarantida'},
];

const Stat: React.FC<{val: number; suf: string; label: string; delay: number; index: number}> = ({val, suf, label, delay, index}) => {
	const frame = useCurrentFrame();
	const p  = eio(fi(frame, [delay, delay + 32], [0, 1]));
	const nP = fi(frame, [delay + 8, delay + 52], [0, 1]);
	const displayed = Math.round(nP * val);
	const formatted = val >= 1000 ? `${(displayed / 1000).toFixed(displayed >= 1000 ? 0 : 1)}k` : String(displayed);
	const gP = 0.5 + Math.sin(frame * 0.05 + index * 1.5) * 0.3;
	return (
		<div style={{flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, transform: `scale(${0.8 + p * 0.2})`, opacity: p, padding: '32px 12px', background: `linear-gradient(155deg, #161410, #0e0c08)`, borderRadius: 20, border: `1px solid ${C.gold}22`, position: 'relative', overflow: 'hidden', boxShadow: '0 12px 40px rgba(0,0,0,0.5)'}}>
			<div style={{position: 'absolute', top: 0, left: 0, right: 0, height: 4, background: `linear-gradient(90deg, transparent, ${C.gold}, transparent)`, opacity: gP}} />
			<div style={{fontFamily: '"Arial Black", Impact, sans-serif', fontSize: 96, fontWeight: 900, lineHeight: 1, background: `linear-gradient(135deg, ${C.goldDark}, ${C.gold} 40%, ${C.goldLight} 65%, ${C.gold})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', filter: `drop-shadow(0 0 ${Math.round(20 * gP)}px ${C.gold}88)`}}>
				{formatted}{suf}
			</div>
			<div style={{width: fi(frame, [delay + 12, delay + 30], [0, 80]), height: 3, background: `linear-gradient(90deg, transparent, ${C.gold}, transparent)`, boxShadow: `0 0 8px ${C.gold}`}} />
			<div style={{fontFamily: 'Arial, sans-serif', fontSize: 19, letterSpacing: 3, color: C.gray, textTransform: 'uppercase', textAlign: 'center', lineHeight: 1.5, whiteSpace: 'pre-line'}}>{label}</div>
		</div>
	);
};

const Scene3: React.FC = () => {
	const frame = useCurrentFrame();
	const hP = eio(fi(frame, [5, 26], [0, 1]));
	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			<OilBg intensity={1.1} />
			<div style={{position: 'absolute', inset: 0, backgroundImage: `repeating-linear-gradient(-52deg, transparent, transparent 50px, ${C.gold}04 50px, ${C.gold}04 100px)`}} />
			<Grid opacity={0.45} />
			<Particles count={18} total={105} />
			<Beams intensity={0.85} />

			{/* Barras laterais */}
			<div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: fi(frame, [0, 16], [0, 5]), background: `linear-gradient(180deg, transparent, ${C.gold}, ${C.goldLight}, ${C.gold}, transparent)`, boxShadow: `0 0 24px ${C.gold}`}} />
			<div style={{position: 'absolute', right: 0, top: 0, bottom: 0, width: fi(frame, [0, 16], [0, 5]), background: `linear-gradient(180deg, transparent, ${C.gold}, ${C.goldLight}, ${C.gold}, transparent)`, boxShadow: `0 0 24px ${C.gold}`}} />

			<AbsoluteFill style={{display: 'flex', flexDirection: 'column', padding: '100px 48px 80px', gap: 28}}>
				{/* Título */}
				<div style={{transform: `translateY(${(1 - hP) * -28}px)`, opacity: hP, textAlign: 'center'}}>
					<div style={{fontFamily: 'Arial', fontSize: 18, letterSpacing: 10, color: C.gold, textTransform: 'uppercase', marginBottom: 12}}>— Números que provam —</div>
					<div style={{fontFamily: '"Arial Black", Impact, sans-serif', fontSize: 86, fontWeight: 900, color: C.offWhite, letterSpacing: 3, textTransform: 'uppercase', lineHeight: 1}}>Nossa<br/>Autoridade</div>
					<div style={{marginTop: 16, display: 'flex', justifyContent: 'center'}}><GoldLine delay={10} dur={22} width={620} h={4} center /></div>
				</div>

				{/* Stats 2×2 */}
				<div style={{display: 'flex', flexDirection: 'column', gap: 20, flex: 1}}>
					<div style={{display: 'flex', gap: 20, flex: 1}}>
						<Stat {...stats[0]} delay={18} index={0} />
						<Stat {...stats[1]} delay={28} index={1} />
					</div>
					<div style={{display: 'flex', gap: 20, flex: 1}}>
						<Stat {...stats[2]} delay={38} index={2} />
						<Stat {...stats[3]} delay={48} index={3} />
					</div>
				</div>
			</AbsoluteFill>

			<div style={{position: 'absolute', inset: 0, boxShadow: 'inset 0 0 200px rgba(0,0,0,0.65)', pointerEvents: 'none'}} />
		</AbsoluteFill>
	);
};


// ═══════════════════════════════════════════════════
// CENA 5 — CTA FINAL
// ═══════════════════════════════════════════════════
const Scene5: React.FC = () => {
	const frame = useCurrentFrame();
	const glow  = 0.5 + Math.sin(frame * 0.07) * 0.3;
	const beamI = 0.6 + fi(frame, [0, 60], [0, 0.9]);
	const glowA = Math.round(glow * 0.45 * 255).toString(16).padStart(2, '0');
	const boxGA = Math.round(glow * 0.8 * 255).toString(16).padStart(2, '0');

	return (
		<AbsoluteFill style={{overflow: 'hidden'}}>
			<OilBg intensity={2.2} />
			<Particles count={38} total={190} />
			<Beams intensity={beamI} />
			<Grid opacity={0.4} />

			{/* Círculos pulsantes */}
			{[320, 500, 680, 860].map((r, i) => {
				const pulse = Math.sin(frame * 0.035 + i * 0.85) * 0.22 + 0.12;
				return <div key={i} style={{position: 'absolute', left: '50%', top: '35%', width: r, height: r, borderRadius: '50%', border: `1px solid ${C.gold}`, transform: 'translate(-50%, -50%)', opacity: pulse * fi(frame, [0, 25], [0, 1])}} />;
			})}

			{/* Barras topo/base */}
			<div style={{position: 'absolute', top: 0, left: 0, right: 0, height: fi(frame, [0, 12], [0, 6]), background: `linear-gradient(90deg, ${C.goldDark}, ${C.gold}, ${C.goldLight}, ${C.gold}, ${C.goldDark})`, boxShadow: `0 0 30px ${C.gold}`}} />
			<div style={{position: 'absolute', bottom: 0, left: 0, right: 0, height: fi(frame, [0, 12], [0, 6]), background: `linear-gradient(90deg, ${C.goldDark}, ${C.gold}, ${C.goldLight}, ${C.gold}, ${C.goldDark})`, boxShadow: `0 0 30px ${C.gold}`}} />

			{/* LAYOUT OCUPA TELA TODA: topo ao rodapé */}
			<AbsoluteFill style={{
				display: 'flex', flexDirection: 'column',
				alignItems: 'center', justifyContent: 'space-between',
				padding: '80px 56px 90px',
			}}>

				{/* ── LOGO GRANDE ── */}
				<div style={{transform: `scale(${sp(frame, 5, 9, 72)})`, opacity: fi(frame, [5, 20], [0, 1])}}>
					<Logo size={500} glow />
				</div>

				{/* ── NOME DA MARCA ── */}
				<div style={{textAlign: 'center', width: '100%'}}>
					<div style={{overflow: 'hidden', marginBottom: -12}}>
						<div style={{transform: `translateY(${(1 - eased(frame, 14, 30)) * 110}%)`}}>
							<div style={{fontFamily: '"Arial Black", Impact, sans-serif', fontSize: 76, fontWeight: 900, letterSpacing: 12, color: C.offWhite, textTransform: 'uppercase', opacity: 0.7}}>CASA DO ÓLEO</div>
						</div>
					</div>
					<div style={{overflow: 'hidden', marginBottom: 16}}>
						<div style={{transform: `translateY(${(1 - eased(frame, 20, 36)) * 110}%)`}}>
							<div style={{fontFamily: '"Arial Black", Impact, sans-serif', fontSize: 172, fontWeight: 900, letterSpacing: 8, background: `linear-gradient(135deg, ${C.goldDark}, ${C.gold} 35%, ${C.goldLight} 55%, ${C.gold} 75%, ${C.goldDark})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', textTransform: 'uppercase', lineHeight: 0.92}}>PANTHER</div>
						</div>
					</div>
					<div style={{display: 'flex', justifyContent: 'center'}}>
						<GoldLine delay={28} dur={20} width={860} h={5} center />
					</div>
				</div>

				{/* ── CTA + CONTATOS ── */}
				<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 32, width: '100%'}}>

					{/* BOTÃO */}
					<div style={{transform: `scale(${sp(frame, 40, 8, 58)})`, opacity: fi(frame, [40, 54], [0, 1]), width: '100%'}}>
						<div style={{position: 'relative'}}>
							<div style={{position: 'absolute', inset: -20, borderRadius: 24, background: `radial-gradient(circle, ${C.gold}${glowA}, transparent)`, filter: 'blur(24px)'}} />
							<div style={{position: 'relative', background: `linear-gradient(135deg, ${C.goldDark}, ${C.gold} 40%, ${C.goldLight} 60%, ${C.gold})`, borderRadius: 20, padding: '38px 0', fontFamily: '"Arial Black", Impact, sans-serif', fontSize: 54, fontWeight: 900, color: C.black, textTransform: 'uppercase', letterSpacing: 4, textAlign: 'center', boxShadow: `0 14px 50px ${C.gold}${boxGA}, inset 0 2px 0 ${C.goldLight}`}}>
								VENHA NOS VISITAR!
							</div>
						</div>
					</div>

					{/* CONTATOS */}
					<div style={{display: 'flex', flexDirection: 'column', gap: 28, alignItems: 'center', width: '100%', opacity: fi(frame, [58, 74], [0, 1]), transform: `translateY(${fi(frame, [58, 74], [20, 0])}px)`}}>
						{/* Separador */}
						<div style={{width: '80%', height: 1, background: `linear-gradient(90deg, transparent, ${C.gold}66, transparent)`}} />

						<div style={{fontFamily: '"Arial Black", Impact, sans-serif', fontSize: 58, fontWeight: 900, color: C.goldLight, letterSpacing: 4, textAlign: 'center'}}>
							(13) 3252-2556
						</div>

						<div style={{fontFamily: 'Arial, sans-serif', fontSize: 30, color: C.gray, letterSpacing: 2, textAlign: 'center', lineHeight: 1.5}}>
							Rua Carvalho de Mendonça, 446{'\n'}Marapé — Santos / SP
						</div>

						<div style={{fontFamily: '"Arial Black", sans-serif', fontSize: 36, fontWeight: 900, color: `${C.offWhite}cc`, letterSpacing: 3, textAlign: 'center'}}>
							@casadooleopanther
						</div>
					</div>
				</div>
			</AbsoluteFill>

			<div style={{position: 'absolute', inset: 0, boxShadow: 'inset 0 0 260px rgba(0,0,0,0.72)', pointerEvents: 'none'}} />
		</AbsoluteFill>
	);
};

// ═══════════════════════════════════════════════════
// COMPOSIÇÃO FINAL — 1080×1920 REELS
//
// Cena 1  (Abertura):  0   → 179   = 6s
// Trans 1:             155 → 184
// Cena 2  (Serviços):  175 → 454   = 9.3s  ← mais tempo pra ler
// Trans 2:             430 → 459
// Cena 3  (Números):   450 → 629   = 6s
// Trans 3:             605 → 634
// Cena 4  (Produto):   625 → 804   = 6s
// Trans 4:             780 → 809
// Cena 5  (CTA):       800 → 989   = 6.3s
// Total:  990 frames ≈ 33s
// ═══════════════════════════════════════════════════
export const CasaDoOleoPanther: React.FC = () => (
	<AbsoluteFill style={{background: C.black}}>
		<Sequence from={0}   durationInFrames={180}><Scene1 /></Sequence>
		<Sequence from={155} durationInFrames={30}><Transition /></Sequence>
		<Sequence from={175} durationInFrames={360}><Scene2 /></Sequence>
		<Sequence from={510} durationInFrames={30}><Transition /></Sequence>
		<Sequence from={530} durationInFrames={180}><Scene3 /></Sequence>
		<Sequence from={685} durationInFrames={30}><Transition /></Sequence>
		<Sequence from={705} durationInFrames={190}><Scene5 /></Sequence>
	</AbsoluteFill>
);
