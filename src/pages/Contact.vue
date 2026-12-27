<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';

defineProps({
    about: Object,
});

const currentTime = ref('');
let timer = null;

const updateTime = () => {
    currentTime.value = new Date().toLocaleTimeString('en-US', { timeZone: 'Asia/Singapore' });
};

onMounted(() => {
    updateTime();
    timer = setInterval(updateTime, 1000);
});
onBeforeUnmount(() => {
    clearInterval(timer);
});
</script>

<template>
    <footer id="contact" class="page-width">
        <h2 class="title" data-reveal>Hello</h2>
        <a class="contact-email" :href="`mailto:${about.email}`" data-reveal>{{ about.email }}</a>
        <p class="contact-tagline" data-reveal>{{ about.tagline }}</p>
        <div class="contact-footer" data-reveal>
            <span>{{ about.name }} © {{ new Date().getFullYear() }}</span>
            <span class="contact-time">{{ currentTime }} SGT (GMT+8)</span>
            <ul class="contact-social">
                <li v-for="social in about.socials" :key="social.name">
                    <a :href="social.url" target="_blank" rel="noopener">{{ social.name }}</a>
                </li>
            </ul>
        </div>
    </footer>
</template>
