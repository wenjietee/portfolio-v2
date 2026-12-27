import { reactive } from 'vue';

// Shared by the splash words, the floating widget and the canvas
const brush = reactive({
    on: false,
    mode: 'art', // 'art' draws ink, 'code' throws off symbols
    tried: { art: false, code: false }, // hides the drag hint once it has done its job
});

// The widget always picks up the brush pen
const toggle = () => {
    if (!brush.on) brush.mode = 'art';
    brush.on = !brush.on;
};

// Clicking the active mode again puts the brush down
const pick = (mode) => {
    brush.on = !(brush.on && brush.mode === mode);
    brush.mode = mode;
};

export const useBrush = () => ({ brush, toggle, pick });
