import * as THREE from 'https://cdn.jsdelivr.net/npm/three@latest/build/three.module.js';

/**
 * This module defines and exports a function `createLily()` that constructs
 * a stylized 3D lily flower using Three.js. The model includes:
 * 
 * - Curved lily petals modeled with LatheGeometry for a natural shape
 * - A realistic trumpet-like center (inner cone)
 * - Detailed stamens with filaments and anthers
 * - A two-part segmented stem joined by a central sphere
 * - Several long, curved leaves placed around the lower stem
 */

export function createLily() {
    const flower = new THREE.Group();
    const pivot = new THREE.Group();
    flower.add(pivot);
    flower.pivot = pivot;

    // Materials
    const petalMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff, side: THREE.doubleSide }); // white
    const stemMaterial = new THREE.MeshStandardMaterial({ color: 0x339944 });
    const leafMaterial = new THREE.MeshStandardMaterial({ color: 0x2d7334 });

    const petals = [];

    // Function to create a lily petal
    function createLilyFlower() {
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
            petal.scale.set(1.3, 1.6, 0.2);              // flatten along Z-axis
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
          return group;
        }


    // Stem setup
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

    const lilyFlower = createLilyFlower();
    lilyFlower.position.y = stemHeight + 0.11;

    // 🌟 Inner closed upside-down trumpet cone
    const innerConeGeometry = new THREE.ConeGeometry(0.25, 0.30, 32, 1, false); // false = closed base
    const innerCone = new THREE.Mesh(innerConeGeometry, petalMaterial);
    innerCone.position.set(0, stemHeight + 0.02, 0); // just above stem
    innerCone.rotation.x = Math.PI; // upside-down
    pivot.add(innerCone);
    pivot.add(lilyFlower);
    flower.petals = petals;

    // Leaves
    const leafGroup = new THREE.Group();
    const leafGeo = new THREE.CylinderGeometry(0.015, 0.005, 2, 20, 1, true);

    const positions = [
        [0.1, -0.7, 0, "z", Math.PI / 1.03],
        [-0.15, -0.7, 0, "z", -Math.PI / 1.06],
        [0, -0.6, 0.15, "x", -Math.PI / 1.05],
        [0.1, -0.6, 0, "z", Math.PI / 1.03],
        [-0.15, -0.3, 0, "z", -Math.PI / 1.06],
        [0, -0.5, 0.15, "x", -Math.PI / 1.05],
    ];

    for (const [x, y, z, axis, rot] of positions) {
        const leaf = new THREE.Mesh(leafGeo, leafMaterial);
        leaf.position.set(x, y, z);
        leaf.rotation[axis] = rot;
        leafGroup.add(leaf);
    }

    stemJoint.add(leafGroup);
    flower.leafGroup = leafGroup;

    // === 🌸 Add Stamens ===
    const stamenMaterial = new THREE.MeshStandardMaterial({ color: 0x333300 }); // dark brown anther
    const filamentMaterial = new THREE.MeshStandardMaterial({ color: 0x88aa88 }); // light green filament

    const stamenGroup = new THREE.Group();
    const stamenRadius = 0.08;
    const stamenHeight = 0.35;
    const antherRadius = 0.03;

    for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2;
        const x = Math.cos(angle) * stamenRadius;
        const z = Math.sin(angle) * stamenRadius;

        // Filament
        const filament = new THREE.Mesh(
            new THREE.CylinderGeometry(0.007, 0.007, stamenHeight, 8),
            filamentMaterial
        );
        filament.position.set(x, stemHeight + 0.1, z);
        filament.lookAt(0, stemHeight + 0.3, 0);

        // Anther
        const anther = new THREE.Mesh(
            new THREE.SphereGeometry(antherRadius, 8, 8),
            stamenMaterial
        );
        anther.position.set(x, stemHeight + 0.1 + stamenHeight / 2, z);

        stamenGroup.add(filament);
        stamenGroup.add(anther);
    }

    pivot.add(stamenGroup);

    return flower;
}