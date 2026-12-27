<script setup>
defineProps({
    skills: Object,
});
</script>

<template>
    <div class="skills">
        <div data-reveal>
            <h3>Tech</h3>
            <ul class="tags">
                <li v-for="skill in skills.tech_skills" :key="skill" class="tag">{{ skill }}</li>
            </ul>
        </div>
        <div data-reveal>
            <h3>Art</h3>
            <ul class="tags">
                <li v-for="skill in skills.art_skills" :key="skill" class="tag is-art">{{ skill }}</li>
            </ul>
        </div>
    </div>
</template>
