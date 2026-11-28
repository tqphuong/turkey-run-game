// config.js — every constant the game is tuned by: sizes, speeds, distances and the autumn palette.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 596; // the y of the dirt the turkey runs on

export const ESCAPE_DISTANCE = 1200; // metres to freedom: reach it and the turkey escapes

export const TURKEY_X = 430; // the turkey's fixed screen x; the world scrolls past it
export const GRAVITY = 2500;
export const JUMP_VELOCITY = -1080;
export const RUN_SPEED_START = 355; // px per second at the first metre
export const RUN_SPEED_MAX = 640;

export const HEARTS = 3; // stumbles the turkey can take before the farmer grabs it

// The three stages of the escape, by distance in metres: farmyard, barnyard, then the kitchen.
export const STAGES = [
  { name: 'The Farmyard', from: 0, sky: ['#ffd98a', '#f7a54b'], far: '#d97b3f', near: '#a8542a', ground: '#8a5a2b', dirt: '#6f451e' },
  { name: 'The Barnyard', from: 400, sky: ['#ffc978', '#ef8f3c'], far: '#c96a33', near: '#93471f', ground: '#7c4c22', dirt: '#5f3a17' },
  { name: 'The Kitchen', from: 800, sky: ['#e8e3d8', '#cfc4ae'], far: '#9a8d76', near: '#6f6350', ground: '#7a6a52', dirt: '#5d5040' },
];

export const INK = '#33200d'; // the warm dark brown every outline is drawn in
