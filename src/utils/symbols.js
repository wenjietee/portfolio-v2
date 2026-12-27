/** Code symbols that burst out from the pointer and quickly fade. */
const SYMBOLS = ['{', '}', '<', '>', '/', '=', '(', ')', ';', '[', ']', '+', '*', '&', '#', '=>', '</>'];

const random = (min, max) => min + Math.random() * (max - min);

export const burst = (x, y, count, { still = false } = {}) =>
    Array.from({ length: count }, () => {
        const angle = random(0, Math.PI * 2);
        const speed = still ? 0 : random(0.1, 0.46); // px per ms
        const scatter = still ? random(8, 34) : 0;
        return {
            text: SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
            x: x + Math.cos(angle) * scatter,
            y: y + Math.sin(angle) * scatter,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            rotation: random(-0.5, 0.5),
            spin: still ? 0 : random(-0.003, 0.003),
            size: random(10, 18),
            age: 0,
            life: random(320, 640),
        };
    });

/** Moves and draws the symbols; returns the ones still visible. */
export const drawSymbols = (ctx, symbols, elapsed, color) => {
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    return symbols.filter((symbol) => {
        symbol.age += elapsed;
        if (symbol.age >= symbol.life) return false;

        // Burst out fast, then slow down
        const drag = Math.exp(-elapsed * 0.005);
        symbol.vx *= drag;
        symbol.vy *= drag;
        symbol.x += symbol.vx * elapsed;
        symbol.y += symbol.vy * elapsed;
        symbol.rotation += symbol.spin * elapsed;

        const left = 1 - symbol.age / symbol.life;
        ctx.save();
        ctx.globalAlpha = Math.min(1, left * 1.6);
        ctx.translate(symbol.x, symbol.y);
        ctx.rotate(symbol.rotation);
        ctx.font = `600 ${symbol.size * (0.7 + left * 0.3)}px ui-monospace, Consolas, monospace`;
        ctx.fillText(symbol.text, 0, 0);
        ctx.restore();
        return true;
    });
};
