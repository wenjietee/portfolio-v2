<script setup>
defineProps({
    text: String,
});
</script>

<template>
    <!-- Letters lift one after another when the parent link is hovered or focused.
         The link carries the readable label, so the split letters are hidden from screen readers. -->
    <span class="ripple" aria-hidden="true">
        <span v-for="(letter, index) in text" :key="index" class="ripple-letter" :style="{ '--i': index }">{{ letter
            }}</span>
    </span>
</template>

<style scoped>
.ripple {
    display: inline-block;
    white-space: nowrap;
}

/* Transitions rather than keyframes, so leaving halfway through never snaps */
.ripple-letter {
    display: inline-block;
    transition: translate 0.35s cubic-bezier(0.3, 1.9, 0.5, 1), color 0.2s;
    transition-delay: calc(var(--i) * 28ms);
}

@media (hover: hover) {
    a:hover .ripple-letter {
        translate: 0 -0.2em;
        color: var(--accent-1);
    }
}

a:focus-visible .ripple-letter {
    translate: 0 -0.2em;
    color: var(--accent-1);
}
</style>
