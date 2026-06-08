// bouquet_scene.js
//
// Description:
// This module sets up and manages a 3D bouquet scene using Three.js.
// It supports animations like ribbon tail swaying, flower swaying, and pollen particle emission.
//
// Exports:
// - initScene(renderer, backgroundColor): Initializes the bouquet scene with lights and a ribbon.
// - animate(): Continuously updates animations and renders the scene.
// - addFlowerToScene(flowerMesh): Adds a flower mesh to the scene with animation behavior.
// - setAnimationsEnabled(boolean): Enables or disables flower and ribbon animations.
// - setSceneRotation(boolean): Enables or disables continuous camera rotation.
// - setRotationAngle(angle): Sets the rotation angle for the rotating camera view.
// - scene: Current THREE.Scene object.
// - ribbon: The decorative ribbon mesh used in the bouquet.
//
// Dependencies:
// - THREE.js (via module import)
// - createRibbon from Ribbon.js (for creating a ribbon mesh)

import * as THREE from 'https://cdn.jsdelivr.net/npm/three@latest/build/three.module.js';
import { createRibbon } from './Ribbon.js';

// Core Three.js objects
let scene, camera, renderer;
let flowers = [];
let ribbon = null;
let tails = null;
let pollenParticles = [];
const clock = new THREE.Clock();

// Particle texture
const pollenTexture = createCircleTexture('#ffcc33');

// Animation flags
let animationsEnabled = false;
let rotateScene = false;
let rotationAngle = 0;

// Control functions
function setAnimationsEnabled(val) {
  animationsEnabled = val;
}
function setSceneRotation(val) {
  rotateScene = val;
}
function setRotationAngle(angle) {
  rotationAngle = angle;
}

// Initializes the scene, camera, lights, and ribbon
function initScene(passedRenderer, background_color = '#ffffff') {
  renderer = passedRenderer;
  const canvas = renderer.domElement;
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(45, canvas.clientWidth / canvas.clientHeight, 0.1, 100);
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  scene.background = new THREE.Color(background_color);

  camera.position.set(0, 4, 12);
  camera.lookAt(0, 0, 0);

  // Lighting setup
  scene.add(new THREE.AmbientLight(0xffffff, 0.6));
  const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
  directionalLight.position.set(5, 10, 7.5);
  scene.add(directionalLight);
  const rimLight = new THREE.PointLight(0xffffff, 0.5);
  rimLight.position.set(-5, 5, -5);
  scene.add(rimLight);

  window.addEventListener('resize', onWindowResize);

  // Add ribbon object
  const ribbonData = createRibbon();
  ribbon = ribbonData.object;
  tails = ribbonData.tails;
  ribbon.visible = true;
  scene.add(ribbon);

  return {
    scene,
    camera,
    renderer,
    animate,
    disposeScene,
    ribbon,
  };
}

// Handles window resizing
function onWindowResize() {
  const canvas = renderer.domElement;
  camera.aspect = canvas.clientWidth / canvas.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
}

// Creates a circular canvas-based texture
function createCircleTexture(color = '#ffffff') {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, 'transparent');
  ctx.fillStyle = gradient;
  ctx.fill();

  return new THREE.CanvasTexture(canvas);
}

