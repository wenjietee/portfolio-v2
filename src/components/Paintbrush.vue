<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';

const canvasRef = ref(null);

// Plain (non-reactive) state: this changes every frame and nothing in the template reads it
let ctx = null;
let points = [];
let hue = Math.floor(Math.random() * 360);
let isDrawing = false;
let frameId = null;

const MAX_AGE = 15;

// Resizing a canvas resets its context state, so stroke settings are re-applied every time
const sizeCanvas = () => {
    const canvas = canvasRef.value;
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    ctx = canvas.getContext('2d');
    ctx.lineWidth = 20;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
};

const draw = () => {
    if (ctx) {
        ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

        points = points.filter((point) => ++point.age <= MAX_AGE);

        for (let i = 1; i < points.length; i++) {
            const prevPoint = points[i - 1];
            const point = points[i];
            ctx.beginPath();
            ctx.moveTo(prevPoint.x, prevPoint.y);
            ctx.lineTo(point.x, point.y);
            ctx.strokeStyle = `hsl(${hue},100%,50%)`;
            ctx.stroke();
        }
    }

    frameId = requestAnimationFrame(draw);
};

const handleMouseDown = () => { isDrawing = true; };
const handleMouseUp = () => { isDrawing = false; };

const handleMouseMove = (e) => {
    if (!isDrawing) return;
    points.push({ x: e.clientX, y: e.clientY, age: 0 });
    hue++;
};

onMounted(() => {
    sizeCanvas();
    draw();

    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('resize', sizeCanvas);
});

onBeforeUnmount(() => {
    cancelAnimationFrame(frameId);
    window.removeEventListener('mousedown', handleMouseDown);
    window.removeEventListener('mouseup', handleMouseUp);
    window.removeEventListener('mousemove', handleMouseMove);
    window.removeEventListener('resize', sizeCanvas);
});
</script>

<template>
    <canvas id="draw" ref="canvasRef" style="position: fixed; top: 0; left: 0; pointer-events: none; z-index: 9999;" />
</template>
