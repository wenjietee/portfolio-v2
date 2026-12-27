import { ref, onMounted, onBeforeUnmount } from 'vue';

const SCROLL_LIMIT = 1500; // ms to wait for a scroll that never reports its end

/**
 * Tracks which section is in the middle of the screen.
 * @param {string[]} hashes - Section links, such as '#about'.
 */
export const useCurrentSection = (hashes) => {
    const current = ref(hashes[0]);
    let inView = hashes[0];
    let isJumping = false;
    let timer = null;
    let observer = null;

    const land = () => {
        if (!isJumping) return;
        isJumping = false;
        clearTimeout(timer);
        // If the visitor stopped the scroll early, show where they really are
        const { top, bottom } = document.querySelector(current.value).getBoundingClientRect();
        if (top >= window.innerHeight || bottom <= 0) current.value = inView;
    };

    /** Goes straight to the clicked section instead of ticking through those in between. */
    const jumpTo = (hash) => {
        current.value = hash;
        isJumping = true;
        clearTimeout(timer);
        timer = setTimeout(land, SCROLL_LIMIT);
    };

    onMounted(() => {
        observer = new IntersectionObserver((entries) => {
            const entry = entries.find((item) => item.isIntersecting);
            if (!entry) return;
            inView = `#${entry.target.id}`;
            if (!isJumping) current.value = inView;
        }, { rootMargin: '-50% 0px -50% 0px' });
        hashes.forEach((hash) => observer.observe(document.querySelector(hash)));
        window.addEventListener('scrollend', land);
    });

    onBeforeUnmount(() => {
        observer?.disconnect();
        clearTimeout(timer);
        window.removeEventListener('scrollend', land);
    });

    return { current, jumpTo };
};
