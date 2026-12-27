import { gsap } from 'gsap';
import { prefersReducedMotion } from './motion';

const { random } = gsap.utils;

const PAINTS = ['#ff6c6b', '#ffd580', '#94d2bd', '#f3f1ea'];
const SCREEN = ['#94d2bd', '#f3f1ea', '#94d2bd', '#ffd580'];
const SYMBOLS = ['{', '}', '<', '>', '/', ';', '=>', '</>', '()', '[]', '&&', '#'];

// Drawn in a 24 x 24 box
const SPLAT = '<g fill="currentColor"><circle cx="11" cy="12" r="6.5"/><circle cx="17" cy="8" r="3"/><circle cx="6" cy="17" r="3"/><circle cx="16" cy="17" r="2.5"/><circle cx="21.5" cy="4" r="1.5"/><circle cx="3" cy="7" r="1.8"/><circle cx="20.5" cy="20.5" r="1.2"/></g>';
const DROP = '<path fill="currentColor" d="M12 2c3.5 5 6 8.2 6 12a6 6 0 0 1-12 0c0-3.8 2.5-7 6-12Z"/>';
const SQUIGGLE = '<path fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" d="M3 14c3-8 6-8 9-2s6 6 9-2"/>';
const SHAPES = [SPLAT, SQUIGGLE, DROP];

// What each kind of pill throws
const CONFETTI = {
    art(piece, i) {
        piece.innerHTML = `<svg viewBox="0 0 24 24" width="${random(11, 21)}">${SHAPES[i % SHAPES.length]}</svg>`;
        piece.style.color = random(PAINTS);
    },
    code(piece, i) {
        piece.textContent = i % 3 ? random(['0', '1']) : random(SYMBOLS);
        piece.style.color = random(SCREEN);
        piece.style.fontSize = `${random(12, 19)}px`;
    },
};

const COMBO_WINDOW = 700; // ms between clicks to keep a combo going
const MAX_COMBO = 5;
const POP_REACH = 130; // px
const HOVER_REACH = 60;
const HOVER_PUSH = 5;

let combo = 0;
let lastPop = 0;

const makePiece = (layer, className, styles) => {
    const piece = document.createElement('i');
    piece.className = className;
    Object.assign(piece.style, styles);
    layer.append(piece);
    return piece;
};

/**
 * Calls back for every other pill near this one, with the direction away from it
 * and how close it is (1 when touching, 0 at the edge of reach).
 * Measures layout positions, so pills already in motion don't skew the result.
 */
const forEachNeighbour = (slot, reach, callback) => {
    for (const other of slot.parentElement.children) {
        if (other === slot) continue;
        const dx = other.offsetLeft + other.offsetWidth / 2 - (slot.offsetLeft + slot.offsetWidth / 2);
        const dy = other.offsetTop + other.offsetHeight / 2 - (slot.offsetTop + slot.offsetHeight / 2);
        const gapX = Math.max(0, Math.abs(dx) - (other.offsetWidth + slot.offsetWidth) / 2);
        const gapY = Math.max(0, Math.abs(dy) - (other.offsetHeight + slot.offsetHeight) / 2);
        const closeness = 1 - Math.hypot(gapX, gapY) / reach;
        if (closeness <= 0) continue;
        const distance = Math.hypot(dx, dy) || 1;
        callback(other, dx / distance, dy / distance, closeness);
    }
};

// Where each pill rests while one of its neighbours is hovered
const resting = new WeakMap();
const restOf = (slot) => resting.get(slot) ?? { x: 0, y: 0 };

/** Neighbours ease aside to give the hovered pill some room. */
export const makeRoom = (slot) => {
    if (prefersReducedMotion()) return;
    forEachNeighbour(slot, HOVER_REACH, (other, dirX, dirY, closeness) => {
        const rest = { x: dirX * closeness * HOVER_PUSH, y: dirY * closeness * HOVER_PUSH };
        resting.set(other, rest);
        gsap.to(other, { ...rest, duration: 0.35, ease: 'back.out(2)', overwrite: 'auto' });
    });
};

