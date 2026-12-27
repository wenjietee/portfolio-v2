<script setup>
import Pill from './Pill.vue';

defineProps({
    labels: Array,
});
</script>

<template>
    <ul class="pill-list">
        <Pill v-for="label in labels" :key="label" :label="label" />
    </ul>
</template>

<style scoped>
.pill-list {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
}
</style>
