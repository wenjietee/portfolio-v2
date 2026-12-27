<script setup>
import { prefersReducedMotion } from '../utils/motion';

defineProps({
    mode: String,
});

const still = prefersReducedMotion();
const isTouch = window.matchMedia('(pointer: coarse)').matches;

const PATH = 'M30 50 C 60 10, 90 10, 110 40 S 160 70, 190 28';
// Press, drag, let go, pause
const TIMES = '0;0.12;0.62;1';
const EASE = '0 0 1 1;0.45 0 0.4 1;0 0 1 1';

// Where along the drag each symbol pops
const SYMBOLS = [
    { text: '{', x: 48, y: 22, at: 0.22 },
    { text: '/', x: 84, y: 34, at: 0.32 },
    { text: '=>', x: 118, y: 24, at: 0.41 },
    { text: ';', x: 144, y: 66, at: 0.49 },
    { text: '}', x: 178, y: 56, at: 0.57 },
];
</script>

<template>
    <svg class="drag-hint" viewBox="0 0 220 100" role="img"
        :aria-label="mode === 'art' ? 'Drag to paint' : 'Drag to throw code symbols'">
        <path v-if="mode === 'art'" :d="PATH" pathLength="100" class="drag-hint-ink" stroke-dasharray="100 200"
            :stroke-dashoffset="still ? 0 : 100">
            <template v-if="!still">
                <animate attributeName="stroke-dashoffset" values="100;100;0;0" :keyTimes="TIMES" calcMode="spline"
                    :keySplines="EASE" dur="2.8s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;0.12;0.7;0.9;1" dur="2.8s"
                    repeatCount="indefinite" />
            </template>
        </path>
        <template v-else>
            <text v-for="symbol in SYMBOLS" :key="symbol.text" :x="symbol.x" :y="symbol.y" class="drag-hint-symbol"
                :opacity="still ? 1 : 0">{{ symbol.text }}
                <animate v-if="!still" attributeName="opacity" values="0;0;1;0;0"
                    :keyTimes="`0;${symbol.at - 0.02};${symbol.at};${symbol.at + 0.2};1`" dur="2.8s"
                    repeatCount="indefinite" />
            </text>
        </template>

        <g :transform="still ? 'translate(190 28)' : undefined">
            <animateMotion v-if="!still" :path="PATH" keyPoints="0;0;1;1" :keyTimes="TIMES" calcMode="spline"
                :keySplines="EASE" dur="2.8s" repeatCount="indefinite" />
            <circle v-if="isTouch" r="10" class="drag-hint-body" />
            <!-- The left button sits on the path, so the line comes from the click -->
            <g v-else transform="translate(-6 -6)">
                <rect width="26" height="38" rx="9" class="drag-hint-body" />
                <path d="M13 0 H9 A9 9 0 0 0 0 9 V16 H13 Z" class="drag-hint-button">
                    <animate v-if="!still" attributeName="opacity" values="0;1;1;0;0" keyTimes="0;0.1;0.62;0.68;1"
                        dur="2.8s" repeatCount="indefinite" />
                </path>
                <path d="M0 16 H26 M13 0 V16" class="drag-hint-line" />
                <rect x="10" y="4" width="6" height="9" rx="3" class="drag-hint-body" />
            </g>
        </g>
    </svg>
</template>
