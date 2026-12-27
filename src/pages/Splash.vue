<script setup>
import TranslateLayer from '../components/TranslateLayer.vue';
import DragHint from '../components/DragHint.vue';
import { useBrush } from '../composables/useBrush';

const { brush, pick } = useBrush();
</script>

<template>
    <section id="home" class="splash-stage">
        <TranslateLayer :speed="4">
            <h1 class="splash-headline" data-reveal>wj.<button type="button" class="splash-word is-art"
                    :aria-pressed="brush.on && brush.mode === 'art'" @click="pick('art')"><span>art</span></button>/<button
                    type="button" class="splash-word is-code" :aria-pressed="brush.on && brush.mode === 'code'"
                    @click="pick('code')"><span>code</span></button></h1>
        </TranslateLayer>
        <TranslateLayer :speed="2">
            <p class="splash-title" data-reveal>creative developer</p>
        </TranslateLayer>
        <div class="splash-hint">
            <Transition name="hint">
                <DragHint v-if="brush.on && !brush.tried[brush.mode]" :key="brush.mode" :mode="brush.mode" />
            </Transition>
        </div>
    </section>
</template>
