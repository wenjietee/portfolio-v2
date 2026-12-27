<script setup>
import { useBrush, BRUSH_COLORS } from '../composables/useBrush';

const { brush, toggle } = useBrush();
</script>

<template>
    <div class="brush-widget" :class="{ 'is-on': brush.on }">
        <div v-if="brush.on" class="brush-colors" role="group" aria-label="Brush colour">
            <button v-for="(color, index) in BRUSH_COLORS" :key="color.name" type="button" class="brush-color"
                :aria-label="color.name" :aria-pressed="brush.color === index"
                :style="{ '--swatch': `hsl(${color.h}, ${color.s}%, ${color.l}%)` }" @click="brush.color = index" />
        </div>
        <button type="button" class="brush-toggle" aria-label="Paintbrush" :aria-pressed="brush.on"
            :title="brush.on ? 'Put the brush down' : 'Pick up the brush'" @click="toggle">
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8"
                stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M20.5 3.5c-1-1-2.300-.6-3.400.4L9.600 11.200l3.200 3.200 7.300-7.500c1-1.100 1.400-2.400.4-3.400Z" />
                <path d="M9.600 11.200c-2.600-.3-4.400 1.300-4.700 3.700-.2 1.900-.9 3.200-2.400 4.100 3.900 1.900 9.900 1.200 10.300-4.600" />
            </svg>
        </button>
    </div>
</template>
