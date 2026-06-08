/**
 * This module defines and exports a function `createDaffodil()` that builds a realistic 3D daffodil model
 * using Three.js. The flower includes a detailed blossom with petals and a trumpet-shaped cup, a two-part stem, 
 * and two curved leaves. It is constructed with LatheGeometry and standard Three.js primitives.
 */

import * as THREE from 'https://cdn.jsdelivr.net/npm/three@latest/build/three.module.js';

export function createDaffodil() {
  const flower = new THREE.Group();

  // Pivot group allows easy rotation of the whole flower
  const pivot = new THREE.Group();
  flower.add(pivot);
  flower.pivot = pivot;

  // Materials for different parts of the flower
  const petalMaterial = new THREE.MeshStandardMaterial({ color: 0xffff55, side: THREE.DoubleSide }); // yellow
  const stemMaterial = new THREE.MeshStandardMaterial({ color: 0x339944 }); // green
  const leafMaterial = new THREE.MeshStandardMaterial({ color: 0x339944 }); // green
  const stigmaMaterial = new THREE.MeshStandardMaterial({ color: 0xffaa00 }); // orange

  const petals = [];

  /**
   * Builds the flower bloom (6 petals, trumpet cup, central stigma)
   */
  function createDaffodilFlower() {
    const group = new THREE.Group();

    // --- Petal shape using LatheGeometry (curved petal profile) ---
    const petalShape = [];
    const petalHeight = 1;
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      const x = 0.05 + 0.2 * Math.sin(t * Math.PI); // creates rounded outline
      const y = t * petalHeight;
      petalShape.push(new THREE.Vector2(x, y));
    }

    const petalGeo = new THREE.LatheGeometry(petalShape, 32);
    for (let i = 0; i < 6; i++) {
      const petal = new THREE.Mesh(petalGeo, petalMaterial);
      petal.scale.set(0.6, 0.6, 0.2);              // flatten along Z-axis
      petal.rotation.z = Math.PI;              // invert to curve upward
      petal.rotation.x = Math.PI / 1.8;
      petal.position.y = 0;

      // Position each petal around the center at equal angles
      const angle = (i / 6) * Math.PI * 2;
      const petalGroup = new THREE.Group();
      petalGroup.rotation.y = angle;
      petalGroup.add(petal);

      group.add(petalGroup);
      petals.push(petal);
    }

    // --- Trumpet-shaped cup using LatheGeometry ---
    const cupProfile = [];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      const r = 0.1 + 0.15 * Math.pow(t, 1.2); // narrow base, wide top
      cupProfile.push(new THREE.Vector2(r, t * 0.45));
    }

    const cupGeo = new THREE.LatheGeometry(cupProfile, 64);
    const cup = new THREE.Mesh(cupGeo, petalMaterial);
    cup.position.y = 0;
    cup.position.z = 0.01;
    group.add(cup);

    // --- Backside sphere at base of the cup (adds volume) ---
    const cupBack = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 16, 16),
      stigmaMaterial
    );
    cupBack.position.set(0, 0.01, 0.01);
    group.add(cupBack);

    // --- Central stigma (inner cylinder) ---
    const stigma = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.05, 0.25, 8),
      stigmaMaterial
    );
    stigma.position.y = 0.3;
    group.add(stigma);

    return group;
  }

  // Total flower stem height
  const stemHeight = 3.5;
  const halfStem = stemHeight / 2;

  // --- Lower stem with joint group ---
  const stemJoint = new THREE.Group();
  stemJoint.position.y = halfStem;
  pivot.add(stemJoint);
  flower.stemJoint = stemJoint;

  // Bottom cylinder part of stem
  const stemBottom = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, halfStem, 12),
    stemMaterial
  );
  stemBottom.position.y = -halfStem / 2;
  stemJoint.add(stemBottom);

  // Spherical joint at middle
  const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.05, 16, 16),
    stemMaterial
  );
  sphere.position.y = 0;
  stemJoint.add(sphere);

  // --- Upper stem ---
  const stemTop = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, halfStem, 12),
    stemMaterial
  );
  stemTop.position.y = halfStem + halfStem / 2;
  pivot.add(stemTop);

  // --- Add the flower head to the top of the stem ---
  const daffodilFlower = createDaffodilFlower();
  daffodilFlower.position.y = stemHeight;
  daffodilFlower.rotation.x = Math.PI / 2.5;

  // Add rear sphere to fill in behind flower
  const flowerBack = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 16, 16),
    petalMaterial
  );
  flowerBack.position.set(0, -0.08, 0);
  daffodilFlower.add(flowerBack);

  pivot.add(daffodilFlower);
  flower.petals = petals;

  // --- Add two long, narrow leaves at the bottom ---
  const leafGroup = new THREE.Group();
  const leafHeight = 4;

  // Leaf geometry: tapered cylinder (open-ended)
  const leafGeo = new THREE.CylinderGeometry(0.08, 0, leafHeight, 12, 1, true);

  const leaf1 = new THREE.Mesh(leafGeo, leafMaterial);
  leaf1.position.set(0.1, -0.3, 0);
  leaf1.rotation.z = Math.PI / 1.03;
  leafGroup.add(leaf1);

  const leaf2 = new THREE.Mesh(leafGeo, leafMaterial);
  leaf2.position.set(-0.1, -0.3, 0);
  leaf2.rotation.z = -Math.PI / 1.01;
  leafGroup.add(leaf2);

  stemJoint.add(leafGroup);
  flower.leafGroup = leafGroup;

  return flower;
}