<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue';
import RippleText from './RippleText.vue';
import { useCurrentSection } from '../composables/useCurrentSection';

const LINKS = [
    { label: 'start', hash: '#home' },
    { label: 'bio', hash: '#about' },
    { label: 'crafts', hash: '#projects' },
    { label: 'journey', hash: '#experience' },
    { label: 'hello', hash: '#contact' },
];

const { current, jumpTo } = useCurrentSection(LINKS.map((link) => link.hash));

// The ink stroke sits under the pointed-at link, or the current one
const listRef = ref(null);
const pointed = ref(null);
const marked = computed(() => pointed.value ?? current.value);
const ink = ref({ left: 0, right: 0, isForward: true, isReady: false });
let resizer = null;

const placeInk = () => {
    const list = listRef.value;
    const link = list.querySelector(`[href="${marked.value}"]`);
    if (!link.offsetWidth) return;
    const left = link.offsetLeft;
    ink.value = {
        left,
        right: list.offsetWidth - left - link.offsetWidth,
        isForward: left >= ink.value.left,
        isReady: true,
    };
};

watch(marked, placeInk);

// Phone menu
const headerRef = ref(null);
const toggleRef = ref(null);
const isOpen = ref(false);

const goTo = (hash) => {
    jumpTo(hash);
    isOpen.value = false;
};

const closeOnOutside = (e) => {
    if (!headerRef.value.contains(e.target)) isOpen.value = false;
};

const closeOnEscape = (e) => {
    if (e.key !== 'Escape' || !isOpen.value) return;
    isOpen.value = false;
    toggleRef.value.focus();
};

onMounted(() => {
    // Also runs once at the start, and again when the web font changes the link widths
    resizer = new ResizeObserver(placeInk);
    resizer.observe(listRef.value);
    document.addEventListener('pointerdown', closeOnOutside);
    document.addEventListener('keydown', closeOnEscape);
});

onBeforeUnmount(() => {
    resizer?.disconnect();
    document.removeEventListener('pointerdown', closeOnOutside);
    document.removeEventListener('keydown', closeOnEscape);
});
</script>

<template>
    <header ref="headerRef" class="navbar" data-no-ink>
        <nav class="navbar-inner page-width" aria-label="Main">
            <a href="#home" class="nav-logo" aria-label="wj. Back to start" @click="goTo('#home')">
                <RippleText text="wj." />
            </a>

            <ul ref="listRef" class="nav-list" @mouseleave="pointed = null" @focusout="pointed = null">
                <li v-for="link in LINKS" :key="link.hash">
                    <a :href="link.hash" class="nav-link" :aria-label="link.label"
                        :aria-current="current === link.hash ? 'true' : undefined" @mouseenter="pointed = link.hash"
                        @focus="pointed = link.hash" @click="goTo(link.hash)">
                        <RippleText :text="link.label" />
                    </a>
                </li>
                <li class="nav-ink" :class="{ 'is-forward': ink.isForward, 'is-ready': ink.isReady }"
                    :style="{ left: `${ink.left}px`, right: `${ink.right}px` }" aria-hidden="true">
                    <svg viewBox="0 0 100 10" preserveAspectRatio="none">
                        <path d="M0 6.5C16 2.5 38 1 62 2c16 .6 29 1.5 38 1.2C88 5.5 74 6.2 58 7 38 8 16 9 0 6.5Z" />
                    </svg>
                </li>
            </ul>

            <button ref="toggleRef" type="button" class="nav-toggle" :aria-label="isOpen ? 'Close menu' : 'Open menu'"
                :aria-expanded="isOpen" aria-controls="nav-panel" @click="isOpen = !isOpen">
                <span></span>
                <span></span>
            </button>
        </nav>

        <!-- Durations cover the last link's delay, which the panel itself doesn't wait for -->
        <Transition name="panel" :duration="{ enter: 650, leave: 200 }">
            <div v-show="isOpen" id="nav-panel" class="nav-panel">
                <ul class="page-width">
                    <li v-for="(link, index) in LINKS" :key="link.hash" :style="{ '--i': index }">
                        <a :href="link.hash" :aria-current="current === link.hash ? 'true' : undefined"
                            @click="goTo(link.hash)">{{ link.label }}</a>
                    </li>
                </ul>
            </div>
        </Transition>
    </header>
