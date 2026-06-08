/**
 * Creates a 3D model of a hyacinth flower using Three.js.
 * 
 * The flower consists of:
 * - A stem divided into two parts with a joint (lower part is rotatable).
 * - A spherical joint acting as a pivot point.
 * - Spiral arranged flowerlets (each with 6 petals).
 * - Leaves attached near the bottom of the stem.
 * 
 * Returns a THREE.Group containing all parts of the flower, 
 * including references for petals and leaves for later manipulation.
 */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@latest/build/three.module.js';

export function createHyacinth() {
  const flower = new THREE.Group();

  // Add pivot group for rotation around center
  const pivot = new THREE.Group();
  flower.add(pivot);
  flower.pivot = pivot;

  // Materials for petals, stem, and leaves
  const petalMaterial = new THREE.MeshStandardMaterial({ color: 0x8844dd });
  const stemMaterial = new THREE.MeshStandardMaterial({ color: 0x339944 });
  const leafMaterial = new THREE.MeshStandardMaterial({ color: 0x339944 });

  // Array to store individual petals for later reference (e.g. color changes)
  const petals = [];

  // Creates a single flowerlet with 6 petals arranged evenly around the center
  function createSingleFlower() {
    const group = new THREE.Group();
    const petalGeo = new THREE.ConeGeometry(0.15, 0.2, 8, 1, true);

    for (let i = 0; i < 6; i++) {
      const petal = new THREE.Mesh(petalGeo, petalMaterial);

      // Position and rotation of each petal within the flowerlet
      petal.position.y = 0.2;
      petal.rotation.x = Math.PI;
      petal.rotation.z = (i / 6) * Math.PI * 2;

      // Pivot group to slightly rotate each petal for natural shape
      const pivot = new THREE.Group();
      pivot.rotation.x = 0.5;
      pivot.add(petal);
      group.add(pivot);

      petals.push(petal);  // Store petals for future access (e.g. color change)
    }

    group.scale.set(2, 2, 2);
    return group;
  }

  // Define stem parameters
  const stemHeight = 3.5;
  const halfStem = stemHeight / 2;

  // --- Lower, rotatable stem part with joint ---
  const stemJoint = new THREE.Group();
  stemJoint.position.y = halfStem;  // Position joint at middle of stem height
  pivot.add(stemJoint);
  flower.stemJoint = stemJoint;  // Reference for later manipulation

  // Bottom part of stem (rotates around the joint)
  const stemBottom = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, halfStem, 12),
    stemMaterial
  );
  stemBottom.position.y = -halfStem / 2;  // Position so bottom of stemBottom is at y=0
  stemJoint.add(stemBottom);

  // Spherical joint at the base of the lower stem part
  const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.05, 16, 16), // radius matches stem radius
    stemMaterial
  );
  sphere.position.y = 0;  // At y=0 (base of lower stem)
  stemJoint.add(sphere);

  // --- Upper, static stem part ---
  const stemTop = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, halfStem, 12),
    stemMaterial
  );
  // Position above the joint, aligned with stem bottom
  stemTop.position.y = halfStem + halfStem / 2;
  pivot.add(stemTop);

  // --- Spiral arrangement of flowerlets along upper half of the stem ---
  const flowerCount = 30;
  const topY = stemHeight - 0.3;
  const bottomY = stemHeight / 2 + 0.3;

  for (let i = 0; i < flowerCount; i++) {
    const flowerlet = createSingleFlower();

    // Calculate angle for spiral arrangement using golden angle approx. 137.5 degrees
    const angle = (i * 137.5 * Math.PI) / 180;
    const radius = 0.25;
    // Linearly interpolate height between topY and bottomY for each flowerlet
    const height = topY - ((topY - bottomY) * i) / flowerCount;

    flowerlet.position.set(
      Math.cos(angle) * radius,
      height,
      Math.sin(angle) * radius
    );
    flowerlet.lookAt(0, height, 0);  // Make flowerlets face outward radially

    pivot.add(flowerlet);
  }

  flower.petals = petals; // Store petals on flower group for access

  // --- Leaves at the lower stem attached as a separate group ---
  const leafGroup = new THREE.Group();

  // Geometry for leaves (cone-like cylinder with open side)
  const leafHeight = 1.6;
  const leafGeo = new THREE.CylinderGeometry(0.08, 0, leafHeight, 12, 1, true);

  // First leaf positioned slightly to the right and rotated for natural look
  const leaf1 = new THREE.Mesh(leafGeo, leafMaterial);
  leaf1.position.set(0.1, -0.95, 0);
  leaf1.rotation.x = 0;
  leaf1.rotation.z = Math.PI / 1.03;
  leafGroup.add(leaf1);

  // Second leaf positioned slightly to the left and rotated symmetrically
  const leaf2 = new THREE.Mesh(leafGeo, leafMaterial);
  leaf2.position.set(-0.1, -0.95, 0);
  leaf2.rotation.x = 0;
  leaf2.rotation.z = -Math.PI / 1.06;
  leafGroup.add(leaf2);

  // Add leaves group to the rotatable stem joint so they move with the lower stem
  stemJoint.add(leafGroup);
  flower.leafGroup = leafGroup;  // Reference for leaves for future use

  return flower;
}
