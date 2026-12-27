<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue';
import { useBrush, BRUSH_COLORS } from '../composables/useBrush';
import { Stroke } from '../utils/paint';

const { brush } = useBrush();
const canvasRef = ref(null);

const DRY_TIME = 1600; // how long finished paint stays, in ms
const FADE_TIME = 900;
const MAX_STROKES = 6;

let ctx = null;
let ratio = 1;
let strokes = [];
let current = null;
let frameId = null;

const sizeCanvas = () => {
    const canvas = canvasRef.value;
    ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * ratio;
    canvas.height = window.innerHeight * ratio;
    ctx = canvas.getContext('2d');
    strokes = [];
    current = null;
};

const render = (now) => {
    ctx.clearRect(0, 0, canvasRef.value.width, canvasRef.value.height);
    strokes = strokes.filter((stroke) => !stroke.endedAt || now - stroke.endedAt < DRY_TIME + FADE_TIME);

    for (const stroke of strokes) {
        const fading = stroke.endedAt ? now - stroke.endedAt - DRY_TIME : 0;
        ctx.globalAlpha = 1 - Math.max(0, fading) / FADE_TIME;
        ctx.drawImage(stroke.canvas, 0, 0);
    }

    // Only keep animating while there is paint on screen
    frameId = strokes.length ? requestAnimationFrame(render) : null;
};

const start = (e) => {
    if (!brush.on || e.button !== 0 || !e.isPrimary) return;
    if (e.target.closest?.('a, button, [role="dialog"], .p-dialog-mask, .p-menu')) return;

    const layer = document.createElement('canvas');
    layer.width = canvasRef.value.width;
    layer.height = canvasRef.value.height;
    current = new Stroke({
        canvas: layer,
        ratio,
        mode: brush.mode,
        color: BRUSH_COLORS[brush.color],
        x: e.clientX,
        y: e.clientY,
    });
    strokes = [...strokes, current].slice(-MAX_STROKES);
    frameId ??= requestAnimationFrame(render);
};

const move = (e) => {
    if (current && e.isPrimary) current.moveTo(e.clientX, e.clientY);
};

const stop = () => {
    current?.end(performance.now());
    current = null;
};

// Text can only be highlighted while the brush is off
watch(() => brush.on, (on) => {
    document.documentElement.classList.toggle('is-painting', on);
    if (on) window.getSelection()?.removeAllRanges();
    else stop();
});

const listeners = { pointerdown: start, pointermove: move, pointerup: stop, pointercancel: stop, blur: stop, resize: sizeCanvas };

onMounted(() => {
    sizeCanvas();
    for (const [name, handler] of Object.entries(listeners)) window.addEventListener(name, handler);
});

onBeforeUnmount(() => {
    cancelAnimationFrame(frameId);
    document.documentElement.classList.remove('is-painting');
    for (const [name, handler] of Object.entries(listeners)) window.removeEventListener(name, handler);
});
</script>

<template>
    <canvas ref="canvasRef" class="paint-canvas" aria-hidden="true" />
</template>