/** Neighbours slide back once the pill is no longer hovered. */
export const closeRoom = (slot) => {
    forEachNeighbour(slot, HOVER_REACH, (other) => {
        if (!resting.delete(other)) return;
        gsap.to(other, { x: 0, y: 0, duration: 0.4, ease: 'power2.out', overwrite: 'auto' });
    });
};

const squash = (slot) => {
    gsap.timeline({ defaults: { overwrite: 'auto' } })
        .to(slot, { scaleX: 1.14, scaleY: 0.72, duration: 0.07, ease: 'power2.out' })
        .to(slot, { scaleX: 1, scaleY: 1, duration: 0.8, ease: 'elastic.out(1.2, 0.35)' });
};

/** Shoves the other pills in the list away, harder the closer they are. */
const shoveNeighbours = (slot) => {
    forEachNeighbour(slot, POP_REACH, (other, dirX, dirY, closeness) => {
        const push = closeness * (11 + combo * 3);
        gsap.timeline({ defaults: { overwrite: 'auto' }, delay: (1 - closeness) * 0.07 })
            .to(other, { x: dirX * push, y: dirY * push, duration: 0.12, ease: 'power2.out' })
            .to(other, { x: () => restOf(other).x, y: () => restOf(other).y, duration: 0.9, ease: 'elastic.out(1, 0.35)' });
    });
};

const addRing = (burst, layer, rect, color) => {
    const ring = makePiece(layer, 'pop-ring', {
        left: `${rect.left}px`,
        top: `${rect.top}px`,
        width: `${rect.width}px`,
        height: `${rect.height}px`,
        borderColor: color,
    });
    const grow = 52 + combo * 16;
    burst.to(ring, {
        scaleX: 1 + grow / rect.width,
        scaleY: 1 + grow / rect.height,
        opacity: 0,
        duration: 0.5,
        ease: 'power3.out',
    }, 0);
};

const addConfetti = (burst, layer, rect, kind) => {
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const count = 18 + combo * 6;
    // Symbols stay mostly upright so they can be read
    const spin = kind === 'code' ? 50 : 300;

    for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + random(-0.2, 0.2);
        const reach = random(45, 110 + combo * 16);
        const life = random(0.65, 1);
        const piece = makePiece(layer, 'pop-piece', {
            // Starts from the pill's edge, so wide pills burst along their whole length
            left: `${centerX + (Math.cos(angle) * rect.width) / 2.4}px`,
            top: `${centerY + (Math.sin(angle) * rect.height) / 2.4}px`,
        });
        CONFETTI[kind](piece, i);

        // Shoots out, then falls and shrinks away
        burst
            .to(piece, { x: Math.cos(angle) * reach, duration: life, ease: 'power3.out' }, 0)
            .to(piece, { y: Math.sin(angle) * reach - 18, duration: life * 0.45, ease: 'power3.out' }, 0)
            .to(piece, { y: `+=${random(35, 80)}`, duration: life * 0.55, ease: 'power1.in' }, life * 0.45)
            .to(piece, { rotation: random(-spin, spin), duration: life, ease: 'power2.out' }, 0)
            .to(piece, { scale: 0, duration: life * 0.4, ease: 'power2.in' }, life * 0.6);
    }
};

/**
 * Pops a pill: it squashes and springs back, throws paint or code,
 * and shoves its neighbours aside. Quick repeat clicks make bigger bursts.
 * @param {HTMLElement} slot - The list item holding the pill.
 * @param {'art' | 'code'} kind
 */
export const popPill = (slot, kind) => {
    if (prefersReducedMotion()) return;

    const now = performance.now();
    combo = now - lastPop < COMBO_WINDOW ? Math.min(combo + 1, MAX_COMBO) : 0;
    lastPop = now;

    const pill = slot.firstElementChild;
    const rect = pill.getBoundingClientRect();

    const layer = document.createElement('div');
    layer.className = 'pop-layer';
    layer.setAttribute('aria-hidden', 'true');
    document.body.append(layer);
    const burst = gsap.timeline({ onComplete: () => layer.remove() });

    squash(slot);
    shoveNeighbours(slot);
    addRing(burst, layer, rect, getComputedStyle(pill).backgroundColor);
    addConfetti(burst, layer, rect, kind);
};
