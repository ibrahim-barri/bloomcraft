import * as THREE from "https://cdn.jsdelivr.net/npm/three@latest/build/three.module.js";

/**
 * This module defines and exports a function `createDaisy()` that builds a realistic 3D daisy model
 * using Three.js. The flower includes a flat blossom with multiple white petals and a yellow center,
 * a two-part stem, and a single curved leaf shaped like a rose leaf using LatheGeometry.
 */

export function createDaisy() {
  const flower = new THREE.Group();

  const pivot = new THREE.Group();
  flower.add(pivot);
  flower.pivot = pivot;

  // Materials
  const petalMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    side: THREE.DoubleSide,
  }); // white
  const yellowMaterial = new THREE.MeshStandardMaterial({ color: 0xffff00 }); // bright yellow
  const stemMaterial = new THREE.MeshStandardMaterial({ color: 0x339944 }); // green
  const leafMaterial = new THREE.MeshStandardMaterial({ color: 0x339944 }); // green

  const petals = [];

  /**
   * Build daisy bloom (many flat white petals + round yellow center)
   */
  function createDaisyFlower() {
    const group = new THREE.Group();
    const petalCount = 18;

    // Petal shape: thin rounded capsule
    const petalGeo = new THREE.CapsuleGeometry(0.05, 0.95, 4, 8);

    for (let i = 0; i < petalCount; i++) {
      const petal = new THREE.Mesh(petalGeo, petalMaterial);
      // petal.scale.set(1, 1, 1.8);
      petal.rotation.z = Math.PI / 2;
      petal.position.y = 0.2;

      const angle = (i / petalCount) * Math.PI * 2;
      const petalGroup = new THREE.Group();
      petalGroup.rotation.y = angle;
      petalGroup.add(petal);

      group.add(petalGroup);
      petals.push(petal);
    }

    // Green back center (base connection to stem)
    const center = new THREE.Mesh(
      new THREE.SphereGeometry(0.1, 32, 32),
      stemMaterial
    );
    center.position.set(0, 0.09, 0);
    group.add(center);

    // 💛 Yellow front center (main visible flower disk)
    const yellowCenter = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 32, 32),
      yellowMaterial
    );
    yellowCenter.position.set(0, 0.3, 0); // slightly in front of green one
    group.add(yellowCenter);

    return group;
  }

  // --- Stem and joint (same as daffodil) ---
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

  const daisyFlower = createDaisyFlower();
  daisyFlower.position.y = stemHeight;
  daisyFlower.rotation.x = Math.PI / 7;

  pivot.add(daisyFlower);
  flower.petals = petals;

  // --- Leaf (rose-style LatheGeometry leaf) ---
  const leafGroup = new THREE.Group();

  // Define Daisy leaf shape using Lathe profile
  const leafShape = [];
  const leafLength = 1.2;
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    const x = Math.sin(t * Math.PI) * 0.3; // Widest in the middle
    const y = t * leafLength;
    leafShape.push(new THREE.Vector2(x, y));
  }

  const leafGeo = new THREE.LatheGeometry(leafShape, 32);

  function createDaisyLeaf(rotationZ, offsetX, offsetY) {
    const leaf = new THREE.Mesh(leafGeo, leafMaterial);
    leaf.scale.set(1, 1, 0.2);         // Flatten along Z
    leaf.rotation.z = rotationZ;
    leaf.rotation.x = Math.PI / 2.2;   // Tilt outward
    leaf.rotation.y = Math.PI / 0.57;  // Add subtle twist
    leaf.position.set(offsetX, offsetY, 0);
    return leaf;
  }

  const leaf1 = createDaisyLeaf(Math.PI / 3, 0, -0.1);
  leafGroup.add(leaf1);

  stemJoint.add(leafGroup);
  flower.leafGroup = leafGroup;

  return flower;
}
