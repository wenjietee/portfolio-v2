<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';
import Menu from 'primevue/menu';
import { animateNavText, resetNavText } from '../utils/animUtils';

const links = [
    { label: 'Start', url: '#home' },
    { label: 'Bio', url: '#about' },
    { label: 'Crafts', url: '#projects' },
    { label: 'Journey', url: '#experience' },
    { label: 'Hello', url: '#contact' },
];

const menu = ref();
const current = ref('#home');
let observer = null;

onMounted(() => {
    // A section is current while it crosses the middle of the screen
    observer = new IntersectionObserver((entries) => {
        const entry = entries.find((item) => item.isIntersecting);
        if (entry) current.value = `#${entry.target.id}`;
    }, { rootMargin: '-50% 0px -50% 0px' });
    links.forEach(({ url }) => observer.observe(document.querySelector(url)));
});

onBeforeUnmount(() => observer?.disconnect());
</script>

<template>
    <header class="navbar">
        <nav class="navbar-inner page-width" aria-label="Main">
            <a href="#home" class="nav-logo">wj.</a>
            <ul class="nav-list">
                <li v-for="link in links" :key="link.url">
                    <a :href="link.url" class="nav-link" :aria-current="current === link.url ? 'true' : undefined"
                        :aria-label="link.label">
                        <span class="nav-text" @mouseenter="animateNavText" @mouseleave="resetNavText">{{ link.label
                            }}</span>
                    </a>
                </li>
            </ul>
            <button type="button" class="hamburger" aria-label="Menu" aria-haspopup="true" aria-controls="overlay_menu"
                @click="menu.toggle($event)">
                <i class="pi pi-bars" aria-hidden="true"></i>
            </button>
            <Menu id="overlay_menu" ref="menu" :model="links" popup />
        </nav>
    </header>
</template>
