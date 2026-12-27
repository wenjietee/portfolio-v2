<script setup>
import { computed } from 'vue';
import content from '../content.json';
import { makeRoom, closeRoom, popPill } from '../utils/pillMotion';

const props = defineProps({
    label: String,
});

const ART_SKILLS = new Set(content.about.art_skills.map((skill) => skill.toLowerCase()));

// Art pills are coral and throw paint, code pills are mint and throw symbols
const kind = computed(() => (ART_SKILLS.has(props.label.toLowerCase()) ? 'art' : 'code'));
</script>

<template>
    <!-- The slot stays put while the pill floats, so hovering never flickers -->
    <li class="pill-slot" data-no-ink @mouseenter="makeRoom($event.currentTarget)"
        @mouseleave="closeRoom($event.currentTarget)" @click="popPill($event.currentTarget, kind)">
        <span class="pill" :class="`is-${kind}`">{{ label }}</span>
    </li>
</template>

<style scoped>
.pill-slot {
    cursor: pointer;
    user-select: none;
    -webkit-user-select: none;
    -webkit-tap-highlight-color: transparent;
}

.pill {
    display: block;
    padding: 0.15rem 0.75rem;
    border-radius: 1rem;
    font-size: 0.9375rem;
    font-weight: 500;
    color: var(--bg-color);
    transition: translate 0.25s cubic-bezier(0.2, 0.9, 0.3, 1.4), box-shadow 0.25s;
}

.is-art {
    background: var(--accent-1);
}

.is-code {
    background: var(--accent-2);
}

@media (hover: hover) {
    .pill-slot:hover {
        z-index: 1;
    }

    .pill-slot:hover .pill {
        translate: 0 -0.4rem;
        box-shadow: 0 0.6rem 0.9rem rgb(8 9 18 / 0.45);
        animation: pill-float 0.9s ease-in-out 0.25s infinite alternate;
    }

    .pill-slot:nth-child(even):hover .pill {
        --tilt: -2.5deg;
    }
}

@keyframes pill-float {
    from {
        translate: 0 -0.4rem;
        rotate: 0deg;
    }

    to {
        translate: 0 -0.65rem;
        rotate: var(--tilt, 2.5deg);
    }
}
</style>

<!-- Unscoped: these pieces are added to the end of the page by utils/pillMotion.js -->
<style>
.pop-layer {
    position: fixed;
    inset: 0;
    z-index: 2000;
    overflow: hidden;
    pointer-events: none;
}

.pop-piece,
.pop-ring {
    position: absolute;
}

.pop-piece {
    font: 700 1rem / 1 ui-monospace, Consolas, monospace;
}

.pop-piece svg {
    display: block;
}

.pop-ring {
    border: 2px solid;
    border-radius: 2rem;
}
</style>
