// ui.js
/*
  UI.js manages all user interactions for the BloomCraft website.

  Overview:
  - Imports Three.js and scene control functions
  - Initializes UI elements and event handlers
  - Handles background color and image uploads
  - Manages flower selection and loading
  - Controls GIF export from the 3D scene
  - Creates ribbon customization controls
  - Creates scene animation and rotation controls
  - Sets up the info modal popup
*/

import * as THREE from 'https://cdn.jsdelivr.net/npm/three@latest/build/three.module.js';
import { addFlowerToScene, setAnimationsEnabled, setSceneRotation, setRotationAngle } from '../Scenes/bouquet_scene.js';
import { showFlowerEditor } from './flowerEditor.js';

// Global references to main 3D scene components
let scene = null;
let renderer = null;
let camera = null;
let ribbonRef = null;

// Stored setter functions for scene control
let setAnimationsEnabledFn;
let setSceneRotationFn;
let setRotationAngleFn;

/**
 * Initialize the UI with references and mode.
 * @param {THREE.Scene} passedScene - The Three.js scene.
 * @param {THREE.Renderer} passedRenderer - The renderer.
 * @param {THREE.Camera} passedCamera - The camera.
 * @param {Object} passedRibbon - Ribbon mesh reference.
 * @param {string} mode - Current mode ('animation' or 'bouquet').
 * @param {Object} controlFns - Control functions for animations and rotation.
 */
export function initUI(passedScene, passedRenderer, passedCamera, passedRibbon, mode, controlFns) {
  scene = passedScene;
  renderer = passedRenderer;
  camera = passedCamera;
  ribbonRef = passedRibbon;

  // Cache control setter functions
  setAnimationsEnabledFn = controlFns?.setAnimationsEnabled;
  setSceneRotationFn = controlFns?.setSceneRotation;
  setRotationAngleFn = controlFns?.setRotationAngle;

  setupBackgroundControls();
  setupFlowerButton();
  setupGifDownload();
  setupInfoModal();

  if (ribbonRef) setupRibbonControls();
  if (mode === 'bouquet') setupSceneControls(); // Only in bouquet mode
}

// 🎨 Setup background color picker and image uploader -----------------------------------------------------------------------------------------------
function setupBackgroundControls() {
  const bgColorInput = document.getElementById('bg-color');
  const bgUploadInput = document.getElementById('bg-upload');

  if (bgColorInput) {
    bgColorInput.addEventListener('input', (e) => {
      scene.background = new THREE.Color(e.target.value);
    });
  }

  if (bgUploadInput) {
    bgUploadInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = function (event) {
        const textureLoader = new THREE.TextureLoader();
        textureLoader.load(event.target.result, (texture) => {
          texture.mapping = THREE.EquirectangularReflectionMapping;
          texture.colorSpace = THREE.SRGBColorSpace;
          scene.background = texture;
        });
      };
      reader.readAsDataURL(file);
    });
  }
}

// 🌸 Setup flower selection button with dynamic flower loading -------------------------------------------------------------------------------------
function setupFlowerButton() {
  console.log('Setup flower button done');
  const flowerSelect = document.getElementById('flower-select');
  if (!flowerSelect) return;

  // Remove previous event listeners by cloning node
  const newSelect = flowerSelect.cloneNode(true);
  flowerSelect.parentNode.replaceChild(newSelect, flowerSelect);

  newSelect.addEventListener('change', async (e) => {
    const flowerType = e.target.value;
    console.log('🌼 Flower selected:', flowerType);

    if (!flowerType) return;

    try {
      const module = await import(`../Scenes/flowers/${flowerType}.js`);
      const flower = module[`create${capitalize(flowerType)}`]();
      addFlowerToScene(flower);
      showFlowerEditor(flower, scene, flowerType);
    } catch (err) {
      alert('Could not load that flower. Maybe it doesn’t exist yet?');
      console.error(err);
    }

    newSelect.value = "";
  });

  // Helper to capitalize the first letter of flower type string
  function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }
}

// 📷 Setup GIF download button and export logic ---------------------------------------------------------------------------------------------------
function setupGifDownload() {
  const downloadBtn = document.getElementById('download-gif');
  if (!downloadBtn) return;

  downloadBtn.addEventListener('click', async () => {
    downloadBtn.disabled = true;
    downloadBtn.textContent = '🎥 Generating...';

    try {
      const gif = new window.GIF({
        workers: 2,
        quality: 10,
        width: renderer.domElement.width,
        height: renderer.domElement.height,
        workerScript: 'libs/gif.worker.js'
      });

      const frameCount = 30;
      const delay = 100;
      let angle = 0;
      let currentFrame = 0;

      function captureFrame() {
        angle += (Math.PI * 2) / frameCount;
        camera.position.x = Math.sin(angle) * 12;
        camera.position.z = Math.cos(angle) * 12;
        camera.lookAt(0, 0, 0);

        renderer.render(scene, camera);
        gif.addFrame(renderer.domElement, { copy: true, delay });

        currentFrame++;
        if (currentFrame < frameCount) {
          setTimeout(captureFrame, delay);
        } else {
          gif.on('finished', function (blob) {
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'bloomcraft.gif';
            a.click();
            downloadBtn.disabled = false;
            downloadBtn.textContent = '🎥 Download GIF';
          });
          gif.render();
        }
      }

      captureFrame();
    } catch (err) {
      console.error('[GIF ERROR]', err);
      alert('GIF export failed. Please try again.');
      downloadBtn.disabled = false;
      downloadBtn.textContent = '🎥 Download GIF';
    }
  });
}

