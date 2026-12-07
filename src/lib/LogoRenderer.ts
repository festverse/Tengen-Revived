import Canvas, { CanvasRenderingContext2D } from 'canvas';
import { MessageType } from './BaileysCompat';
import type { ISimplifiedMessage } from '../typings';

export type LogoTheme =
	| 'blackpink'
	| 'box'
	| 'candy'
	| 'christmas'
	| 'crack'
	| 'deepsea'
	| 'devil'
	| 'fiction'
	| 'foggywindow'
	| 'glitch'
	| 'graffitiart'
	| 'harrypotter'
	| 'horror'
	| 'metaldark'
	| 'thunder'
	| 'transformer';

interface IThemeSpec {
	bg: [string, string, string];
	fill: [string, string];
	stroke: string;
	glow: string;
	fontFamily: string;
	accent:
		| 'blackpink'
		| 'box'
		| 'candy'
		| 'snow'
		| 'crack'
		| 'bubbles'
		| 'wings'
		| 'grid'
		| 'fog'
		| 'glitch'
		| 'spray'
		| 'magic'
		| 'horror'
		| 'metal'
		| 'lightning'
		| 'cyber';
	uppercase?: boolean;
}

const THEMES: Record<LogoTheme, IThemeSpec> = {
	blackpink: {
		bg: ['#0d060a', '#1b0913', '#0a0408'],
		fill: ['#ff6aa9', '#ff9ecd'],
		stroke: '#11060b',
		glow: '#ff3d8b',
		fontFamily: 'sans-serif',
		accent: 'blackpink',
		uppercase: true,
	},
	box: {
		bg: ['#131824', '#1f293d', '#0f141e'],
		fill: ['#ffffff', '#94b8ff'],
		stroke: '#2e4a80',
		glow: '#528bff',
		fontFamily: 'sans-serif',
		accent: 'box',
		uppercase: true,
	},
	candy: {
		bg: ['#380915', '#681127', '#26060f'],
		fill: ['#ffffff', '#ffd1dc'],
		stroke: '#d91f48',
		glow: '#ff5c8a',
		fontFamily: 'sans-serif',
		accent: 'candy',
	},
	christmas: {
		bg: ['#082414', '#124226', '#061a0e'],
		fill: ['#ffe082', '#ffb300'],
		stroke: '#8a1c1c',
		glow: '#ffd54f',
		fontFamily: 'serif',
		accent: 'snow',
	},
	crack: {
		bg: ['#1f1f21', '#353538', '#151517'],
		fill: ['#e4e4e7', '#8f9096'],
		stroke: '#18181b',
		glow: '#71717a',
		fontFamily: 'serif',
		accent: 'crack',
		uppercase: true,
	},
	deepsea: {
		bg: ['#021324', '#063354', '#020f1c'],
		fill: ['#9be7ff', '#1e88e5'],
		stroke: '#013a63',
		glow: '#00e5ff',
		fontFamily: 'sans-serif',
		accent: 'bubbles',
		uppercase: true,
	},
	devil: {
		bg: ['#140205', '#32050d', '#0c0103'],
		fill: ['#ff5252', '#ff1744'],
		stroke: '#4a000d',
		glow: '#ff1744',
		fontFamily: 'serif',
		accent: 'wings',
		uppercase: true,
	},
	fiction: {
		bg: ['#05081f', '#12184a', '#070417'],
		fill: ['#7df9ff', '#b388ff'],
		stroke: '#1d2b64',
		glow: '#00e5ff',
		fontFamily: 'sans-serif',
		accent: 'grid',
		uppercase: true,
	},
	foggywindow: {
		bg: ['#1f2d38', '#3e5363', '#23323d'],
		fill: ['#eef6fc', '#b6cede'],
		stroke: '#526b7d',
		glow: '#dcecf7',
		fontFamily: 'serif',
		accent: 'fog',
	},
	glitch: {
		bg: ['#08080c', '#12121a', '#06060a'],
		fill: ['#ffffff', '#e0e7ff'],
		stroke: '#18181b',
		glow: '#00f5d4',
		fontFamily: 'monospace',
		accent: 'glitch',
		uppercase: true,
	},
	graffitiart: {
		bg: ['#1a1326', '#2b1d42', '#140f1f'],
		fill: ['#ffe600', '#ff4d94'],
		stroke: '#120821',
		glow: '#ff8a00',
		fontFamily: 'sans-serif',
		accent: 'spray',
	},
	harrypotter: {
		bg: ['#120e07', '#2b200e', '#0c0904'],
		fill: ['#ffe082', '#c89128'],
		stroke: '#3e2706',
		glow: '#ffca28',
		fontFamily: 'serif',
		accent: 'magic',
	},
	horror: {
		bg: ['#031407', '#082910', '#020c04'],
		fill: ['#76ff03', '#388e3c'],
		stroke: '#06260b',
		glow: '#64dd17',
		fontFamily: 'serif',
		accent: 'horror',
		uppercase: true,
	},
	metaldark: {
		bg: ['#0d0c0a', '#211d16', '#080705'],
		fill: ['#f7d37e', '#b58428'],
		stroke: '#2e2208',
		glow: '#d4af37',
		fontFamily: 'sans-serif',
		accent: 'metal',
		uppercase: true,
	},
	thunder: {
		bg: ['#0a0d1c', '#18224a', '#060914'],
		fill: ['#ffffff', '#80d8ff'],
		stroke: '#1a237e',
		glow: '#40c4ff',
		fontFamily: 'sans-serif',
		accent: 'lightning',
		uppercase: true,
	},
	transformer: {
		bg: ['#0d111a', '#1b263b', '#090d14'],
		fill: ['#e2e8f0', '#64748b'],
		stroke: '#1e293b',
		glow: '#38bdf8',
		fontFamily: 'sans-serif',
		accent: 'cyber',
		uppercase: true,
	},
};

