import * as THREE from "https://cdn.jsdelivr.net/npm/three@latest/build/three.module.js";
import gsap from "https://cdn.jsdelivr.net/npm/gsap@3.12.2/index.js";

export function createAnimatedDaisy() {
  const flower = new THREE.Group();
  const pivot = new THREE.Group();
  flower.add(pivot);
  flower.pivot = pivot;
  flower.scale.set(0.5, 0.5, 0.5);

  const petalMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff, side: THREE.DoubleSide });
  const yellowMaterial = new THREE.MeshStandardMaterial({ color: 0xffff00 });
  const stemMaterial = new THREE.MeshStandardMaterial({ color: 0x339944 });
  const leafMaterial = new THREE.MeshStandardMaterial({ color: 0x339944 });

  const hiddenParts = [];

  function createDaisyFlower() {
    const group = new THREE.Group();
    const petalCount = 18;
    const petalGeo = new THREE.CapsuleGeometry(0.2, 1.1, 4, 8);

    for (let i = 0; i < petalCount; i++) {
      const petal = new THREE.Mesh(petalGeo, petalMaterial);
      petal.rotation.z = Math.PI / 2;
      petal.position.y = 0.2;
      petal.visible = false;
      const angle = (i / petalCount) * Math.PI * 2;
      const petalGroup = new THREE.Group();
      petalGroup.rotation.y = angle;
      petalGroup.add(petal);
      group.add(petalGroup);
      hiddenParts.push(petal);
    }

    const center = new THREE.Mesh(
      new THREE.SphereGeometry(0.1, 32, 32),
      stemMaterial
    );
    center.position.set(0, 0.09, 0);
    center.visible = false;
    group.add(center);
    hiddenParts.push(center);

    const yellowCenter = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 10, 10),
      yellowMaterial
    );
    yellowCenter.position.set(0, 0.3, 0);
    yellowCenter.visible = false;
    group.add(yellowCenter);
    hiddenParts.push(yellowCenter);

    return group;
  }

  const stemHeight = 3.5;
  const stemGeometry = new THREE.CylinderGeometry(0.05, 0.05, stemHeight, 12);
  stemGeometry.translate(0, stemHeight / 2, 0);
  const stem = new THREE.Mesh(stemGeometry, stemMaterial);
  stem.scale.y = 0.001;
  pivot.add(stem);

  const daisyHead = createDaisyFlower();
  daisyHead.position.y = stemHeight;
  pivot.add(daisyHead);

  const leafShape = [];
  const leafLength = 0.8;
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    const x = Math.sin(t * Math.PI) * 0.3;
    const y = t * leafLength;
    leafShape.push(new THREE.Vector2(x, y));
  }

  const leafGeo = new THREE.LatheGeometry(leafShape, 10);
  const leaf = new THREE.Mesh(leafGeo, leafMaterial);
  leaf.scale.set(0.05, 0.05, 0.02);
  leaf.rotation.z = Math.PI / 3;
  leaf.rotation.x = Math.PI / 2.2;
  leaf.rotation.y = Math.PI / 0.57;
  leaf.position.set(0, stemHeight * 0.4, 0);
  leaf.visible = false;
  pivot.add(leaf);
  hiddenParts.push(leaf);

  // 🌼 pollen grains
  const pollenCount = 100;
  const pollenGeometry = new THREE.BufferGeometry();
  const positions = new Float32Array(pollenCount * 3);
  for (let i = 0; i < pollenCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 0.5;
    positions[i * 3 + 1] = stemHeight + 0.5 + Math.random() * 0.2;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 0.5;
  }
  pollenGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const pollenMaterial = new THREE.PointsMaterial({ color: 0xffe066, size: 0.02, transparent: true, opacity: 1 });
  const pollenParticles = new THREE.Points(pollenGeometry, pollenMaterial);
  pollenParticles.visible = false;
  flower.add(pollenParticles);

  // 🎬 Animation
  gsap.to(stem.scale, {
    y: 1,
    duration: 2,
    ease: "power2.out",
    onComplete: () => {
      hiddenParts.forEach((part, i) => {
        part.visible = true;
        gsap.fromTo(
          part.scale || { x: 1, y: 1, z: 1 },
          { x: 0.001, y: 0.001, z: 0.001 },
          {
            x: 1,
            y: 1,
            z: 1,
            duration: 1.2,
            delay: i * 0.03,
            ease: "back.out(1.7)",
          }
        );
      });

      
      gsap.delayedCall(2.5, () => {
        pollenParticles.visible = true;

        gsap.to(pollenMaterial, {
          opacity: 0,
          duration: 2,
          delay: 2.5,
          onComplete: () => (pollenParticles.visible = false),
        });
      });

      gsap.to(pivot.rotation, {
        z: 0.08,
        duration: 3,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
      });
    },
  });

  return flower;
}
