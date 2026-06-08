import * as THREE from 'https://cdn.jsdelivr.net/npm/three@latest/build/three.module.js';
import gsap from 'https://cdn.jsdelivr.net/npm/gsap@3.12.2/index.js';

export function createAnimatedLily() {
  const flower = new THREE.Group();
  const pivot = new THREE.Group();
  flower.add(pivot);
  flower.pivot = pivot;
  flower.scale.set(0.5, 0.5, 0.5);

  const petalMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff, side: THREE.DoubleSide });
  const stemMaterial = new THREE.MeshStandardMaterial({ color: 0x339944 });
  const leafMaterial = new THREE.MeshStandardMaterial({ color: 0x2d7334 });
  const stamenMat = new THREE.MeshStandardMaterial({ color: 0xccaa00 });

  const hiddenParts = [];

  function createLilyFlower() {
    const group = new THREE.Group();
    const petalShape = [];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      const x = 0.05 + 0.2 * Math.sin(t * Math.PI);
      const y = t * 1.1;
      petalShape.push(new THREE.Vector2(x, y));
    }
    const petalGeo = new THREE.LatheGeometry(petalShape, 32);

    for (let i = 0; i < 6; i++) {
      const petal = new THREE.Mesh(petalGeo, petalMaterial);
      petal.scale.set(1.3, 1.6, 0.2);
      petal.rotation.z = Math.PI;
      petal.rotation.x = Math.PI / 1.8;
      petal.visible = false;
      const angle = (i / 6) * Math.PI * 2;
      const petalGroup = new THREE.Group();
      petalGroup.rotation.y = angle;
      petalGroup.add(petal);
      group.add(petalGroup);
      hiddenParts.push(petal);
    }

    return group;
  }

  const stemHeight = 3.5;
  const stemGeometry = new THREE.CylinderGeometry(0.05, 0.05, stemHeight, 12);
  stemGeometry.translate(0, stemHeight / 2, 0);
  const stem = new THREE.Mesh(stemGeometry, stemMaterial);
  stem.scale.y = 0.001;
  pivot.add(stem);

  const lilyHead = createLilyFlower();
  lilyHead.position.y = stemHeight;
  pivot.add(lilyHead);

  // grass
  const stamenGroup = new THREE.Group();
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const x = Math.cos(angle) * 0.08;
    const z = Math.sin(angle) * 0.08;
    const filament = new THREE.Mesh(
      new THREE.CylinderGeometry(0.007, 0.007, 0.4, 8),
      new THREE.MeshStandardMaterial({ color: 0x888866 })
    );
    filament.position.set(x, stemHeight + 0.2, z);
    filament.lookAt(0, stemHeight + 0.4, 0);
    const anther = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), stamenMat);
    anther.position.set(x, stemHeight + 0.4, z);
    filament.visible = anther.visible = false;
    stamenGroup.add(filament);
    stamenGroup.add(anther);
    hiddenParts.push(filament, anther);
  }
  pivot.add(stamenGroup);

  // Leaves
  const leafGeo = new THREE.CylinderGeometry(0.015, 0.005, 2, 20, 1, true);
  const leaf1 = new THREE.Mesh(leafGeo, leafMaterial);
  leaf1.position.set(0.1, 0.3, 0);
  leaf1.rotation.z = Math.PI / 1.03;
  leaf1.visible = false;
  const leaf2 = new THREE.Mesh(leafGeo, leafMaterial);
  leaf2.position.set(-0.15, 0.2, 0);
  leaf2.rotation.z = -Math.PI / 1.06;
  leaf2.visible = false;
  pivot.add(leaf1);
  pivot.add(leaf2);
  hiddenParts.push(leaf1, leaf2);

  // pollen grains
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

  // ✨ Animation
  gsap.to(stem.scale, {
    y: 1,
    duration: 2,
    ease: 'power2.out',
    onComplete: () => {
      
      hiddenParts.forEach((part, i) => {
        part.visible = true;
        gsap.fromTo(part.scale || { x: 1, y: 1, z: 1 },
          { x: 0.001, y: 0.001, z: 0.001 },
          {
            x: 1, y: 1, z: 1,
            duration: 1.2,
            delay: i * 0.03,
            ease: 'back.out(1.7)'
          });
      });

      
      gsap.delayedCall(2.5, () => {
        pollenParticles.visible = true;
        const posAttr = pollenGeometry.getAttribute('position');
        for (let i = 0; i < pollenCount; i++) {
          const x = posAttr.getX(i);
          const y = posAttr.getY(i);
          const z = posAttr.getZ(i);

          const targetY = y + 0.6 + Math.random() * 0.5;
          const targetX = x + (Math.random() - 0.5) * 0.3;
          const targetZ = z + (Math.random() - 0.5) * 0.3;

          gsap.to({ x, y, z }, {
            x: targetX,
            y: targetY,
            z: targetZ,
            duration: 2,
            ease: 'sine.out',
            onUpdate: function () {
              posAttr.setXYZ(i, this.x, this.y, this.z);
              posAttr.needsUpdate = true;
            }
          });
        }

        gsap.to(pollenMaterial, {
          opacity: 0,
          duration: 2,
          delay: 2.5,
          onComplete: () => pollenParticles.visible = false
        });
      });

      // flower move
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