const seeded = (index: number): number => {
	const x = Math.sin(index * 12.9898 + 78.233) * 43758.5453;
	return x - Math.floor(x);
};

const wrapLines = (ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] => {
	const words = text.split(/\s+/).filter(Boolean);
	const lines: string[] = [];
	let current = '';
	for (const word of words) {
		const candidate = current ? `${current} ${word}` : word;
		if (ctx.measureText(candidate).width > maxWidth && current) {
			lines.push(current);
			current = word;
		} else {
			current = candidate;
		}
	}
	if (current) lines.push(current);
	return lines.slice(0, 3);
};

const drawThemeAccent = (
	ctx: CanvasRenderingContext2D,
	accent: IThemeSpec['accent'],
	w: number,
	h: number
): void => {
	ctx.save();
	if (accent === 'blackpink') {
		ctx.strokeStyle = '#ff4f9a';
		ctx.lineWidth = 6;
		ctx.strokeRect(38, 38, w - 76, h - 76);
		ctx.fillStyle = 'rgba(255, 79, 154, 0.14)';
		ctx.fillRect(44, 44, w - 88, h - 88);
	} else if (accent === 'box') {
		ctx.strokeStyle = 'rgba(130, 177, 255, 0.28)';
		ctx.lineWidth = 4;
		for (let i = 0; i < 6; i++) {
			ctx.strokeRect(50 + i * 12, 42 + i * 8, w - 100 - i * 24, h - 84 - i * 16);
		}
	} else if (accent === 'candy') {
		ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
		ctx.lineWidth = 24;
		for (let x = -h; x < w + h; x += 64) {
			ctx.beginPath();
			ctx.moveTo(x, 0);
			ctx.lineTo(x + h, h);
			ctx.stroke();
		}
	} else if (accent === 'snow' || accent === 'magic') {
		ctx.fillStyle = accent === 'snow' ? 'rgba(255,255,255,0.45)' : 'rgba(255,215,64,0.45)';
		for (let i = 0; i < 60; i++) {
			const x = seeded(i) * w;
			const y = seeded(i + 100) * h;
			const r = 1.5 + seeded(i + 200) * 3.5;
			ctx.beginPath();
			ctx.arc(x, y, r, 0, Math.PI * 2);
			ctx.fill();
		}
	} else if (accent === 'crack') {
		ctx.strokeStyle = 'rgba(0, 0, 0, 0.55)';
		ctx.lineWidth = 3;
		for (let i = 0; i < 14; i++) {
			let cx = seeded(i + 10) * w;
			let cy = seeded(i + 40) * h;
			ctx.beginPath();
			ctx.moveTo(cx, cy);
			for (let s = 0; s < 5; s++) {
				cx += (seeded(i * 10 + s) - 0.5) * 140;
				cy += (seeded(i * 20 + s) - 0.5) * 100;
				ctx.lineTo(cx, cy);
			}
			ctx.stroke();
		}
	} else if (accent === 'bubbles') {
		ctx.strokeStyle = 'rgba(130, 238, 255, 0.22)';
		ctx.lineWidth = 2;
		for (let i = 0; i < 28; i++) {
			ctx.beginPath();
			ctx.arc(seeded(i + 5) * w, seeded(i + 50) * h, 8 + seeded(i + 90) * 28, 0, Math.PI * 2);
			ctx.stroke();
		}
	} else if (accent === 'wings' || accent === 'cyber' || accent === 'metal') {
		ctx.strokeStyle =
			accent === 'wings'
				? 'rgba(255, 23, 68, 0.35)'
				: accent === 'cyber'
					? 'rgba(56, 189, 248, 0.25)'
					: 'rgba(212, 175, 55, 0.28)';
		ctx.lineWidth = 4;
		ctx.beginPath();
		ctx.moveTo(60, h / 2);
		ctx.lineTo(150, 90);
		ctx.lineTo(w - 150, 90);
		ctx.lineTo(w - 60, h / 2);
		ctx.lineTo(w - 150, h - 90);
		ctx.lineTo(150, h - 90);
		ctx.closePath();
		ctx.stroke();
	} else if (accent === 'grid') {
		ctx.strokeStyle = 'rgba(0, 229, 255, 0.14)';
		ctx.lineWidth = 1.5;
		for (let x = 0; x <= w; x += 64) {
			ctx.beginPath();
			ctx.moveTo(x, 0);
			ctx.lineTo(x, h);
			ctx.stroke();
		}
		for (let y = 0; y <= h; y += 64) {
			ctx.beginPath();
			ctx.moveTo(0, y);
			ctx.lineTo(w, y);
			ctx.stroke();
		}
	} else if (accent === 'fog') {
		for (let i = 0; i < 36; i++) {
			ctx.fillStyle = `rgba(255, 255, 255, ${0.04 + seeded(i) * 0.08})`;
			ctx.beginPath();
			ctx.arc(
				seeded(i + 11) * w,
				seeded(i + 77) * h,
				18 + seeded(i + 33) * 55,
				0,
				Math.PI * 2
			);
			ctx.fill();
		}
	} else if (accent === 'glitch') {
		ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
		for (let y = 0; y < h; y += 8) {
			ctx.fillRect(0, y, w, 2);
		}
	} else if (accent === 'spray' || accent === 'horror') {
		for (let i = 0; i < 40; i++) {
			ctx.fillStyle =
				accent === 'spray'
					? `hsla(${Math.floor(seeded(i) * 360)}, 90%, 60%, 0.16)`
					: 'rgba(118, 255, 3, 0.14)';
			ctx.beginPath();
			ctx.arc(seeded(i + 3) * w, seeded(i + 9) * h, 6 + seeded(i + 15) * 26, 0, Math.PI * 2);
			ctx.fill();
		}
	} else if (accent === 'lightning') {
		ctx.strokeStyle = 'rgba(128, 216, 255, 0.45)';
		ctx.lineWidth = 3;
		for (let b = 0; b < 4; b++) {
			let lx = 140 + b * 240;
			let ly = 0;
			ctx.beginPath();
			ctx.moveTo(lx, ly);
			for (let s = 0; s < 6; s++) {
				lx += (seeded(b * 10 + s) - 0.5) * 90;
				ly += h / 6;
				ctx.lineTo(lx, ly);
			}
			ctx.stroke();
		}
	}
	ctx.restore();
};

