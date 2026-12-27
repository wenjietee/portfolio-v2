<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue';
import { useBrush } from '../composables/useBrush';
import { InkStroke } from '../utils/ink';
import { burst, drawSymbols } from '../utils/symbols';
import { prefersReducedMotion } from '../utils/motion';
import { isOverText } from '../utils/textUtils';

const { brush } = useBrush();
const canvasRef = ref(null);

const INK = '#ece9e1';
const DRY_TIME = 1600; // how long finished ink stays, in ms
const FADE_TIME = 900;
const MAX_STROKES = 6;
const BURST_GAP = 22; // px dragged between bursts
const MAX_SYMBOLS = 240;

let ctx = null;
let ratio = 1;
let strokes = [];
let symbols = [];
let current = null; // the ink stroke being drawn
let burstFrom = null; // where the last burst happened, while dragging in code mode
let frameId = null;
let lastFrame = 0;

const sizeCanvas = () => {
    const canvas = canvasRef.value;
    ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * ratio;
    canvas.height = window.innerHeight * ratio;
    ctx = canvas.getContext('2d');
    strokes = [];
    symbols = [];
    current = null;
    burstFrom = null;
};

const render = (now) => {
    const elapsed = Math.min(now - lastFrame, 50);
    lastFrame = now;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, canvasRef.value.width, canvasRef.value.height);

    strokes = strokes.filter((stroke) => !stroke.endedAt || now - stroke.endedAt < DRY_TIME + FADE_TIME);
    for (const stroke of strokes) {
        const fading = stroke.endedAt ? now - stroke.endedAt - DRY_TIME : 0;
        ctx.globalAlpha = 1 - Math.max(0, fading) / FADE_TIME;
        ctx.drawImage(stroke.canvas, 0, 0);
    }

    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    symbols = drawSymbols(ctx, symbols, elapsed, INK);

    // Only keep animating while there is something on screen
    frameId = strokes.length || symbols.length ? requestAnimationFrame(render) : null;
};

const wake = () => {
    if (frameId !== null) return;
    lastFrame = performance.now();
    frameId = requestAnimationFrame(render);
};

const addBurst = (x, y, count) => {
    symbols = [...symbols, ...burst(x, y, count, { still: prefersReducedMotion() })].slice(-MAX_SYMBOLS);
    burstFrom = { x, y };
    wake();
};

// Dragging from text highlights it, dragging from anywhere else draws.
// The splash is a canvas first, so its headline can be drawn over.
const isReadable = (e) =>
    e.target instanceof Element && !e.target.closest('#home') && isOverText(e.target, e.clientX, e.clientY);

const start = (e) => {
    if (!brush.on || e.button !== 0 || !e.isPrimary) return;
    if (e.target.closest?.('a, button, [data-no-ink], [role="dialog"], .p-dialog-mask, .p-menu')) return;
    if (isReadable(e)) return;
    window.getSelection()?.removeAllRanges();

    if (brush.mode === 'code') {
        addBurst(e.clientX, e.clientY, 16);
        return;
    }

    const layer = document.createElement('canvas');
    layer.width = canvasRef.value.width;
    layer.height = canvasRef.value.height;
    current = new InkStroke({ canvas: layer, ratio, color: INK, x: e.clientX, y: e.clientY, time: e.timeStamp });
    strokes = [...strokes, current].slice(-MAX_STROKES);
    wake();
};

const move = (e) => {
    if (!e.isPrimary) return;
    if (current) {
        current.moveTo(e.clientX, e.clientY, e.timeStamp);
        if (current.distance > 60) brush.tried.art = true;
    } else if (burstFrom && Math.hypot(e.clientX - burstFrom.x, e.clientY - burstFrom.y) > BURST_GAP) {
        addBurst(e.clientX, e.clientY, 5);
        brush.tried.code = true;
    }
    if (brush.on && !e.buttons) {
        document.documentElement.classList.toggle('is-over-text', isReadable(e));
    }
};

const stop = () => {
    current?.end(performance.now());
    current = null;
    burstFrom = null;
};

// The browser took over the gesture (a finger scrolling the page), so it was never a stroke
const cancel = () => {
    strokes = strokes.filter((stroke) => stroke !== current);
    current = null;
    burstFrom = null;
};

// Keeps the browser from highlighting text or dragging images mid-stroke
const holdSelection = (e) => {
    if (current || burstFrom) e.preventDefault();
};

watch(() => brush.on, (on) => {
    document.documentElement.classList.toggle('is-painting', on);
    if (!on) stop();
}, { immediate: true });

const listeners = { pointerdown: start, pointermove: move, pointerup: stop, pointercancel: cancel, blur: stop, resize: sizeCanvas, selectstart: holdSelection, dragstart: holdSelection };

onMounted(() => {
    sizeCanvas();
    for (const [name, handler] of Object.entries(listeners)) window.addEventListener(name, handler);
});

onBeforeUnmount(() => {
    cancelAnimationFrame(frameId);
    document.documentElement.classList.remove('is-painting', 'is-over-text');
    for (const [name, handler] of Object.entries(listeners)) window.removeEventListener(name, handler);
});
</script>

<template>
    <canvas ref="canvasRef" class="paint-canvas" aria-hidden="true" />
</template>
