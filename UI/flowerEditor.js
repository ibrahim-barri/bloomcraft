/*
This module provides a dynamic UI panel for editing individual 3D flowers in a Three.js scene. It allows:
- Positioning of the flower (X, Y, Z)
- Rotation (around X, Y, Z)
- Bending of the stem
- Color selection for petals, stem, and leaves
- Deletion of the flower from the scene
Each flower is wrapped in transformation groups for independent rotation and movement, and gets its own collapsible UI control.
 */

import * as THREE from 'https://cdn.jsdelivr.net/npm/three@latest/build/three.module.js';

// Keeps count of flowers per type to name them uniquely (e.g., "rose 1", "lily 2", ...)
let flowerCounters = {};

/**
 * Displays a flower editor UI and adds transformation controls to a flower in the scene.
 *
 * @param {THREE.Object3D} flower - The 3D flower object
 * @param {THREE.Scene} scene - The Three.js scene to which the flower belongs
 * @param {string} flowerType - Optional type string (used for naming and tracking)
 */
export function showFlowerEditor(flower, scene, flowerType = 'flower') {
  const container = document.getElementById('flower-controls');

  // Increment and assign a unique name to this flower
  if (!flowerCounters[flowerType]) flowerCounters[flowerType] = 1;
  else flowerCounters[flowerType] += 1;

  const flowerName = `${flowerType} ${flowerCounters[flowerType]}`;
  flower.name = flowerName;
  flower.userData.type = flowerType;

  // --- UI structure ---
  const wrapper = document.createElement('div');
  wrapper.className = 'flower-editor';

  const toggle = document.createElement('button');
  toggle.textContent = `${flowerName}`;
  toggle.className = 'flower-toggle';

  const settings = document.createElement('div');
  settings.className = 'flower-settings';
  settings.style.display = 'none';

  toggle.addEventListener('click', () => {
    settings.style.display = settings.style.display === 'none' ? 'block' : 'none';
  });

  // --- Transformation groups for rotation ---
  const tiltX = new THREE.Group();
  const tiltZ = new THREE.Group();
  const spinY = new THREE.Group();

  tiltX.add(tiltZ);
  tiltZ.add(spinY);
  spinY.add(flower);

  const flowerController = new THREE.Group();
  flowerController.add(tiltX);
  scene.add(flowerController);

  // --- Position sliders (X, Y, Z) ---
  ['x', 'y', 'z'].forEach(axis => {
    const label = document.createElement('label');
    label.textContent = `Position ${axis.toUpperCase()}`;

    const slider = document.createElement('input');
    slider.type = 'range';
    slider.min = -5;
    slider.max = 5;
    slider.step = 0.1;
    slider.value = 0;

    slider.addEventListener('input', () => {
      flowerController.position[axis] = parseFloat(slider.value);
    });

    settings.appendChild(label);
    settings.appendChild(slider);
  });

  // --- Rotation sliders (X: Tilt front/back, Z: Tilt side, Y: Spin) ---
  const axisMap = {
    x: tiltX,
    y: spinY,
    z: tiltZ
  };

  const rotationAxes = [
    { axis: 'x', label: 'Tilt back/forth (°)' },
    { axis: 'z', label: 'Tilt left/right (°)' },
    { axis: 'y', label: 'Rotate (°)' },
  ];

  rotationAxes.forEach(({ axis, label }) => {
    const rotLabel = document.createElement('label');
    rotLabel.textContent = label;

    const rotSlider = document.createElement('input');
    rotSlider.type = 'range';
    rotSlider.min = -180;
    rotSlider.max = 180;
    rotSlider.step = 1;
    rotSlider.value = 0;

    rotSlider.addEventListener('input', () => {
      const group = axisMap[axis];
      group.rotation[axis] = parseFloat(rotSlider.value) * (Math.PI / 180);
    });

    settings.appendChild(rotLabel);
    settings.appendChild(rotSlider);
  });

  // --- Stem bending control ---
  const stemBendLabel = document.createElement('label');
  stemBendLabel.textContent = "Stem Bend (°)";

  const stemBendSlider = document.createElement('input');
  stemBendSlider.type = 'range';
  stemBendSlider.min = -30;
  stemBendSlider.max = 30;
  stemBendSlider.step = 1;
  stemBendSlider.value = 0;

  stemBendSlider.addEventListener('input', () => {
    if (flower.stemJoint) {
      flower.stemJoint.rotation.x = parseFloat(stemBendSlider.value) * (Math.PI / 180);
    }
  });

  settings.appendChild(stemBendLabel);
  settings.appendChild(stemBendSlider);

  // --- Color pickers for petals, stem, and leaf ---
  const materials = [
    { label: "Petal", key: "petals" },
    { label: "Stem", key: "stemJoint", prop: "children[0].material" },
    { label: "Leaf", key: "leafGroup" }
  ];

  materials.forEach(({ label, key, prop }) => {
    const colorLabel = document.createElement('label');
    colorLabel.textContent = `${label} Color`;

    const colorInput = document.createElement('input');
    colorInput.type = 'color';

    let mat;
    try {
      if (key === 'petals') {
        mat = flower.petals[0].material;
      } else if (key === 'leafGroup') {
        mat = flower.leafGroup.children[0].material;
      } else {
        mat = eval(`flower.${key}.${prop}`);
      }
      colorInput.value = `#${mat.color.getHexString()}`;
    } catch {
      console.warn(`Could not access material for ${label}`);
    }

    colorInput.addEventListener('input', () => {
      const hex = new THREE.Color(colorInput.value);
      if (key === 'petals') {
        flower.petals.forEach(p => p.material.color.set(hex));
      } else if (key === 'leafGroup') {
        flower.leafGroup.children.forEach(leaf => leaf.material.color.set(hex));
      } else {
        eval(`flower.${key}.${prop}`).color.set(hex);
      }
    });

    settings.appendChild(colorLabel);
    settings.appendChild(colorInput);
  });

  // --- Delete button ---
  const deleteWrapper = document.createElement('div');
  deleteWrapper.style.textAlign = 'center';
  deleteWrapper.style.marginTop = '1em';

  const deleteBtn = document.createElement('button');
  deleteBtn.textContent = '🗑️ Delete Flower';
  deleteBtn.className = 'delete-flower-btn';

  deleteBtn.addEventListener('click', () => {
    scene.remove(flower);
    scene.remove(flowerController);
    container.removeChild(wrapper);
  });

  deleteWrapper.appendChild(deleteBtn);
  settings.appendChild(deleteWrapper);

  // --- Final assembly ---
  wrapper.appendChild(toggle);
  wrapper.appendChild(settings);
  container.appendChild(wrapper);
}