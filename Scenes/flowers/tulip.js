import * as THREE from 'https://cdn.jsdelivr.net/npm/three@latest/build/three.module.js';

/**
 * This module defines and exports a function `createTulip()` that constructs
 * a detailed 3D model of a tulip using Three.js. The model includes:
 * 
 * - Rounded tulip petals created with LatheGeometry
 * - Multiple upright stigmas (flower center parts)
 * - A two-part stem connected by a joint sphere
 * - Two long curved leaves at the base
 * - Group-based structure for easy rotation and animation
 */

export function createTulip() {
  const flower = new THREE.Group(); // Main flower group

  // Pivot group to allow the whole flower to rotate
  const pivot = new THREE.Group();
  flower.add(pivot);
  flower.pivot = pivot; // Expose for external control

  // Define basic materials for parts
  const petalMaterial = new THREE.MeshStandardMaterial({ color: 0xff3366, side: THREE.DoubleSide }); // pink petals
  const stemMaterial = new THREE.MeshStandardMaterial({ color: 0x339944 }); // green stem
  const leafMaterial = new THREE.MeshStandardMaterial({ color: 0x339944 }); // green leaves
  const stigmaMaterial = new THREE.MeshStandardMaterial({ color: 0xffcc33 }); // yellow stigmas

  const petals = []; // Store petals for later animation or access

  /**
   * Constructs the tulip flower head with rounded petals and stigmas
   */
  function createTulipFlower() {
    const group = new THREE.Group(); // Group for the flower head

    // --- Rounded tulip petals using LatheGeometry ---
    const petalShape = [];
    const petalHeight = 1;
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      const x = 0.1 + 0.15 * Math.sin(t * Math.PI); // Create round side profile
      const y = t * petalHeight;
      petalShape.push(new THREE.Vector2(x, y));
    }

    const petalGeo = new THREE.LatheGeometry(petalShape, 32); // Revolve shape into petal geometry

    // Create and position 6 petals around the center
    for (let i = 0; i < 6; i++) {
      const petal = new THREE.Mesh(petalGeo, petalMaterial);
      petal.scale.set(1.6, 1, 0.2); // Scale to make petals wider and taller
      petal.rotation.z = Math.PI; // Flip vertically
      petal.rotation.x = Math.PI / 1.125; // Tilt slightly backward
      petal.position.y = 0;

      const angle = (i / 6) * Math.PI * 2; // Distribute evenly in a circle
      const petalGroup = new THREE.Group();
      petalGroup.rotation.y = angle;
      petalGroup.add(petal);

      group.add(petalGroup);
      petals.push(petal);
    }

    // --- Multiple stigmas (small upright cylinders) ---
    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2;
      const x = Math.cos(angle) * 0.07;
      const z = Math.sin(angle) * 0.07;

      const stigma = new THREE.Mesh(
        new THREE.CylinderGeometry(0.015, 0.01, 1, 8), // Long, thin cylinder
        stigmaMaterial
      );
      stigma.position.set(x, 0.5, z); // Positioned at center of flower
      group.add(stigma);
    }

    return group;
  }

  const stemHeight = 3.5;
  const halfStem = stemHeight / 2;

  // --- Lower stem and connecting joint ---
  const stemJoint = new THREE.Group();
  stemJoint.position.y = halfStem; // Midpoint of full stem
  pivot.add(stemJoint);
  flower.stemJoint = stemJoint;

  // Lower part of the stem
  const stemBottom = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, halfStem, 12),
    stemMaterial
  );
  stemBottom.position.y = -halfStem / 2;
  stemJoint.add(stemBottom);

  // Spherical joint between stem parts
  const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.05, 16, 16),
    stemMaterial
  );
  sphere.position.y = 0;
  stemJoint.add(sphere);

  // Upper part of the stem
  const stemTop = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, halfStem, 12),
    stemMaterial
  );
  stemTop.position.y = halfStem + halfStem / 2; // Stack on top of lower stem
  pivot.add(stemTop);

  // --- Add tulip flower on top of the stem ---
  const tulipFlower = createTulipFlower();
  tulipFlower.position.y = stemHeight; // Place at top of stem
  pivot.add(tulipFlower);

  flower.petals = petals; // Save reference to all petals

  // --- Leaves (long curved cylinders) ---
  const leafGroup = new THREE.Group();
  const leafHeight = 3;
  const leafGeo = new THREE.CylinderGeometry(0.08, 0, leafHeight, 12, 1, true); // Tapered and open

  // Left leaf
  const leaf1 = new THREE.Mesh(leafGeo, leafMaterial);
  leaf1.position.set(0.11, 0, 0);
  leaf1.rotation.z = Math.PI / 1.03; // Curve outward
  leafGroup.add(leaf1);

  // Right leaf
  const leaf2 = new THREE.Mesh(leafGeo, leafMaterial);
  leaf2.position.set(-0.11, -0.3, 0);
  leaf2.rotation.z = -Math.PI / 1.015;
  leafGroup.add(leaf2);

  stemJoint.add(leafGroup);
  flower.leafGroup = leafGroup; // Expose for external access

  return flower; // Return the completed flower group
}