import {
	AbsoluteFill,
	interpolate,
	spring,
	useCurrentFrame,
	useVideoConfig,
	random,
} from 'remotion';
import {
	TransitionSeries,
	springTiming,
	linearTiming,
} from '@remotion/transitions';
import {wipe} from '@remotion/transitions/wipe';
import {slide} from '@remotion/transitions/slide';

type Props = {
	title: string;
	subtitle: string;
	accentColor: string;
};

// ─── Primitives ───────────────────────────────────────────────────────────────

const FilmGrain: React.FC = () => null;

const Scanlines: React.FC = () => (
	<AbsoluteFill
		style={{
			backgroundImage:
				'repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(0,0,0,0.08) 3px, rgba(0,0,0,0.08) 4px)',
			pointerEvents: 'none',
		}}
	/>
);

// ─── Animated char-by-char text ───────────────────────────────────────────────

const AnimatedText: React.FC<{
	text: string;
	style?: React.CSSProperties;
	startFrame?: number;
	stagger?: number;
}> = ({text, style, startFrame = 0, stagger = 3}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();

	return (
		<span style={{display: 'inline-block', ...style}}>
			{text.split('').map((char, i) => {
				const charFrame = Math.max(0, frame - startFrame - i * stagger);
				const y = spring({fps, frame: charFrame, config: {damping: 100, stiffness: 120}});
				const opacity = interpolate(charFrame, [0, 8], [0, 1], {
					extrapolateLeft: 'clamp',
					extrapolateRight: 'clamp',
				});
				return (
					<span
						key={i}
						style={{
							display: 'inline-block',
							transform: `translateY(${(1 - y) * 80}px)`,
							opacity,
							whiteSpace: 'pre',
						}}
					>
						{char}
					</span>
				);
			})}
		</span>
	);
};

// ─── Animated counter ─────────────────────────────────────────────────────────

const Counter: React.FC<{
	target: number;
	suffix?: string;
	style?: React.CSSProperties;
	startFrame?: number;
}> = ({target, suffix = '', style, startFrame = 0}) => {
	const frame = useCurrentFrame();
	const adjusted = Math.max(0, frame - startFrame);
	const eased = interpolate(adjusted, [0, 50], [0, target], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	return (
		<span style={style}>
			{Math.floor(eased)}
			{suffix}
		</span>
	);
};

// ─── Speed lines ──────────────────────────────────────────────────────────────

const SpeedLines: React.FC<{opacity?: number}> = () => null;

// ─── Geometric orbs ───────────────────────────────────────────────────────────

const FloatingOrbs: React.FC<{accentColor: string}> = ({accentColor}) => {
	const frame = useCurrentFrame();
	const orbs = [
		{x: 0.15, y: 0.2, size: 320, seed: 'a', delay: 0},
		{x: 0.82, y: 0.7, size: 480, seed: 'b', delay: 5},
		{x: 0.5, y: 0.85, size: 200, seed: 'c', delay: 10},
	];

	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			{orbs.map((o, i) => {
				const prog = spring({
					fps: 30,
					frame: Math.max(0, frame - o.delay),
					config: {damping: 300, stiffness: 30},
				});
				const drift = Math.sin((frame + i * 40) * 0.02) * 20;
				return (
					<div
						key={i}
						style={{
							position: 'absolute',
							left: `${o.x * 100}%`,
							top: `${o.y * 100}%`,
							width: o.size,
							height: o.size,
							borderRadius: '50%',
							background: `radial-gradient(circle, ${accentColor}30 0%, transparent 70%)`,
							transform: `translate(-50%, -50%) translateY(${drift}px) scale(${prog})`,
						}}
					/>
				);
			})}
		</AbsoluteFill>
	);
};

// ─── Scene 1 – Cinematic Hero ─────────────────────────────────────────────────