// 🎀 Setup ribbon customization controls (position, color, rotation, scale) ------------------------------------------------------------------------
function setupRibbonControls() {
  if (!ribbonRef) return;

  const panel = document.getElementById('left-panel');
  const downloadBtn = document.getElementById('download-gif');
  if (!panel || !downloadBtn) return;

  const old = document.getElementById('ribbon-controls');
  if (old) old.remove();

  const wrapper = document.createElement('div');
  wrapper.id = 'ribbon-controls';
  wrapper.classList.add('hidden');

  const header = document.createElement('h3');
  header.textContent = '🎀 Ribbon Settings';
  wrapper.appendChild(header);

  const content = document.createElement('div');
  content.className = 'control-content';

  // Toggle ribbon visibility
  const toggleLabel = document.createElement('label');
  toggleLabel.textContent = 'Show Ribbon';
  const toggleInput = document.createElement('input');
  toggleInput.type = 'checkbox';
  toggleInput.checked = true;
  toggleInput.addEventListener('input', () => {
    ribbonRef.visible = toggleInput.checked;
  });
  content.appendChild(toggleLabel);
  content.appendChild(toggleInput);

  // Ribbon color picker
  const colorLabel = document.createElement('label');
  colorLabel.textContent = 'Color';
  const colorInput = document.createElement('input');
  colorInput.type = 'color';
  colorInput.value = '#ff69b4';
  colorInput.addEventListener('input', () => {
    ribbonRef.traverse(obj => {
      if (obj.isMesh) obj.material.color.set(colorInput.value);
    });
  });
  content.appendChild(colorLabel);
  content.appendChild(colorInput);

  // Sliders for position, rotation, and scale
  const sliders = [
    { label: 'Position X', value: ribbonRef.position.x, min: -2, max: 2, onInput: val => ribbonRef.position.x = val },
    { label: 'Position Y', value: ribbonRef.position.y, min: -2, max: 2, onInput: val => ribbonRef.position.y = val },
    { label: 'Position Z', value: ribbonRef.position.z, min: -2, max: 2, onInput: val => ribbonRef.position.z = val },
    { label: 'Rotation Y', value: ribbonRef.rotation.y, min: -Math.PI, max: Math.PI, onInput: val => ribbonRef.rotation.y = val },
    { label: 'Scale', value: ribbonRef.scale.x, min: 0.1, max: 3, step: 0.1, onInput: val => ribbonRef.scale.set(val, val, val) },
  ];

  sliders.forEach(({ label, value, min, max, step = 0.01, onInput }) => {
    const l = document.createElement('label');
    l.textContent = label;
    const input = document.createElement('input');
    input.type = 'range';
    input.min = min;
    input.max = max;
    input.step = step;
    input.value = value;
    input.addEventListener('input', () => onInput(parseFloat(input.value)));
    content.appendChild(l);
    content.appendChild(input);
  });

  wrapper.appendChild(content);
  panel.insertBefore(wrapper, downloadBtn);

  // Toggle collapse on header click
  header.style.cursor = 'pointer';
  header.addEventListener('click', () => {
    content.classList.toggle('collapsed');
  });
}

// 🎬 Setup scene animation and rotation controls (only for bouquet mode) ---------------------------------------------------------------------------
function setupSceneControls() {
  const panel = document.getElementById('left-panel');
  const downloadBtn = document.getElementById('download-gif');
  if (!panel || !downloadBtn) return;

  const old = document.getElementById('scene-controls');
  if (old) old.remove();

  const wrapper = document.createElement('div');
  wrapper.id = 'scene-controls';
  wrapper.classList.add('hidden');

  const header = document.createElement('h3');
  header.textContent = '🎬 Scene Settings';
  wrapper.appendChild(header);

  const content = document.createElement('div');
  content.className = 'control-content';

  // Checkbox to enable/disable animations
  const animLabel = document.createElement('label');
  animLabel.textContent = 'Enable Animations';
  const animInput = document.createElement('input');
  animInput.type = 'checkbox';
  animInput.checked = false;
  animInput.addEventListener('input', () => {
    setAnimationsEnabledFn?.(animInput.checked);
  });
  content.appendChild(animLabel);
  content.appendChild(animInput);

  // Slider to control scene rotation angle
  const rotateLabel = document.createElement('label');
  rotateLabel.textContent = 'Scene Rotation';
  const rotateInput = document.createElement('input');
  rotateInput.type = 'range';
  rotateInput.min = 0;
  rotateInput.max = Math.PI * 2;
  rotateInput.step = 0.01;
  rotateInput.value = 0;
  rotateInput.addEventListener('input', () => {
    setSceneRotationFn?.(true);
    setRotationAngleFn?.(parseFloat(rotateInput.value));
  });
  content.appendChild(rotateLabel);
  content.appendChild(rotateInput);

  wrapper.appendChild(content);
  panel.insertBefore(wrapper, downloadBtn);

  // Toggle collapse on header click
  header.style.cursor = 'pointer';
  header.addEventListener('click', () => {
    content.classList.toggle('collapsed');
  });
}

// ℹ️ Setup info modal open/close behavior------------------------------------------------------------------------------------------------------------
function setupInfoModal() {
  const infoButton = document.getElementById('infoButton');
  const modal = document.getElementById('info-modal');
  const closeBtn = document.getElementById('close-modal');

  if (!infoButton || !modal || !closeBtn) return;

  // Open modal on button click
  infoButton.addEventListener('click', () => {
    modal.classList.remove('hidden');
  });

  // Close modal on close button click
  closeBtn.addEventListener('click', () => {
    modal.classList.add('hidden');
  });

  // Close modal when clicking outside modal content
  window.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.classList.add('hidden');
    }
  });
}