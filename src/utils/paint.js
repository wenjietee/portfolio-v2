/**
 * Paint strokes. Each stroke is drawn once, bit by bit, onto its own canvas,
 * so a long stroke costs no more per frame than a short one.
 */
const BRISTLES = 80;
const WIDTH = 46;
const STEP = 3;
const GLYPHS = '{}<>/=();[]+*&#';

const random = (min, max) => min + Math.random() * (max - min);

const makeBristles = ({ h, s, l }) => {
    const ridge = random(0, 10);
    return Array.from({ length: BRISTLES }, (_, i) => {
        const across = (i / (BRISTLES - 1)) * 2 - 1;
        // Neighbouring bristles share a tone, which reads as thick ridges of paint
        const tone = Math.sin(across * 7 + ridge) * 5 + Math.sin(across * 19 + ridge * 2) * 4;
        // Bristles at the edge hold less paint than those in the middle
        const load = 1.25 - Math.abs(across) ** 4 * 0.45;
        return {
            offset: across + random(-0.04, 0.04),
            width: random(1.2, 2.8),
            color: `hsl(${h + random(-4, 4)}, ${s}%, ${l - 4 + tone + random(-5, 5)}%)`,
            load: load * random(0.75, 1.1),
            phase: random(0, 100),
            x: null,
            y: null,
        };
    }).sort(() => Math.random() - 0.5);
};

export class Stroke {
    constructor({ canvas, ratio, mode, color, x, y }) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        this.ctx.lineCap = 'round';
        this.mode = mode;
        this.color = color;
        this.bristles = makeBristles(color);
        this.x = x;
        this.y = y;
        this.last = { x, y };
        this.angle = null;
        this.distance = 0;
        this.sinceGlyph = 0;
        this.endedAt = null;
    }

    /** Curves through the midpoints between pointer events, so fast corners stay round. */
    moveTo(x, y) {
        const from = { x: this.x, y: this.y };
        const { last } = this;
        const mid = { x: (last.x + x) / 2, y: (last.y + y) / 2 };
        const parts = Math.max(1, Math.ceil(Math.hypot(x - last.x, y - last.y) / 12));
        for (let i = 1; i <= parts; i++) {
            const t = i / parts;
            const u = 1 - t;
            this.dragTo(
                u * u * from.x + 2 * u * t * last.x + t * t * mid.x,
                u * u * from.y + 2 * u * t * last.y + t * t * mid.y,
            );
        }
        this.last = { x, y };
    }

    dragTo(x, y) {
        const dx = x - this.x;
        const dy = y - this.y;
        const length = Math.hypot(dx, dy);
        if (length < 0.5) return;

        const target = Math.atan2(dy, dx);
        if (this.angle === null) this.angle = target;

        const steps = Math.ceil(length / STEP);
        for (let i = 0; i < steps; i++) {
            this.x += dx / steps;
            this.y += dy / steps;
            this.distance += length / steps;
            // Turn gradually, the way bristles drag behind the handle
            const turn = Math.atan2(Math.sin(target - this.angle), Math.cos(target - this.angle));
            this.angle += turn * 0.16;
            if (this.mode === 'code') this.stampGlyph(length / steps);
            else this.dragBristles();
        }
    }

    dragBristles() {
        const { ctx, distance } = this;
        const pressure = Math.min(1, 0.55 + distance / 70);
        const wetness = Math.max(0.35, 1.1 - distance / 1300);
        const nx = -Math.sin(this.angle);
        const ny = Math.cos(this.angle);

        for (const bristle of this.bristles) {
            const spread = (bristle.offset * WIDTH * pressure) / 2;
            const x = this.x + nx * spread;
            const y = this.y + ny * spread;
            // As paint runs out, more bristles skip and the streaks show
            const grain = 0.5 + 0.5 * Math.sin(distance * 0.03 + bristle.phase) * Math.cos(distance * 0.011 + bristle.phase * 3);
            if (bristle.x !== null && grain * 0.85 < bristle.load * wetness) {
                ctx.strokeStyle = bristle.color;
                ctx.lineWidth = bristle.width;
                ctx.beginPath();
                ctx.moveTo(bristle.x, bristle.y);
                ctx.lineTo(x, y);
                ctx.stroke();
            }
            bristle.x = x;
            bristle.y = y;
        }
    }

    stampGlyph(moved) {
        this.sinceGlyph += moved;
        if (this.sinceGlyph < 20) return;
        this.sinceGlyph = 0;
        const { ctx, color } = this;
        ctx.font = `600 ${random(18, 28)}px ui-monospace, Consolas, monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = `hsl(${color.h}, ${color.s}%, ${color.l}%)`;
        ctx.fillText(GLYPHS[Math.floor(Math.random() * GLYPHS.length)], this.x + random(-5, 5), this.y + random(-7, 7));
    }

    end(now) {
        this.dragTo(this.last.x, this.last.y);
        this.endedAt = now;
    }
}