const HeroScene: React.FC<Props> = ({title, subtitle, accentColor}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();

	// Glitch frames
	const glitchActive = (frame >= 12 && frame <= 14) || (frame >= 28 && frame <= 29);
	const glitchX = glitchActive ? (random(`gx-${frame}`) - 0.5) * 24 : 0;
	const glitchClipY = glitchActive ? random(`gy-${frame}`) * 100 : 50;

	const lineScale = spring({fps, frame: Math.max(0, frame - 30), config: {damping: 200, stiffness: 60}});
	const subtitleOpacity = interpolate(frame, [38, 55], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});

	const vignette = interpolate(frame, [0, 20], [1, 0], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});

	return (
		<AbsoluteFill style={{background: '#080808', overflow: 'hidden'}}>
			<FloatingOrbs accentColor={accentColor} />
			<SpeedLines opacity={0.08} />

			{/* Grid */}
			<AbsoluteFill
				style={{
					backgroundImage: `linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px),
						linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)`,
					backgroundSize: '96px 96px',
				}}
			/>

			{/* Center content */}
			<AbsoluteFill style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
				{/* Glitch title */}
				<div style={{position: 'relative'}}>
					{/* Red glitch layer */}
					{glitchActive && (
						<div
							style={{
								position: 'absolute',
								top: 0,
								left: glitchX + 6,
								fontSize: 128,
								fontWeight: 900,
								fontFamily: 'system-ui, sans-serif',
								letterSpacing: -4,
								color: '#ff000060',
								clipPath: `inset(${glitchClipY - 8}% 0 ${100 - glitchClipY - 8}% 0)`,
								userSelect: 'none',
							}}
						>
							{title}
						</div>
					)}
					{/* Blue glitch layer */}
					{glitchActive && (
						<div
							style={{
								position: 'absolute',
								top: 0,
								left: glitchX - 6,
								fontSize: 128,
								fontWeight: 900,
								fontFamily: 'system-ui, sans-serif',
								letterSpacing: -4,
								color: '#0044ff60',
								clipPath: `inset(${glitchClipY + 4}% 0 ${100 - glitchClipY - 4}% 0)`,
								userSelect: 'none',
							}}
						>
							{title}
						</div>
					)}
					<AnimatedText
						text={title}
						style={{
							fontSize: 128,
							fontWeight: 900,
							fontFamily: 'system-ui, sans-serif',
							letterSpacing: -4,
							color: '#ffffff',
							display: 'block',
						}}
					/>
				</div>

				{/* Accent line */}
				<div
					style={{
						height: 4,
						width: 200,
						background: `linear-gradient(90deg, transparent, ${accentColor}, transparent)`,
						transform: `scaleX(${lineScale})`,
						transformOrigin: 'center',
						marginTop: 12,
						marginBottom: 20,
					}}
				/>

				<div
					style={{
						fontSize: 28,
						fontWeight: 300,
						color: '#888',
						fontFamily: 'system-ui, sans-serif',
						letterSpacing: 10,
						textTransform: 'uppercase',
						opacity: subtitleOpacity,
					}}
				>
					{subtitle}
				</div>
			</AbsoluteFill>

			{/* Vignette flash on entry */}
			<AbsoluteFill
				style={{
					background: '#080808',
					opacity: vignette,
					pointerEvents: 'none',
				}}
			/>

			<FilmGrain />
			<Scanlines />
		</AbsoluteFill>
	);
};

// ─── Scene 2 – Stats ──────────────────────────────────────────────────────────

const StatCard: React.FC<{
	value: number;
	suffix: string;
	label: string;
	delay: number;
	accentColor: string;
}> = ({value, suffix, label, delay, accentColor}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();

	const pop = spring({
		fps,
		frame: Math.max(0, frame - delay),
		config: {damping: 120, stiffness: 80},
	});
	const opacity = interpolate(frame, [delay, delay + 12], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	const borderOpacity = interpolate(frame, [delay + 10, delay + 30], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});

	return (
		<div
			style={{
				transform: `scale(${pop})`,
				opacity,
				textAlign: 'center',
				padding: '48px 60px',
				border: `1px solid ${accentColor}`,
				borderOpacity,
				borderColor: `rgba(230,57,70,${borderOpacity})`,
				borderRadius: 4,
				minWidth: 280,
				background: 'rgba(255,255,255,0.02)',
				backdropFilter: 'blur(4px)',
			}}
		>
			<div
				style={{
					fontSize: 88,
					fontWeight: 800,
					fontFamily: 'system-ui, sans-serif',
					color: accentColor,
					lineHeight: 1,
				}}
			>
				<Counter target={value} suffix={suffix} startFrame={delay} />
			</div>
			<div
				style={{
					fontSize: 18,
					fontWeight: 400,
					color: '#666',
					fontFamily: 'system-ui, sans-serif',
					textTransform: 'uppercase',
					letterSpacing: 4,
					marginTop: 16,
				}}
			>
				{label}
			</div>
		</div>
	);
};

