import * as THREE from 'https://cdn.jsdelivr.net/npm/three@latest/build/three.module.js';
import gsap from 'https://cdn.jsdelivr.net/npm/gsap@3.12.2/index.js';

export function createAnimatedRoseRealistic() {
  const flower = new THREE.Group();
  const pivot = new THREE.Group();
  flower.add(pivot);
  flower.scale.set(0.5, 0.5, 0.5);

  const petalMaterial = new THREE.MeshStandardMaterial({ color: 0xcc2255, side: THREE.DoubleSide });
  const stemMaterial = new THREE.MeshStandardMaterial({ color: 0x339944 });
  const leafMaterial = new THREE.MeshStandardMaterial({ color: 0x339944 });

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
    const petalCount = 20;

    for (let i = 0; i < petalCount; i++) {
      const petal = new THREE.Mesh(petalGeo, petalMaterial);
      petal.scale.set(1.4, 0.9, 0.18);
      petal.rotation.z = Math.PI;
      petal.rotation.x = Math.PI / 1.2;
      const angle = (i * 137.5 * Math.PI) / 180;
      const radius = 0.05 + i * 0.01;
      const height = 0.1 + i * 0.001;
      petal.position.set(Math.cos(angle) * radius, height, Math.sin(angle) * radius);
      petal.lookAt(0, height + 0.2, 0);
      petal.visible = false;
      group.add(petal);
      hiddenPetals.push(petal);
    }

    return group;
  }

  const stemHeight = 3.5;
  const stemGeometry = new THREE.CylinderGeometry(0.05, 0.05, stemHeight, 16);
  stemGeometry.translate(0, stemHeight / 2, 0);
  const stem = new THREE.Mesh(stemGeometry, stemMaterial);
  pivot.add(stem);
  stem.scale.y = 0.001;

  const roseHead = createRoseHead();
  roseHead.position.y = stemHeight;
  pivot.add(roseHead);

  
  const leafShape = [];
  const leafLength = 1.2;
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    const x = Math.sin(t * Math.PI) * 0.3;
    const y = t * leafLength;
    leafShape.push(new THREE.Vector2(x, y));
  }

  const leafGeo = new THREE.LatheGeometry(leafShape, 32);
  const leaf = new THREE.Mesh(leafGeo, leafMaterial);
  leaf.scale.set(1, 1, 0.2);
  leaf.rotation.z = Math.PI / 3;
  leaf.rotation.x = Math.PI / 2.2;
  leaf.rotation.y = Math.PI / 0.57;
  leaf.position.set(0.01, stemHeight * 0.35, 0);
  leaf.visible = false;
  pivot.add(leaf);

  // 🌾pollen grains
  const pollenCount = 100;
  const pollenGeometry = new THREE.BufferGeometry();
  const positions = new Float32Array(pollenCount * 3);
  for (let i = 0; i < pollenCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 0.5;
    positions[i * 3 + 1] = 4 + Math.random() * 0.2;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 0.5;
  }
  pollenGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const pollenMaterial = new THREE.PointsMaterial({ color: 0xffe066, size: 0.02 });
  const pollenParticles = new THREE.Points(pollenGeometry, pollenMaterial);
  pollenParticles.visible = false;
  pollenMaterial.transparent = true;
  pivot.add(pollenParticles);

  // ✨ Animation
  gsap.to(stem.scale, {
    y: 1,
    duration: 2,
    ease: 'power2.out',
    onUpdate: () => {
      if (stem.scale.y > 0.5 && !leaf.visible) {
        leaf.visible = true;
        gsap.fromTo(leaf.scale,
          { x: 0.001, y: 0.001, z: 0.001 },
          {
            x: 1, y: 1, z: 1,
            duration: 1.2,
            ease: 'back.out(1.7)'
          });
      }
    },
    onComplete: () => {
      hiddenPetals.forEach((obj, i) => {
        obj.visible = true;
        gsap.fromTo(obj.scale,
          { x: 0.001, y: 0.001, z: 0.001 },
          {
            x: 1, y: 1, z: 1,
            duration: 1.2,
            delay: i * 0.03,
            ease: 'back.out(1.7)'
          });
      });

      gsap.to(pivot.rotation, {
        z: 0.08,
        duration: 3,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true
      });

      
      gsap.delayedCall(2.5, () => {
        pollenParticles.visible = true;
        gsap.to(pollenParticles.position, {
          y: "+=0.6",
          duration: 2,
          ease: 'sine.out',
          onComplete: () => pivot.remove(pollenParticles)
        });
      });
    }
  });

  return flower;
}
