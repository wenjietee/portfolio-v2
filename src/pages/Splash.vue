<script setup>
import { computed } from 'vue';
import TranslateLayer from '../components/TranslateLayer.vue';
import { useBrush } from '../composables/useBrush';

const { brush, pick } = useBrush();

const hint = computed(() => {
    if (!brush.on) return 'pick art or code, then draw';
    return brush.mode === 'art' ? 'drag anywhere to paint' : 'drag anywhere to write code';
});
</script>

<template>
    <section id="home" class="splash-stage">
        <TranslateLayer :speed="4">
            <h1 class="splash-headline" data-reveal>wj.<button type="button" class="splash-word is-art"
                    :aria-pressed="brush.on && brush.mode === 'art'" @click="pick('art')">art</button>/<button
                    type="button" class="splash-word is-code" :aria-pressed="brush.on && brush.mode === 'code'"
                    @click="pick('code')">code</button></h1>
        </TranslateLayer>
        <TranslateLayer :speed="2">
            <p class="splash-title" data-reveal>creative developer</p>
        </TranslateLayer>
        <p class="splash-hint" data-reveal aria-live="polite">{{ hint }}</p>
    </section>
</template>
