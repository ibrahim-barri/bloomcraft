import * as THREE from 'https://cdn.jsdelivr.net/npm/three@latest/build/three.module.js';

/**
 * createRose()
 * 
 * This module creates a stylized 3D rose model using Three.js.
 * The rose includes:
 * - A spiraling set of realistic rose petals, closing toward the center
 * - A two-part green stem with a spherical joint in the middle
 * - A curved rose leaf made with LatheGeometry
 * 
 * The rose is built as a group object and can be easily rotated or animated using the exposed `pivot` group.
 */

export function createRose() {
  const flower = new THREE.Group();
  const pivot = new THREE.Group();
  flower.add(pivot);
  flower.pivot = pivot; // Exposed for external control (e.g. animation)

  // --- Materials ---
  const petalMaterial = new THREE.MeshStandardMaterial({ color: 0xcc2255, side: THREE.DoubleSide }); // Deep red rose petals
  const stemMaterial = new THREE.MeshStandardMaterial({ color: 0x339944 }); // Green stem
  const leafMaterial = new THREE.MeshStandardMaterial({ color: 0x339944 }); // Green leaves

  const petals = []; // Store all petal meshes for animation or reference

  /**
   * Creates the rose bloom with outer spiral petals and tightly wrapped inner petals
   */
  function createRoseHead() {
    const group = new THREE.Group();

    // --- Define petal shape profile ---
    const petalShape = [];
    const petalHeight = 1;
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      const x = 0.12 + 0.18 * Math.sin(t * Math.PI); // Rounded curve
      const y = t * petalHeight;
      petalShape.push(new THREE.Vector2(x, y));
    }

    const petalGeo = new THREE.LatheGeometry(petalShape, 60); // Lathed 3D petal geometry

    // --- Add base sphere in the flower center ---
    const roseBase = new THREE.Mesh(
      new THREE.SphereGeometry(0.15, 16, 16),
      petalMaterial
    );
    roseBase.position.y = -0.12;
    group.add(roseBase);

    // --- Outer spiral petals ---
    const petalCount = 20;
    for (let i = 0; i < petalCount; i++) {
      const petal = new THREE.Mesh(petalGeo, petalMaterial);
      petal.scale.set(1.4, 0.9, 0.18);
      petal.rotation.z = Math.PI;
      petal.rotation.x = Math.PI / 1.2;

      const angle = (i * 137.5 * Math.PI) / 180; // Golden angle (Fibonacci spiral)
      const radius = 0.05 + i * 0.01;
      const height = -0.2 + i * 0.001;

      petal.position.set(Math.cos(angle) * radius, height, Math.sin(angle) * radius);
      petal.lookAt(0, height + 0.2, 0); // Slight upward orientation

      group.add(petal);
      petals.push(petal);
    }

    // --- Inner rose spiral (tight, closing petals) ---
    const roseHeadGroup = new THREE.Group();
    group.add(roseHeadGroup);

    const innerPetalCount = 24;
    const spiralTurns = 2.8;
    const centerY = 0.2;

    for (let i = 0; i < innerPetalCount; i++) {
      const petal = new THREE.Mesh(petalGeo, petalMaterial);

      const openness = i / innerPetalCount;
      const radius = 0.005 + openness * 0.12;
      const angle = openness * spiralTurns * Math.PI * 2;

      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      petal.position.set(x, centerY, z);

      petal.lookAt(0, centerY + 0.05, 0);
      petal.rotation.x += 0.5 + openness * 1.0;

      const scale = 1 - openness * 0.2;
      petal.scale.set(scale * 1, scale * 0.65, scale * 0.18);

      roseHeadGroup.add(petal);
      petals.push(petal);
    }

    // Rotate full rose head for natural side view
    roseHeadGroup.rotation.x = Math.PI / 0.58;

    return group;
  }

  // --- Stem construction ---
  const stemHeight = 3.5;
  const halfStem = stemHeight / 2;

  const stemJoint = new THREE.Group();
  stemJoint.position.y = halfStem;
  pivot.add(stemJoint);
  flower.stemJoint = stemJoint;

  const stemBottom = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, halfStem, 12),
    stemMaterial
  );
  stemBottom.position.y = -halfStem / 2;
  stemJoint.add(stemBottom);

  const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.05, 16, 16),
    stemMaterial
  );
  sphere.position.y = 0;
  stemJoint.add(sphere);

  const stemTop = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, halfStem, 12),
    stemMaterial
  );
  stemTop.position.y = halfStem + halfStem / 2;
  pivot.add(stemTop);

  // --- Attach rose head to top of stem ---
  const roseHead = createRoseHead();
  roseHead.position.y = stemHeight;
  pivot.add(roseHead);

  flower.petals = petals;

  // --- Leaves ---
  const leafGroup = new THREE.Group();

  // Define rose leaf shape using Lathe profile
  const leafShape = [];
  const leafLength = 1.2;
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    const x = Math.sin(t * Math.PI) * 0.3; // Widest in the middle
    const y = t * leafLength;
    leafShape.push(new THREE.Vector2(x, y));
  }

  const leafGeo = new THREE.LatheGeometry(leafShape, 32);

  // Create a single curved rose leaf
  function createRoseLeaf(rotationZ, offsetX, offsetY) {
    const leaf = new THREE.Mesh(leafGeo, leafMaterial);
    leaf.scale.set(1, 1, 0.2);         // Flatten along Z
    leaf.rotation.z = rotationZ;
    leaf.rotation.x = Math.PI / 2.2;   // Tilt outward
    leaf.rotation.y = Math.PI / 0.57;  // Add subtle twist
    leaf.position.set(offsetX, offsetY, 0);
    return leaf;
  }

  const leaf1 = createRoseLeaf(Math.PI / 3, 0, -0.8);
  leafGroup.add(leaf1);

  stemJoint.add(leafGroup);
  flower.leafGroup = leafGroup;

  return flower;
}