import { gsap } from 'gsap';
import { prefersReducedMotion } from '../utils/motion';

const observers = new WeakMap();

/**
 * Fades in each [data-reveal] child the first time it scrolls into view.
 * Uses IntersectionObserver so it stays correct when the page height changes
 * (for example when a Journey panel opens).
 */
export default {
    mounted(el) {
        if (prefersReducedMotion()) return;

        const items = el.querySelectorAll('[data-reveal]');
        gsap.set(items, { opacity: 0, y: 24 });

        const observer = new IntersectionObserver((entries) => {
            const visible = entries.filter((entry) => entry.isIntersecting).map((entry) => entry.target);
            if (!visible.length) return;
            visible.forEach((item) => observer.unobserve(item));
            gsap.to(visible, { opacity: 1, y: 0, duration: 0.7, stagger: 0.08, ease: 'power2.out', clearProps: 'opacity,transform' });
        });
        items.forEach((item) => observer.observe(item));
        observers.set(el, observer);
    },
    unmounted(el) {
        observers.get(el)?.disconnect();
    },
};
