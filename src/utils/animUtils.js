import { gsap } from 'gsap';
import SplitType from 'split-type';
import { prefersReducedMotion } from './motion';

export const animateNavText = (event) => {
    if (prefersReducedMotion()) return;
    // Only animate the letters of the hovered link, not every .char on the page
    const { chars } = new SplitType(event.target);
    gsap.timeline()
        .to(chars, { x: 100, delay: 0.05, duration: 0.1, ease: 'sine.out' })
        .from(chars, { x: -20, stagger: 0.05, duration: 0.3, ease: 'sine.out' });
};

export const resetNavText = (event) => {
    SplitType.revert(event.target);
};

export const zoomOnHover = (event, scale) => {
    gsap.to(event.target, { scale, ease: 'power2.out' });
};
