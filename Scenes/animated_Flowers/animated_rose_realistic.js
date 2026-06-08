import * as THREE from 'https://cdn.jsdelivr.net/npm/three@latest/build/three.module.js';
import gsap from 'https://cdn.jsdelivr.net/npm/gsap@3.12.2/index.js';

export function createAnimatedRoseRealistic() {
  const flower = new THREE.Group();
  const pivot = new THREE.Group();
  flower.add(pivot);
  flower.pivot = pivot;
  flower.scale.set(0.5, 0.5, 0.5);

  const petalMaterial = new THREE.MeshStandardMaterial({ color: 0xcc2255, side: THREE.DoubleSide });
  const stemMaterial = new THREE.MeshStandardMaterial({ color: 0x339944 });
  const leafMaterial = new THREE.MeshStandardMaterial({ color: 0x339944 });

  const petals = [];
  const hiddenPetals = [];

  function createRoseHead() {
    const group = new THREE.Group();

    const petalShape = [];
    const petalHeight = 1;
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      const x = 0.12 + 0.18 * Math.sin(t * Math.PI);
      const y = t * petalHeight;
      petalShape.push(new THREE.Vector2(x, y));
    }

    const petalGeo = new THREE.LatheGeometry(petalShape, 60);

    const roseBase = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 16), petalMaterial);
    roseBase.position.y = -0.12;
    roseBase.visible = false;
    group.add(roseBase);
    hiddenPetals.push(roseBase);

    const petalCount = 20;
    for (let i = 0; i < petalCount; i++) {
      const petal = new THREE.Mesh(petalGeo, petalMaterial);
      petal.scale.set(1.4, 0.9, 0.18);
      petal.rotation.z = Math.PI;
      petal.rotation.x = Math.PI / 1.2;
      const angle = (i * 137.5 * Math.PI) / 180;
      const radius = 0.05 + i * 0.01;
      const height = -0.2 + i * 0.001;
      petal.position.set(Math.cos(angle) * radius, height, Math.sin(angle) * radius);
      petal.lookAt(0, height + 0.2, 0);
      petal.visible = false;
      group.add(petal);
      hiddenPetals.push(petal);
    }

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
      petal.scale.set(scale, scale * 0.65, scale * 0.18);
      petal.visible = false;
      roseHeadGroup.add(petal);
      hiddenPetals.push(petal);
    }

    roseHeadGroup.rotation.x = Math.PI / 0.58;
    return group;
  }

  const stemHeight = 3.5;
  const halfStem = stemHeight / 2;

  const stemJoint = new THREE.Group();
  stemJoint.position.y = 0; 
  pivot.add(stemJoint);
  flower.stemJoint = stemJoint;
  stemJoint.scale.y = 0.001;

  const stemBottom = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, halfStem, 12), stemMaterial);
  stemBottom.position.y = halfStem / 2;
  stemJoint.add(stemBottom);

  const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 16), stemMaterial);
  sphere.position.y = halfStem;
  stemJoint.add(sphere);

  const stemTop = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, halfStem, 12), stemMaterial);
  stemTop.position.y = halfStem + halfStem;
  stemJoint.add(stemTop);

  const roseHead = createRoseHead();
  roseHead.position.y = stemHeight;
  pivot.add(roseHead);

  flower.petals = petals;

  const leafGroup = new THREE.Group();
  const leafShape = [];
  const leafLength = 1.2;
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    const x = Math.sin(t * Math.PI) * 0.3;
    const y = t * leafLength;
    leafShape.push(new THREE.Vector2(x, y));
  }

  const leafGeo = new THREE.LatheGeometry(leafShape, 32);

  function createRoseLeaf(rotationZ, offsetX, offsetY) {
    const leaf = new THREE.Mesh(leafGeo, leafMaterial);
    leaf.scale.set(1, 1, 0.2);
    leaf.rotation.z = rotationZ;
    leaf.rotation.x = Math.PI / 2.2;
    leaf.rotation.y = Math.PI / 0.57;
    leaf.position.set(offsetX, offsetY, 0);
    return leaf;
  }

  const leaf1 = createRoseLeaf(Math.PI / 3, 0, -0.8);
  leaf1.visible = false;
  leafGroup.add(leaf1);
  stemJoint.add(leafGroup);
  flower.leafGroup = leafGroup;

  // pollen grains
  const pollenCount = 80;
  const pollenGeometry = new THREE.BufferGeometry();
  const positions = new Float32Array(pollenCount * 3);
  for (let i = 0; i < pollenCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 0.5;
    positions[i * 3 + 1] = stemHeight + 0.2 + Math.random() * 0.2;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 0.5;
  }
  pollenGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const pollenMaterial = new THREE.PointsMaterial({ color: 0xffe066, size: 0.02, transparent: true, opacity: 1 });
  const pollenParticles = new THREE.Points(pollenGeometry, pollenMaterial);
  pollenParticles.visible = false;
  flower.add(pollenParticles);

  // Animation
  gsap.to(stemJoint.scale, {
    y: 1,
    duration: 2,
    ease: 'power2.out',
    onComplete: () => {
      [...hiddenPetals, leaf1].forEach((obj, i) => {
        obj.visible = true;
        gsap.fromTo(obj.scale,
          { x: 0.001, y: 0.001, z: 0.001 },
          {
            x: 1,
            y: 1,
            z: 1,
            duration: 1.2,
            delay: i * 0.03,
            ease: 'back.out(1.7)'
          });
      });

      pollenParticles.visible = true;
      gsap.to(pollenParticles.position, {
        y: "+=0.5",
        duration: 2,
        ease: 'sine.out'
      });

      gsap.to(pollenMaterial, {
        opacity: 0,
        duration: 2,
        delay: 1.5,
        ease: 'power1.out',
        onComplete: () => flower.remove(pollenParticles)
      });

      gsap.to(pivot.rotation, {
        z: 0.08,
        duration: 3,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true
      });
    }
  });

  return flower;
}