const StatsScene: React.FC<{accentColor: string}> = ({accentColor}) => {
	const frame = useCurrentFrame();

	const titleOpacity = interpolate(frame, [0, 20], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});

	return (
		<AbsoluteFill
			style={{
				background: '#080808',
				display: 'flex',
				flexDirection: 'column',
				alignItems: 'center',
				justifyContent: 'center',
				gap: 60,
				overflow: 'hidden',
			}}
		>
			<FloatingOrbs accentColor={accentColor} />

			<div
				style={{
					fontSize: 20,
					fontWeight: 300,
					color: '#555',
					fontFamily: 'system-ui, sans-serif',
					letterSpacing: 8,
					textTransform: 'uppercase',
					opacity: titleOpacity,
				}}
			>
				Números que falam por si
			</div>

			<div style={{display: 'flex', gap: 40, position: 'relative'}}>
				<StatCard value={200} suffix="+" label="Modelos" delay={8} accentColor={accentColor} />
				<StatCard value={15} suffix="+" label="Anos no mercado" delay={18} accentColor={accentColor} />
				<StatCard value={100} suffix="%" label="Financiamento" delay={28} accentColor={accentColor} />
			</div>

			<FilmGrain />
			<Scanlines />
		</AbsoluteFill>
	);
};

// ─── Scene 3 – Features ───────────────────────────────────────────────────────

