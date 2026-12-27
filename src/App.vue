<script setup>
import content from './content.json';
import About from './pages/About.vue';
import Experience from './pages/Experience.vue';
import Projects from './pages/Projects.vue';
import Splash from './pages/Splash.vue';
import Contact from './pages/Contact.vue';
import Navbar from './components/Navbar.vue';
import Paintbrush from './components/Paintbrush.vue';
import BrushWidget from './components/BrushWidget.vue';
</script>

<template>
    <Navbar />
    <main>
        <Splash v-scroll-fade />
        <About v-scroll-fade :about="content.about" />
        <Projects v-scroll-fade :projects="content.projects" />
        <Experience v-scroll-fade :experience="content.experience" />
    </main>
    <Contact v-scroll-fade :about="content.about" />
    <Paintbrush />
    <BrushWidget />
</template>
