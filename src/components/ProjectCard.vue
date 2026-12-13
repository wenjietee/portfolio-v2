<script setup>
import { zoomOnHover } from '../utils/animUtils';
import ProjectModal from './ProjectModal.vue';
import { ref, computed } from "vue";

const props = defineProps({
    project: Object,
})

const visible = ref(false);

// Placeholder projects (e.g. "COMING SOON") have nothing to show in a modal
const hasDetails = computed(() => Boolean(props.project.description || props.project.images?.length));

const showModal = () => {
    if (hasDetails.value) visible.value = true;
};

</script>

<template>
    <div class="grid project-card-container" :class="{ 'cursor-pointer': hasDetails }" @click="showModal">
        <div class="col-12">
            <div class="overflow-hidden">
                <img :src="project.preview" :alt="`${project.name}-preview`" class="project-preview overflow-hidden"
                    @mouseenter="zoomOnHover($event, 1.2)" @mouseleave="zoomOnHover($event, 1)" />
            </div>
        </div>
        <div class="col-12"><span class="project-name">{{ project.name }}</span><template v-if="project.label"> · <span
                    class="project-label">{{ project.label }}</span></template></div>
    </div>
    <div v-if="hasDetails">
        <ProjectModal :project="project" v-model:visible="visible" />
    </div>
</template>