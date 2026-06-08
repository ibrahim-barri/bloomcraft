import * as THREE from 'https://cdn.jsdelivr.net/npm/three@latest/build/three.module.js';
import { createBloomingFlower } from './animated_Flowers/blooming_flower.js';
import { createAnimatedRose } from './animated_Flowers/animated_rose.js';
import { createLayeredSunburstFlower } from './animated_Flowers/layered_sunburst_animated.js';
import { createAnimatedRoseRealistic } from './animated_Flowers/createAnimatedRoseRealistic.js';
import { createAnimatedTulip } from './animated_Flowers/animated_tulip.js';
import { createAnimatedLily } from './animated_Flowers/animated_lily_flower.js';
import { createAnimatedDaisy } from './animated_Flowers/animated_daisy.js';

let scene, camera, renderer;
let cloudMeshes = [], butterflySprites = [], beeSprites = [];
let currentFlowerGroup = null, previousFlowerGroup = null;
let angle = 0;
let sunLight, groundMat;
const seasonTextures = {
  spring: './textures/spring_grass_texture.png',
  summer: './textures/summer_grass_texture.png',
  fall: './textures/fall_grass_texture.png'
};
let currentSeasonIndex = 0;
const seasons = ['spring', 'summer', 'fall', 'winter'];
let rainGroup;

