<script setup>
import PerspectiveLayer from '../components/PerspectiveLayer.vue';
import TranslateLayer from '../components/TranslateLayer.vue';
import Skills from './Skills.vue';
import { asset } from '../utils/asset';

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
            <div class="about-portrait" data-reveal>
                <TranslateLayer :speed="0.8">
                    <PerspectiveLayer>
                        <img :src="asset(about.portrait)" :alt="`Portrait of ${about.name}`" width="1000" height="1153"
                            loading="lazy" />
                    </PerspectiveLayer>
                </TranslateLayer>
            </div>
        </div>
        <Skills :skills="{ tech_skills: about.tech_skills, art_skills: about.art_skills }" />
    </section>
</template>
