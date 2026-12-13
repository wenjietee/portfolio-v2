<script setup>

import Dialog from 'primevue/dialog';
import Galleria from 'primevue/galleria';
const props = defineProps({
    project: Object,
})
const visible = defineModel("visible")
</script>


<template>
    <Dialog class="project-modal" v-model:visible="visible" dismissableMask modal maximizable :maximized="true">
        <template #container="{ closeCallback }">
            <div class="grid">
                <div class="col-12" v-if="project.images.length > 0">
                    <Galleria :value="project.images" :circular="true" :showItemNavigators="true"
                        :showThumbnails="false">
                        <template #item="slotProps">
                            <img :src="slotProps.item" :alt="slotProps.item" style="width: 100%; display: block;"
                                class="project-image img-cover" />
                        </template>
                    </Galleria>
                </div>
                <div class="grid col-12 project-modal-content">
                    <div class="col-12 text-left project-name">{{ project.name }}</div>
                    <div class="col-12 text-left project-label">{{ project.tech.join(" / ") }}</div>
                    <div class="col-12 text-left project-label">{{ project.description }}</div>
                    <div class="col-6">
                        <div class="flex flex-wrap align-items-start gap-2">
                            <div v-if="project.repo">
                                <a class="project-link" :href="project.repo" target="_blank" rel="noopener">
                                    GITHUB
                                </a>
                            </div>
                            <span v-if="project.repo && project.url">·</span>
                            <div v-if="project.url">
                                <a class="project-link" :href="project.url" target="_blank" rel="noopener">
                                    VIEW <i class="text-left pi pi-external-link"></i>
                                </a>
                            </div>
                        </div>
                    </div>
                    <div class="col-6 text-right cursor-pointer modal-close" @click="closeCallback">
                        <i class="pi pi-times"></i>
                    </div>
                </div>
            </div>
        </template>
    </Dialog>
</template>