export function initScene(passedRenderer, background_color = '#cceeff') {
  renderer = passedRenderer;
  const canvas = renderer.domElement;
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(45, canvas.clientWidth / canvas.clientHeight, 0.1, 100);
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  scene.background = new THREE.Color(background_color);

  camera.position.set(0, 3, 10);
  camera.lookAt(0, 1.5, 0);

  scene.add(new THREE.AmbientLight(0xffffff, 0.6));
  sunLight = new THREE.DirectionalLight(0xffffff, 1);
  sunLight.position.set(5, 10, 7.5);
  scene.add(sunLight);

  const groundGeo = new THREE.PlaneGeometry(50, 50);
  groundMat = new THREE.MeshStandardMaterial();
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = 0;
  scene.add(ground);

  const grassBlades = new THREE.Group();
  for (let i = 0; i < 500; i++) {
    const blade = new THREE.Mesh(
      new THREE.PlaneGeometry(0.05, 0.1),
      new THREE.MeshStandardMaterial({ color: 0x55aa33, side: THREE.DoubleSide })
    );
    blade.position.set((Math.random() - 0.5) * 50, 0.2, (Math.random() - 0.5) * 50);
    blade.rotation.y = Math.random() * Math.PI;
    blade.geometry.translate(0, 0.2, 0);
    grassBlades.add(blade);
  }
  scene.add(grassBlades);

  const cloudTexture = new THREE.TextureLoader().load('./textures/cloud.png');
  for (let i = 0; i < 10; i++) {
    const cloud = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTexture, transparent: true, opacity: 0.7 }));
    cloud.scale.set(6 + Math.random() * 4, 3 + Math.random() * 2, 1);
    cloud.position.set(-10 + i * 4, 5 + Math.random(), -5 + Math.random() * 5);
    cloudMeshes.push(cloud);
    scene.add(cloud);
  }

  const sun = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 32), new THREE.MeshBasicMaterial({ color: 0xffff66 }));
  sun.position.set(-10, 10, -10);
  scene.add(sun);

  function generateFlowerBatch() {
    const group = new THREE.Group();
    const positions = [], minDistance = 2;
    function getSafePosition() {
      let x, z, valid = false, tries = 0;
      while (!valid && tries < 100) {
        x = (Math.random() - 0.5) * 60;
        z = (Math.random() - 0.5) * 60;
        valid = positions.every(pos => Math.hypot(pos.x - x, pos.z - z) >= minDistance);
        if (valid) positions.push({ x, z });
        tries++;
      }
      return { x, z };
    }
    [createBloomingFlower, createAnimatedRose, createLayeredSunburstFlower, createAnimatedRoseRealistic, createAnimatedTulip, createAnimatedLily, createAnimatedDaisy].forEach(fn => {
      for (let i = 0; i < 25; i++) {
        const { x, z } = getSafePosition();
        const flower = fn();
        flower.position.set(x, 0, z);
        group.add(flower);
      }
    });
    scene.add(group);
    return group;
  }

  currentFlowerGroup = generateFlowerBatch();
  setInterval(() => {
    const newGroup = generateFlowerBatch();
    setTimeout(() => {
      if (previousFlowerGroup) {
        scene.remove(previousFlowerGroup);
        previousFlowerGroup.traverse(obj => {
          if (obj.geometry) obj.geometry.dispose();
          if (obj.material) obj.material.dispose();
        });
      }
      previousFlowerGroup = currentFlowerGroup;
      currentFlowerGroup = newGroup;
    }, 5000);
  }, 10000);

  rainGroup = new THREE.Group();
  const rainCount = 500;
  for (let i = 0; i < rainCount; i++) {
    const drop = new THREE.Mesh(
      new THREE.CylinderGeometry(0.01, 0.01, 0.2),
      new THREE.MeshBasicMaterial({ color: 0x66aaff })
    );
    drop.position.set((Math.random() - 0.5) * 60, Math.random() * 10 + 5, (Math.random() - 0.5) * 60);
    rainGroup.add(drop);
  }
  scene.add(rainGroup);
  rainGroup.visible = false;

  const butterflyTexture = new THREE.TextureLoader().load('./textures/butterfly.png');
  const beeTexture = new THREE.TextureLoader().load('./textures/bee.png');

  for (let i = 0; i < 7; i++) {
    const butterfly = new THREE.Sprite(new THREE.SpriteMaterial({ map: butterflyTexture, transparent: true }));
    butterfly.scale.set(0.6, 0.6, 1);
    butterfly.position.set(-2 + i * 2, 2 + Math.random(), -1);
    butterfly.visible = false;
    butterflySprites.push(butterfly);
    scene.add(butterfly);

    const bee = new THREE.Sprite(new THREE.SpriteMaterial({ map: beeTexture, transparent: true }));
    bee.scale.set(0.6, 0.6, 1);
    bee.position.set(-3 + i * 2, 2 + Math.random(), -1);
    bee.visible = false;
    beeSprites.push(bee);
    scene.add(bee);
  }

  function switchSeason() {
    const season = seasons[currentSeasonIndex % seasons.length];
    const texture = new THREE.TextureLoader().load(seasonTextures[season] || seasonTextures.summer);
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(10, 10);
    groundMat.map = texture;
    groundMat.needsUpdate = true;
    sunLight.intensity = season === 'winter' ? 0.4 : 1;
    rainGroup.visible = season === 'winter';

    butterflySprites.forEach(sprite => sprite.visible = season === 'spring');
    beeSprites.forEach(sprite => sprite.visible = season === 'summer');

    currentSeasonIndex++;
  }

  switchSeason();
  setInterval(switchSeason, 10000);

  function animate() {
    //requestAnimationFrame(animate); This line caused the error - you can not recall the animation function!
    cloudMeshes.forEach(cloud => {
      cloud.position.x += 0.005;
      if (cloud.position.x > 20) cloud.position.x = -20;
    });
    butterflySprites.forEach((sprite, i) => {
      if (sprite.visible) sprite.position.y += Math.sin(Date.now() * 0.001 + i) * 0.005;
    });
    beeSprites.forEach((sprite, i) => {
      if (sprite.visible) sprite.position.y += Math.cos(Date.now() * 0.001 + i) * 0.005;
    });
    rainGroup.children.forEach(drop => {
      drop.position.y -= 0.2;
      if (drop.position.y < 0) drop.position.y = Math.random() * 10 + 5;
    });
    angle += 0.001;
    camera.position.x = Math.sin(angle) * 10;
    camera.position.z = Math.cos(angle) * 10;
    camera.lookAt(0, 1.5, 0);
    renderer.render(scene, camera);
  }

  animate();
  return { scene, camera, renderer,animate, disposeScene };
}

function onWindowResize() {
  const canvas = renderer.domElement;
  camera.aspect = canvas.clientWidth / canvas.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
}

export function disposeScene() {
  if (!scene) return;

  scene.traverse(obj => {
    if (obj.geometry) obj.geometry.dispose();
    if (obj.material) {
      if (Array.isArray(obj.material)) {
        obj.material.forEach(m => m.dispose());
      } else {
        obj.material.dispose();
      }
    }
    if (obj.texture) obj.texture.dispose();
  });

  while (scene.children.length > 0) {
    const obj = scene.children[0];
    scene.remove(obj);
  }

  renderer.renderLists.dispose();
  scene = null;
}
