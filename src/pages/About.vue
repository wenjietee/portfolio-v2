<script setup>
import PerspectiveLayer from '../components/PerspectiveLayer.vue';
import TranslateLayer from '../components/TranslateLayer.vue';
import Skills from './Skills.vue';

defineProps({
    about: Object,
});
</script>

<template>
    <section id="about" class="page-width">
        <h2 class="title" data-reveal>Bio</h2>
        <div class="about-grid">
            <div class="about-text" data-reveal>
                <h3>{{ about.headline }}</h3>
                <p v-for="paragraph in about.description" :key="paragraph">{{ paragraph }}</p>
            </div>
            <!-- Placeholder: something fun goes in this frame -->
            <div class="about-frame" data-reveal aria-hidden="true">
                <TranslateLayer :speed="0.8">
                    <PerspectiveLayer>
                        <div class="about-frame-canvas"></div>
                    </PerspectiveLayer>
                </TranslateLayer>
            </div>
        </div>
        <Skills :skills="{ tech_skills: about.tech_skills, art_skills: about.art_skills }" />
    </section>
</template>
