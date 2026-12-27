<script setup>
import TranslateLayer from '../components/TranslateLayer.vue';
import DragHint from '../components/DragHint.vue';
import { useBrush } from '../composables/useBrush';
import { popWord } from '../utils/burst';

const { brush, pick } = useBrush();

const pickWord = (event, mode) => {
    pick(mode);
    popWord(event.currentTarget, mode);
};
</script>

<template>
    <section id="home" class="splash-stage">
        <TranslateLayer :speed="4">
            <h1 class="splash-headline" data-reveal>wj.<button type="button" class="splash-word is-art"
                    :aria-pressed="brush.on && brush.mode === 'art'" @click="pickWord($event, 'art')"><span>art</span></button>/<button
                    type="button" class="splash-word is-code" :aria-pressed="brush.on && brush.mode === 'code'"
                    @click="pickWord($event, 'code')"><span>code</span></button></h1>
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
