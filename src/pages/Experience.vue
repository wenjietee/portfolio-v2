<script setup>
import Accordion from 'primevue/accordion';
import AccordionPanel from 'primevue/accordionpanel';
import AccordionHeader from 'primevue/accordionheader';
import AccordionContent from 'primevue/accordioncontent';
import PillList from '../components/PillList.vue';
import { trimUrl } from '../utils/textUtils';

defineProps({
    experience: Array,
});
</script>

<template>
    <section id="experience" class="page-width">
        <h2 class="title" data-reveal>Journey</h2>
        <Accordion class="journey" :value="['0']" expandIcon="pi pi-chevron-down" collapseIcon="pi pi-chevron-up"
            multiple lazy data-reveal>
            <AccordionPanel v-for="(exp, index) in experience" :key="exp.company" :value="String(index)">
                <AccordionHeader>
                    <span class="journey-heading">
                        <span class="journey-role">{{ exp.name }}</span>
                        <span class="journey-company">{{ exp.company }}</span>
                        <span class="journey-period">{{ exp.period }}</span>
                    </span>
                </AccordionHeader>
                <AccordionContent>
                    <div class="journey-body">
                        <p>{{ exp.description }}</p>
                        <ul v-if="exp.achievements.length" class="journey-achievements">
                            <li v-for="achievement in exp.achievements" :key="achievement">{{ achievement }}</li>
                        </ul>
                        <p class="journey-links">
                            <a v-for="url in exp.urls" :key="url" :href="url" target="_blank" rel="noopener">{{
                                trimUrl(url) }} <i class="pi pi-external-link" aria-hidden="true"></i></a>
                        </p>
                        <PillList :labels="exp.tech" />
                    </div>
                </AccordionContent>
            </AccordionPanel>
        </Accordion>
    </section>
</template>
