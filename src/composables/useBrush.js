import { reactive } from 'vue';

export const BRUSH_COLORS = [
    { name: 'Coral', h: 0, s: 100, l: 71 },
    { name: 'Mint', h: 160, s: 42, l: 70 },
    { name: 'Yellow', h: 40, s: 100, l: 75 },
];

// Shared by the splash words, the floating widget and the canvas
const brush = reactive({
    on: false,
    mode: 'art', // 'art' paints, 'code' leaves a trail of symbols
    color: 0,
});

// The widget always picks up the paintbrush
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
