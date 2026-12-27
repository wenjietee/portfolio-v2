<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';
import { gsap } from 'gsap';
import { prefersReducedMotion } from '../utils/motion';

const props = defineProps({
    speed: {
        type: Number,
        default: 1,
    },
});

const layerRef = ref(null);
let moveX = null;
let moveY = null;

const handleMouseMove = (e) => {
    moveX(-(e.clientX - window.innerWidth / 2) * 0.02 * props.speed);
    moveY(-(e.clientY - window.innerHeight / 2) * 0.02 * props.speed);
};

onMounted(() => {
    if (prefersReducedMotion()) return;
    moveX = gsap.quickTo(layerRef.value, 'x', { duration: 0.5, ease: 'power2.out' });
    moveY = gsap.quickTo(layerRef.value, 'y', { duration: 0.5, ease: 'power2.out' });
    window.addEventListener('mousemove', handleMouseMove);
});

onBeforeUnmount(() => {
    window.removeEventListener('mousemove', handleMouseMove);
});
</script>

<template>
    <div ref="layerRef">
        <slot></slot>
    </div>
</template>
