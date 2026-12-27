/**
 * A brush pen stroke. Slow movement presses the tip down and widens the line,
 * fast movement lifts it, and letting go flicks the end to a point.
 * Each stroke is drawn once, bit by bit, onto its own canvas,
 * so a long stroke costs no more per frame than a short one.
 */
const HAIRS = 16;
const MIN_WIDTH = 5;
const MAX_WIDTH = 30;
const STEP = 1.5;
const FAST = 3; // px per ms at which the line is thinnest

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export class InkStroke {
    constructor({ canvas, ratio, color, x, y, time }) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        this.ctx.lineCap = 'round';
        this.ctx.strokeStyle = color;
        this.ctx.fillStyle = color;
        this.x = x;
        this.y = y;
        this.last = { x, y };
        this.time = time;
        this.speed = 0;
        this.width = 1;
        this.angle = null;
        this.distance = 0;
        this.endedAt = null;
        this.hairs = Array.from({ length: HAIRS }, (_, i) => ({
            offset: (i / (HAIRS - 1)) * 2 - 1,
            phase: Math.random() * 100,
            x: null,
            y: null,
        }));
    }

    /** Curves through the midpoints between pointer events, so fast corners stay round. */
    moveTo(x, y, time) {
        const { last } = this;
        const length = Math.hypot(x - last.x, y - last.y);
        if (length < 1) return;

        const speed = length / Math.max(time - this.time, 1);
        this.speed += (speed - this.speed) * 0.35;
        this.time = time;

        const from = { x: this.x, y: this.y };
        const mid = { x: (last.x + x) / 2, y: (last.y + y) / 2 };
        const width = MAX_WIDTH - (MAX_WIDTH - MIN_WIDTH) * clamp(this.speed / FAST, 0, 1) ** 0.6;
        const parts = Math.max(1, Math.ceil(length / 8));
        for (let i = 1; i <= parts; i++) {
            const t = i / parts;
            const u = 1 - t;
            this.dragTo(
                u * u * from.x + 2 * u * t * last.x + t * t * mid.x,
                u * u * from.y + 2 * u * t * last.y + t * t * mid.y,
                width,
            );
        }
        this.last = { x, y };
    }

    dragTo(x, y, width) {
        const dx = x - this.x;
        const dy = y - this.y;
        const length = Math.hypot(dx, dy);
        if (!length) return;

        const target = Math.atan2(dy, dx);
        this.angle ??= target;

        const steps = Math.ceil(length / STEP);
        for (let i = 0; i < steps; i++) {
            this.x += dx / steps;
            this.y += dy / steps;
            this.distance += length / steps;
            // The tip bends gradually into a turn and into a new pressure
            const turn = Math.atan2(Math.sin(target - this.angle), Math.cos(target - this.angle));
            this.angle += turn * 0.15;
            this.width += (width - this.width) * 0.045;
            this.drawHairs();
        }
    }

    drawHairs() {
        const { ctx, distance } = this;
        const nx = -Math.sin(this.angle);
        const ny = Math.cos(this.angle);
        // Quick strokes leave a few dry streaks inside the line
        const dryness = clamp((this.speed - 1.8) / 6, 0, 0.3);
        ctx.lineWidth = Math.max(0.6, (this.width / HAIRS) * 2.2);

        for (const hair of this.hairs) {
            const x = this.x + (nx * hair.offset * this.width) / 2;
            const y = this.y + (ny * hair.offset * this.width) / 2;
            const grain = 0.5 + 0.5 * Math.sin(distance * 0.05 + hair.phase);
            const isDry = Math.abs(hair.offset) < 0.85 && grain < dryness;
            if (hair.x !== null && !isDry) {
                ctx.beginPath();
                ctx.moveTo(hair.x, hair.y);
                ctx.lineTo(x, y);
                ctx.stroke();
            }
            hair.x = x;
            hair.y = y;
        }
    }

    end(now) {
        this.endedAt = now;
        if (!this.distance) {
            // A press without a drag leaves a dab
            this.ctx.beginPath();
            this.ctx.ellipse(this.x, this.y, 8, 5, -0.7, 0, Math.PI * 2);
            this.ctx.fill();
            return;
        }
        this.dragTo(this.last.x, this.last.y, this.width);
        // Lift off: taper to a point in the direction of travel
        const flick = clamp(this.width * 2, 14, 50);
        const parts = 24;
        const startWidth = this.width;
        const { x, y, angle } = this;
        for (let i = 1; i <= parts; i++) {
            const t = i / parts;
            this.x = x + Math.cos(angle) * flick * t;
            this.y = y + Math.sin(angle) * flick * t;
            this.distance += flick / parts;
            this.width = startWidth * (1 - t);
            this.drawHairs();
        }
    }
}
