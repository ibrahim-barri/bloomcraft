// main.js
/*
  Handles the setup of the Three.js scene, camera, lighting, rendering loop,
  and integration with the UI for switching between animation and bouquet modes.
  Manages WebGL context events and controls animation playback based on tab visibility.
*/

import * as THREE from 'https://cdn.jsdelivr.net/npm/three@latest/build/three.module.js';
import { initScene as initAnimationScene } from './Scenes/animation_scene.js';
import { initScene as initBouquetScene } from './Scenes/bouquet_scene.js';
import { setAnimationsEnabled, setSceneRotation, setRotationAngle } from './Scenes/bouquet_scene.js'; // Only used when working with bouquet mode

import { initUI } from './UI/ui.js';

let currentAnimate = null; // Reference to the animation loop function
let scene = null;          // Current active Three.js scene
let currentMode = 'animation'; // Tracks whether in 'animation' or 'bouquet' mode
let isTabVisible = true;   // Tracks whether the browser tab is visible
let renderer = null;       // Three.js WebGLRenderer instance
let disposeCurrentScene = null; //For cleanup old scenes

// Listen to visibility change events to pause animation when tab is hidden
document.addEventListener('visibilitychange', () => {
  isTabVisible = !document.hidden;
});

// Main rendering and animation loop
function loop() {
  // Only run animation if tab is visible and an animate function exists
  if (isTabVisible && currentAnimate) currentAnimate();
  requestAnimationFrame(loop);
}

// Setup when DOM content is fully loaded
document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('three-canvas');
  renderer = new THREE.WebGLRenderer({ canvas });
  
  // Set renderer size to match canvas size (without changing CSS)
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);

  // Load the default scene ('animation' mode)
  loadScene('animation');

  // Start the render loop
  loop();
});

// Load a scene based on the selected mode
function loadScene(mode) {
  currentMode = mode;

  // Clear scene
  if (disposeCurrentScene) {
    disposeCurrentScene();  
    disposeCurrentScene = null;
  }

  // Clear flower UI controls when switching modes
  const flowerUI = document.getElementById('flower-controls');
  if (flowerUI) flowerUI.innerHTML = '';

  // Initialize the selected scene and get scene data back
  const loaded = mode === 'animation'
    ? initAnimationScene(renderer)
    : initBouquetScene(renderer);

  scene = loaded.scene;
  const { camera, animate, ribbon, dispose } = loaded;

  disposeCurrentScene = dispose || (() => {});

  if (!animate) {
    console.error('Animate function missing for scene:', mode);
  }

  // Initialize UI components with scene and renderer references,
  // passing in ribbon and bouquet-specific control functions if needed
  initUI(scene, renderer, camera, ribbon, mode, {
    setAnimationsEnabled,
    setSceneRotation,
    setRotationAngle
  });

  // Handle WebGL context lost event to prevent crashes
  renderer.domElement.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    console.warn('WebGL context lost');
    currentAnimate = null; // Stop animation loop
  });

  // Handle context restore by reloading the current scene
  renderer.domElement.addEventListener('webglcontextrestored', () => {
    console.log('WebGL context restored');
    loadScene(currentMode);
  });

  // Set the current animation function for the loop
  currentAnimate = animate;
}

// Event listeners for UI buttons to switch modes
document.getElementById('mode-animation').addEventListener('click', () => loadScene('animation'));
document.getElementById('mode-bouquet').addEventListener('click', () => loadScene('bouquet'));