export const renderLogo = (theme: LogoTheme, rawText: string): Buffer => {
	const spec = THEMES[theme];
	const width = 1024;
	const height = 512;
	const canvas = Canvas.createCanvas(width, height);
	const ctx = canvas.getContext('2d');

	const bgGrad = ctx.createLinearGradient(0, 0, width, height);
	bgGrad.addColorStop(0, spec.bg[0]);
	bgGrad.addColorStop(0.5, spec.bg[1]);
	bgGrad.addColorStop(1, spec.bg[2]);
	ctx.fillStyle = bgGrad;
	ctx.fillRect(0, 0, width, height);

	drawThemeAccent(ctx, spec.accent, width, height);

	const display =
		(spec.uppercase ? rawText.toUpperCase() : rawText).trim().slice(0, 80) || 'TENGEN';
	let fontSize = 112;
	let lines: string[] = [display];
	while (fontSize >= 36) {
		ctx.font = `bold ${fontSize}px ${spec.fontFamily}`;
		lines = wrapLines(ctx, display, width - 160);
		const widest = Math.max(...lines.map((l) => ctx.measureText(l).width));
		if (widest <= width - 140 && lines.length <= 3) break;
		fontSize -= 6;
	}

	ctx.textAlign = 'center';
	ctx.textBaseline = 'middle';
	const lineHeight = fontSize * 1.18;
	const startY = height / 2 - ((lines.length - 1) * lineHeight) / 2;

	lines.forEach((line, idx) => {
		const y = startY + idx * lineHeight;
		if (spec.accent === 'glitch') {
			ctx.fillStyle = '#ff0055';
			ctx.fillText(line, width / 2 - 5, y - 2);
			ctx.fillStyle = '#00f5d4';
			ctx.fillText(line, width / 2 + 5, y + 2);
		}
		if (spec.accent === 'box' || spec.accent === 'metal') {
			ctx.fillStyle = spec.stroke;
			for (let d = 1; d <= 5; d++) {
				ctx.fillText(line, width / 2 + d, y + d);
			}
		}

		ctx.save();
		ctx.shadowColor = spec.glow;
		ctx.shadowBlur = 24;
		const textGrad = ctx.createLinearGradient(0, y - fontSize / 2, 0, y + fontSize / 2);
		textGrad.addColorStop(0, spec.fill[0]);
		textGrad.addColorStop(1, spec.fill[1]);
		ctx.lineWidth = Math.max(4, Math.floor(fontSize / 16));
		ctx.strokeStyle = spec.stroke;
		ctx.strokeText(line, width / 2, y);
		ctx.fillStyle = textGrad;
		ctx.fillText(line, width / 2, y);
		ctx.restore();
	});

	return canvas.toBuffer('image/png');
};

export const sendLogoReply = async (
	M: ISimplifiedMessage,
	joined: string,
	theme: LogoTheme,
	caption: string
): Promise<void> => {
	const text = joined.trim();
	if (!text) return void (await M.reply(`Give me the text 🐱`));
	try {
		const buffer = renderLogo(theme, text);
		await M.reply(buffer, MessageType.image, undefined, undefined, caption);
	} catch {
		await M.reply(`✖️ Failed to generate logo image.`);
	}
};
