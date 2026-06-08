    import * as THREE from 'https://cdn.jsdelivr.net/npm/three@latest/build/three.module.js';

    export function createLavender() {
    const flower = new THREE.Group(); // Master group for the flower

    // Create a pivot group so the flower rotates properly around its center
    const pivot = new THREE.Group();
    flower.add(pivot);
    flower.pivot = pivot; // Optional reference

    // Materials
    const petalMaterial = new THREE.MeshStandardMaterial({ color: 0xa678d1 }); // Lavender violet
    const stemMaterial = new THREE.MeshStandardMaterial({ color: 0x339944 });
    const leafMaterial = new THREE.MeshStandardMaterial({ color: 0x2d7334 });

    const petals = [];

    // Function to create one lavender bud (a small elongated sphere)
    function createLavenderBud() {
        const budGroup = new THREE.Group();
        const budGeo = new THREE.SphereGeometry(0.07, 8, 8);
        budGeo.scale(1, 1.3, 1); // Elongated vertically
        const bud = new THREE.Mesh(budGeo, petalMaterial);
        bud.position.y = 0;
        bud.rotation.z = Math.PI / 4;
        budGroup.add(bud);
        petals.push(bud);
        return budGroup;
    }

    // Stem structure (same logic as Hyacinth)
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

    // Bud spiral distribution along top half of stem
    const flowerCount = 65;
    const topY = stemHeight - 0.05;        // Almost top of the stem
    const bottomY = stemHeight / 2 + 0.5;  // Buds start higher up
    const radius = 0.08;                   // Close to central axis

    for (let i = 0; i < flowerCount; i++) {
        const budGroup = new THREE.Group();

        const budGeo = new THREE.SphereGeometry(0.05, 8, 8);
        budGeo.scale(1, 1.3, 1);
        const bud = new THREE.Mesh(budGeo, petalMaterial);
        bud.position.y = 0;
        budGroup.add(bud);
        petals.push(bud);

        // Golden angle spiral placement
        const angle = (i * 137.5 * Math.PI) / 180;
        const height = topY - ((topY - bottomY) * i) / flowerCount;

        budGroup.position.set(
        Math.cos(angle) * radius,
        height,
        Math.sin(angle) * radius
        );
        budGroup.rotation.y = angle + Math.PI;

        pivot.add(budGroup);
    }

    flower.petals = petals;

    // Add a bud on the top of the stem
    const topBud = createLavenderBud();
    topBud.position.y = stemHeight;
    topBud.rotation.y = Math.PI / 0.7;
    pivot.add(topBud);

    // Lavender-style needle leaves
    const leafGroup = new THREE.Group();
    const leafGeo = new THREE.CylinderGeometry(0.015, 0.005, 1.4, 8, 1, true);

    const positions = [
            [0.1, -0.8, 0, "z", Math.PI / 1.03],
            [-0.1, -0.7, 0,"z", -Math.PI / 1.06],
            [0, -0.9, 0.1,"x", -Math.PI / 1.05],
            [0.1, -0.6, 0,"z", Math.PI / 1.03],
            [-0.1, -0.3, 0,"z", -Math.PI / 1.06],
            [0, -0.5, 0.1,"x", -Math.PI / 1.05],
        ];

        for (const [x, y, z, axe, rot] of positions) {
            const leaf = new THREE.Mesh(leafGeo, leafMaterial);
            leaf.position.set(x, y, z);
            leaf.rotation[axe] = rot;
            leafGroup.add(leaf);
        }

    stemJoint.add(leafGroup);
    flower.leafGroup = leafGroup;

    return flower;
    }