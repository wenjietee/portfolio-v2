<script setup>
import ProjectCard from '../components/ProjectCard.vue';

defineProps({
    projects: Array,
});
</script>

<template>
    <section id="projects" class="page-width">
        <h2 class="title" data-reveal>Crafts</h2>
        <ul class="project-grid">
            <li v-for="project in projects" :key="project.name" data-reveal>
                <ProjectCard :project="project" />
            </li>
        </ul>
    </section>
</template>
