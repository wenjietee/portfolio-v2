<script setup>
import Dialog from 'primevue/dialog';
import Galleria from 'primevue/galleria';
import { asset } from '../utils/asset';

defineProps({
    project: Object,
});
const visible = defineModel('visible');
</script>

<template>
    <Dialog v-model:visible="visible" class="project-modal" :aria-label="project.name" dismissableMask modal blockScroll
        :draggable="false">
        <template #container="{ closeCallback }">
            <button type="button" class="modal-close" aria-label="Close" autofocus @click="closeCallback">
                <i class="pi pi-times" aria-hidden="true"></i>
            </button>
            <Galleria v-if="project.images.length" :value="project.images" circular
                :showItemNavigators="project.images.length > 1" :showThumbnails="false">
                <template #item="{ item }">
                    <img :src="asset(item)" :alt="`${project.name} screenshot`" class="modal-image" />
                </template>
            </Galleria>
            <div class="modal-content">
                <h3>{{ project.name }}</h3>
                <p>{{ project.description }}</p>
                <ul class="tags">
                    <li v-for="tech in project.tech" :key="tech" class="tag">{{ tech }}</li>
                </ul>
                <div v-if="project.url || project.repo" class="modal-links">
                    <a v-if="project.url" :href="project.url" target="_blank" rel="noopener">View project <i
                            class="pi pi-external-link" aria-hidden="true"></i></a>
                    <a v-if="project.repo" :href="project.repo" target="_blank" rel="noopener">GitHub <i
                            class="pi pi-external-link" aria-hidden="true"></i></a>
                </div>
            </div>
        </template>
    </Dialog>
</template>
