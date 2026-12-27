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

// What each kind of burst throws
const CONFETTI = {
    art(piece, i, size) {
        piece.innerHTML = `<svg viewBox="0 0 24 24" width="${random(11, 21) * size}">${SHAPES[i % SHAPES.length]}</svg>`;
        piece.style.color = random(PAINTS);
    },
    code(piece, i, size) {
        piece.textContent = i % 3 ? random(['0', '1']) : random(SYMBOLS);
        piece.style.color = random(SCREEN);
        piece.style.fontSize = `${random(12, 19) * size}px`;
    },
};

const COMBO_WINDOW = 700; // ms between clicks to keep a combo going
const MAX_COMBO = 5;

let combo = 0;
let lastPop = 0;

const makePiece = (layer, className, styles) => {
    const piece = document.createElement('i');
    piece.className = className;
    Object.assign(piece.style, styles);
    layer.append(piece);
    return piece;
};

/** A quick squash that springs back. */
export const squash = (element) => {
    gsap.timeline({ defaults: { overwrite: 'auto' } })
        .to(element, { scaleX: 1.14, scaleY: 0.72, duration: 0.07, ease: 'power2.out' })
        .to(element, { scaleX: 1, scaleY: 1, duration: 0.8, ease: 'elastic.out(1.2, 0.35)' });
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

const addConfetti = (burst, layer, rect, kind, size) => {
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const count = 18 + combo * 6;
    // Symbols stay mostly upright so they can be read
    const spin = kind === 'code' ? 50 : 300;

    for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + random(-0.2, 0.2);
        const reach = random(45, 110 + combo * 16) * size;
        const life = random(0.65, 1);
        const piece = makePiece(layer, 'pop-piece', {
            // Starts from the edge, so wide elements burst along their whole length
            left: `${centerX + (Math.cos(angle) * rect.width) / 2.4}px`,
            top: `${centerY + (Math.sin(angle) * rect.height) / 2.4}px`,
        });
        CONFETTI[kind](piece, i, size);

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
 * Throws paint or code out of an element.
 * @param {HTMLElement} element
 * @param {'art' | 'code'} kind
 * @param {{ size?: number, ring?: string }} options - How big to go, and the colour of an outline to send out.
 * @returns {number} How many quick clicks came before this one.
 */
export const throwBurst = (element, kind, { size = 1, ring } = {}) => {
    const now = performance.now();
    combo = now - lastPop < COMBO_WINDOW ? Math.min(combo + 1, MAX_COMBO) : 0;
    lastPop = now;

    const rect = element.getBoundingClientRect();
    const layer = document.createElement('div');
    layer.className = 'pop-layer';
    layer.setAttribute('aria-hidden', 'true');
    document.body.append(layer);
    const burst = gsap.timeline({ onComplete: () => layer.remove() });

    if (ring) addRing(burst, layer, rect, ring);
    addConfetti(burst, layer, rect, kind, size);
    return combo;
};

/** Pops a big word. Its burst grows with the text, so it suits phones and desktops alike. */
export const popWord = (word, kind) => {
    if (prefersReducedMotion()) return;
    throwBurst(word, kind, { size: gsap.utils.clamp(1, 1.8, word.offsetHeight / 80) });
    squash(word);
};