</template>

<style scoped>
.navbar {
    position: fixed;
    inset: 0 0 auto;
    z-index: 1000;
    background-color: var(--bg-color);
}

.navbar-inner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 4rem;
}

.nav-logo {
    padding-block: 0.5rem;
    font-family: var(--splash-font);
    font-size: 1.5rem;
    font-weight: 700;
    letter-spacing: 1px;
    text-decoration: none;
    color: var(--text-strong);
}

.nav-list {
    position: relative;
    display: flex;
    /* Links touch, so the ink never falls back while moving between them */
    margin-right: -1.1rem;
}

.nav-link {
    display: block;
    padding: 0.75rem 1.1rem;
    font-weight: 700;
    letter-spacing: 1.5px;
    text-decoration: none;
    transition: color 0.25s;
}

.nav-link[aria-current] {
    color: var(--text-strong);
}

/* The leading edge moves first and the tail catches up, like a dragged brush */
.nav-ink {
    position: absolute;
    bottom: 0.3rem;
    height: 0.45rem;
    padding-inline: 0.9rem;
    color: var(--accent-1);
    pointer-events: none;
    opacity: 0;
}

.nav-ink.is-ready {
    opacity: 1;
    transition: left 0.24s cubic-bezier(0.3, 0.7, 0.2, 1), right 0.5s cubic-bezier(0.3, 0.9, 0.2, 1), opacity 0.3s;
}

.nav-ink.is-ready.is-forward {
    transition-duration: 0.5s, 0.24s, 0.3s;
}

.nav-ink svg {
    display: block;
    width: 100%;
    height: 100%;
    fill: currentColor;
}

/* Phone menu */
.nav-toggle {
    display: none;
    position: relative;
    width: 2.75rem;
    height: 2.75rem;
    margin-right: -0.6rem;
}

.nav-toggle span {
    position: absolute;
    top: calc(50% - 1.25px);
    left: 0.6rem;
    right: 0.6rem;
    height: 2.5px;
    border-radius: 2px;
    background: var(--text-strong);
    transition: translate 0.3s cubic-bezier(0.3, 0.7, 0.2, 1), rotate 0.3s cubic-bezier(0.3, 0.7, 0.2, 1);
}

.nav-toggle span:first-child {
    translate: 0 -4px;
}

.nav-toggle span:last-child {
    translate: 0 4px;
}

.nav-toggle[aria-expanded='true'] span:first-child {
    translate: 0 0;
    rotate: 45deg;
}

.nav-toggle[aria-expanded='true'] span:last-child {
    translate: 0 0;
    rotate: -45deg;
}

.nav-panel {
    display: none;
    position: absolute;
    inset: 100% 0 auto;
    padding-block: 0.5rem 1.75rem;
    background: var(--bg-color);
    border-bottom: 3px dotted var(--line);
}

.nav-panel a {
    display: block;
    padding-block: 0.4rem;
    font-family: var(--title-font);
    font-size: 2rem;
    font-weight: 500;
    line-height: 1.3;
    letter-spacing: 2px;
    text-decoration: none;
}

.nav-panel a[aria-current] {
    color: var(--accent-1);
}

@media (max-width: 640px) {
    .nav-list {
        display: none;
    }

    .nav-toggle {
        display: block;
    }

    .nav-panel {
        display: block;
    }
}

.panel-enter-active {
    transition: clip-path 0.35s cubic-bezier(0.3, 0.7, 0.2, 1);
}

.panel-leave-active {
    transition: clip-path 0.2s ease-in;
}

.panel-enter-from,
.panel-leave-to {
    clip-path: inset(0 0 100% 0);
}

.panel-enter-to,
.panel-leave-from {
    clip-path: inset(0);
}

.panel-enter-active li {
    transition: translate 0.4s cubic-bezier(0.3, 1.4, 0.5, 1), opacity 0.3s;
    transition-delay: calc(var(--i) * 45ms);
}

.panel-enter-from li {
    translate: 0 -0.75rem;
    opacity: 0;
}
</style>
