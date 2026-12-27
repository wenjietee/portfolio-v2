import { gsap } from 'gsap';
import { prefersReducedMotion } from './motion';
import { squash, throwBurst } from './burst';

const POP_REACH = 130; // px
const HOVER_REACH = 60;
const HOVER_PUSH = 5;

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

/** Shoves the other pills in the list away, harder the closer they are. */
const shoveNeighbours = (slot, combo) => {
    forEachNeighbour(slot, POP_REACH, (other, dirX, dirY, closeness) => {
        const push = closeness * (11 + combo * 3);
        gsap.timeline({ defaults: { overwrite: 'auto' }, delay: (1 - closeness) * 0.07 })
            .to(other, { x: dirX * push, y: dirY * push, duration: 0.12, ease: 'power2.out' })
            .to(other, { x: () => restOf(other).x, y: () => restOf(other).y, duration: 0.9, ease: 'elastic.out(1, 0.35)' });
    });
};

/**
 * Pops a pill: it squashes and springs back, throws paint or code,
 * and shoves its neighbours aside. Quick repeat clicks make bigger bursts.
 * @param {HTMLElement} slot - The list item holding the pill.
 * @param {'art' | 'code'} kind
 */
export const popPill = (slot, kind) => {
    if (prefersReducedMotion()) return;
    const pill = slot.firstElementChild;
    const combo = throwBurst(pill, kind, { ring: getComputedStyle(pill).backgroundColor });
    squash(slot);
    shoveNeighbours(slot, combo);
};