// Emits pollen particles from a flower
function emitPollen(origin, count = 10) {
  const geometry = new THREE.BufferGeometry();
  const positions = [];
  const velocities = [];

  for (let i = 0; i < count; i++) {
    const x = origin.x + (Math.random() - 0.5) * 0.6;
    const y = origin.y + (Math.random() - 0.5) * 0.02;
    const z = origin.z + (Math.random() - 0.5) * 0.6;
    positions.push(x, y, z);

    velocities.push(
      (Math.random() - 0.5) * 0.005,
      Math.random() * 0.01 + 0.001,
      (Math.random() - 0.5) * 0.005
    );
  }

  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));

  const material = new THREE.PointsMaterial({
    map: pollenTexture,
    color: 0xffcc33,
    size: 0.4,
    sizeAttenuation: true,
    transparent: true,
    opacity: 1,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  const points = new THREE.Points(geometry, material);
  scene.add(points);
  pollenParticles.push({ points, velocities });
}

// Main animation loop
function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();

  if (animationsEnabled && tails) {
    const sway = Math.sin(t * 0.9) * 0.1;
    tails.left.rotation.z = THREE.MathUtils.degToRad(-5) + sway;
    tails.right.rotation.z = THREE.MathUtils.degToRad(5) - sway;
  }

  if (animationsEnabled) {
    for (const flower of flowers) {
      const { mesh, swaySpeed, swayAmount, swayOffset, lastPollenTime } = flower;
      if (mesh.stemJoint) {
        mesh.rotation.z = Math.sin(t * swaySpeed + swayOffset) * swayAmount;
        mesh.rotation.x = Math.sin(t * swaySpeed + swayOffset) * swayAmount;
      }

      // Emit pollen every 3 seconds
      if (t - lastPollenTime > 3) {
        const petals = flower.mesh.petals;
        if (petals?.length > 0) {
          const pollenPos = getPetalCenterPosition(petals);
          pollenPos.z -= 0.01;
          emitPollen(pollenPos, 7);
          flower.lastPollenTime = t;
        }
      }
    }

    // Update pollen particles
    for (let i = pollenParticles.length - 1; i >= 0; i--) {
      const { points, velocities } = pollenParticles[i];
      const positions = points.geometry.attributes.position.array;
      for (let j = 0; j < velocities.length; j++) {
        positions[j * 3]     += velocities[j * 3];
        positions[j * 3 + 1] += velocities[j * 3 + 1];
        positions[j * 3 + 2] += velocities[j * 3 + 2];
      }
      points.geometry.attributes.position.needsUpdate = true;
      points.material.opacity -= 0.0000001;
      points.material.opacity = Math.max(0, points.material.opacity);
      if (points.material.opacity <= 0) {
        scene.remove(points);
        pollenParticles.splice(i, 1);
      }
    }
  }

  // Optional scene rotation
  if (rotateScene) {
    camera.position.x = Math.sin(rotationAngle) * 12;
    camera.position.z = Math.cos(rotationAngle) * 12;
    camera.lookAt(0, 0, 0);
  }

  renderer.render(scene, camera);
}

// Calculates the average world position of all flower petals
function getPetalCenterPosition(petals) {
  const center = new THREE.Vector3();
  petals.forEach(p => {
    const worldPos = new THREE.Vector3();
    p.getWorldPosition(worldPos);
    center.add(worldPos);
  });
  return center.divideScalar(petals.length);
}

// Adds a flower mesh to the scene and initializes its animation state
function addFlowerToScene(flowerMesh) {
  flowerMesh.position.set(0, 0, 0);
  scene.add(flowerMesh);

  const swaySpeed = 0.5 + Math.random() * 0.5;
  const swayAmount = 0.02 + Math.random() * 0.04;
  const swayOffset = Math.random() * Math.PI * 2;

  flowers.push({
    mesh: flowerMesh,
    swaySpeed,
    swayAmount,
    swayOffset,
    lastPollenTime: 0,
  });
}

// Clean up and dispose the entire scene
function disposeScene() {
  window.removeEventListener('resize', onWindowResize);

  // Remove flowers
  flowers.forEach(flower => {
    scene.remove(flower.mesh);
    flower.mesh.traverse(obj => {
      obj.geometry?.dispose?.();
      if (obj.material) {
        Array.isArray(obj.material)
          ? obj.material.forEach(m => m.dispose?.())
          : obj.material.dispose?.();
      }
    });
  });
  flowers.length = 0;

  // Remove pollen
  pollenParticles.forEach(({ points }) => {
    scene.remove(points);
    points.geometry?.dispose?.();
    points.material?.dispose?.();
  });
  pollenParticles.length = 0;

  // Remove ribbon
  if (ribbon) {
    scene.remove(ribbon);
    ribbon.traverse(obj => {
      obj.geometry?.dispose?.();
      if (obj.material) {
        Array.isArray(obj.material)
          ? obj.material.forEach(m => m.dispose?.())
          : obj.material.dispose?.();
      }
    });
    ribbon = null;
    tails = null;
  }

  // Remove lights
  scene.traverse(obj => {
    if (obj.isLight) scene.remove(obj);
  });

  // Dispose objects
  scene.traverse(obj => {
    obj.geometry?.dispose?.();
    if (obj.material) {
      Array.isArray(obj.material)
        ? obj.material.forEach(m => m.dispose?.())
        : obj.material.dispose?.();
    }
  });

  // Dispose renderer
  renderer?.dispose?.();
  renderer?.domElement?.parentNode?.removeChild(renderer.domElement);
  renderer = null;

  // Dispose canvas texture
  pollenTexture?.dispose?.();

  scene = null;
  camera = null;

  console.log('Bouquet scene cleaned up');
}

export {
  initScene,
  animate,
  scene,
  addFlowerToScene,
  flowers,
  ribbon,
  setAnimationsEnabled,
  setSceneRotation,
  setRotationAngle
};