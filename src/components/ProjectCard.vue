<script setup>
import { ref, computed } from 'vue';
import ProjectModal from './ProjectModal.vue';
import { asset } from '../utils/asset';

const props = defineProps({
    project: Object,
});

const visible = ref(false);

// Placeholder projects (e.g. "COMING SOON") have nothing to show in a modal
const hasDetails = computed(() => Boolean(props.project.description || props.project.images?.length));
</script>

<template>
    <button v-if="hasDetails" type="button" class="project-card" aria-haspopup="dialog" @click="visible = true">
        <span class="project-preview">
            <img :src="asset(project.preview)" alt="" loading="lazy" />
        </span>
        <span class="project-caption">
            <span class="project-name">{{ project.name }}</span>
            <span v-if="project.label" class="project-label">{{ project.label }}</span>
        </span>
    </button>
    <div v-else class="project-card is-placeholder">
        <span class="project-preview"></span>
        <span class="project-caption">
            <span class="project-name">{{ project.name }}</span>
        </span>
    </div>
    <ProjectModal v-if="hasDetails" v-model:visible="visible" :project="project" />
</template>