const FeatureRow: React.FC<{text: string; delay: number; accentColor: string}> = ({
	text,
	delay,
	accentColor,
}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();

	const x = spring({
		fps,
		frame: Math.max(0, frame - delay),
		config: {damping: 150, stiffness: 80},
	});
	const opacity = interpolate(frame, [delay, delay + 12], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	const dotScale = spring({
		fps,
		frame: Math.max(0, frame - delay - 6),
		config: {damping: 200},
	});

	return (
		<div
			style={{
				display: 'flex',
				alignItems: 'center',
				gap: 24,
				transform: `translateX(${(1 - x) * -120}px)`,
				opacity,
			}}
		>
			<div
				style={{
					width: 12,
					height: 12,
					borderRadius: '50%',
					background: accentColor,
					flexShrink: 0,
					transform: `scale(${dotScale})`,
					boxShadow: `0 0 12px ${accentColor}`,
				}}
			/>
			<span
				style={{
					fontSize: 32,
					fontWeight: 400,
					color: '#cccccc',
					fontFamily: 'system-ui, sans-serif',
				}}
			>
				{text}
			</span>
		</div>
	);
};

const FeaturesScene: React.FC<{accentColor: string}> = ({accentColor}) => {
	const features = [
		'Revisados e com garantia',
		'Documentação em dia',
		'Entrada facilitada',
		'Troca de veículos',
		'Atendimento personalizado',
	];

	return (
		<AbsoluteFill
			style={{
				background: '#080808',
				display: 'flex',
				flexDirection: 'column',
				alignItems: 'flex-start',
				justifyContent: 'center',
				padding: '0 220px',
				overflow: 'hidden',
			}}
		>
			<FloatingOrbs accentColor={accentColor} />

			<div style={{position: 'relative', zIndex: 1}}>
				<div
					style={{
						width: 48,
						height: 4,
						background: accentColor,
						borderRadius: 2,
						marginBottom: 40,
						boxShadow: `0 0 20px ${accentColor}`,
					}}
				/>
				<div style={{display: 'flex', flexDirection: 'column', gap: 36}}>
					{features.map((f, i) => (
						<FeatureRow key={f} text={f} delay={i * 10} accentColor={accentColor} />
					))}
				</div>
			</div>

			<FilmGrain />
			<Scanlines />
		</AbsoluteFill>
	);
};

// ─── Scene 4 – Cinematic CTA ──────────────────────────────────────────────────

const CTAScene: React.FC<Props> = ({title, accentColor}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();

	const scale = spring({fps, frame, config: {damping: 200, stiffness: 50}});
	const opacity = interpolate(frame, [0, 18], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	const btnOpacity = interpolate(frame, [20, 38], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});

	const pulse = interpolate(frame % 45, [0, 22, 45], [1, 1.06, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	const glow = interpolate(frame % 45, [0, 22, 45], [20, 40, 20], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});

	return (
		<AbsoluteFill
			style={{
				background: '#080808',
				display: 'flex',
				flexDirection: 'column',
				alignItems: 'center',
				justifyContent: 'center',
				overflow: 'hidden',
			}}
		>
			<SpeedLines opacity={0.06} />
			<FloatingOrbs accentColor={accentColor} />

			<div
				style={{
					position: 'relative',
					zIndex: 1,
					textAlign: 'center',
					transform: `scale(${scale})`,
					opacity,
				}}
			>
				<div
					style={{
						fontSize: 22,
						fontWeight: 300,
						color: '#555',
						fontFamily: 'system-ui, sans-serif',
						letterSpacing: 8,
						textTransform: 'uppercase',
						marginBottom: 20,
					}}
				>
					{title}
				</div>
				<div
					style={{
						fontSize: 72,
						fontWeight: 800,
						color: '#ffffff',
						fontFamily: 'system-ui, sans-serif',
						lineHeight: 1.1,
						letterSpacing: -2,
						marginBottom: 48,
					}}
				>
					Encontre seu<br />
					<span style={{color: accentColor}}>veículo ideal</span>
				</div>

				<div
					style={{
						display: 'inline-block',
						background: accentColor,
						color: '#ffffff',
						fontSize: 26,
						fontWeight: 600,
						fontFamily: 'system-ui, sans-serif',
						padding: '22px 72px',
						borderRadius: 6,
						opacity: btnOpacity,
						transform: `scale(${pulse})`,
						boxShadow: `0 0 ${glow}px ${accentColor}88`,
						letterSpacing: 1,
					}}
				>
					Fale conosco agora
				</div>
			</div>

			<FilmGrain />
			<Scanlines />
		</AbsoluteFill>
	);
};

// ─── Root composition ─────────────────────────────────────────────────────────

export const IntroVideo: React.FC<Props> = ({title, subtitle, accentColor}) => {
	return (
		<TransitionSeries>
			<TransitionSeries.Sequence durationInFrames={90}>
				<HeroScene title={title} subtitle={subtitle} accentColor={accentColor} />
			</TransitionSeries.Sequence>

			<TransitionSeries.Transition
				timing={springTiming({config: {damping: 200, stiffness: 60}})}
				presentation={wipe({direction: 'from-left'})}
			/>

			<TransitionSeries.Sequence durationInFrames={80}>
				<StatsScene accentColor={accentColor} />
			</TransitionSeries.Sequence>

			<TransitionSeries.Transition
				timing={springTiming({config: {damping: 200, stiffness: 60}})}
				presentation={slide({direction: 'from-right'})}
			/>

			<TransitionSeries.Sequence durationInFrames={80}>
				<FeaturesScene accentColor={accentColor} />
			</TransitionSeries.Sequence>

			<TransitionSeries.Transition
				timing={linearTiming({durationInFrames: 20})}
				presentation={wipe({direction: 'from-bottom'})}
			/>

			<TransitionSeries.Sequence durationInFrames={80}>
				<CTAScene title={title} subtitle={subtitle} accentColor={accentColor} />
			</TransitionSeries.Sequence>
		</TransitionSeries>
	);
};
