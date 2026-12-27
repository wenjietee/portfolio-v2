import { gsap } from 'gsap';

export const zoomOnHover = (event, scale) => {
    gsap.to(event.target, { scale, ease: 'power2.out' });
};
