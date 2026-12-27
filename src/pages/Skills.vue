<script setup>
import PillList from '../components/PillList.vue';

defineProps({
    skills: Object,
});
</script>

<template>
    <div class="skills">
        <div data-reveal>
            <h3>Tech</h3>
            <PillList :labels="skills.tech_skills" />
        </div>
        <div data-reveal>
            <h3>Art</h3>
            <PillList :labels="skills.art_skills" />
        </div>
    </div>
</template>
