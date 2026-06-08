import * as THREE from 'https://cdn.jsdelivr.net/npm/three@latest/build/three.module.js';
import gsap from 'https://cdn.jsdelivr.net/npm/gsap@3.12.2/index.js';

export function createAnimatedRose(materials = {}) {
  const group = new THREE.Group();
  const pivot = new THREE.Group();      
  pivot.add(group);                     
  group.position.y = 0.001;             

  const petalMat = materials.petal || new THREE.MeshStandardMaterial({ color: 0xc2185b });
  const stemMat = materials.stem || new THREE.MeshStandardMaterial({ color: 0x2e7d32 });
  const leafMat = materials.leaf || new THREE.MeshStandardMaterial({ color: 0x388e3c });


  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.05, 0.75, 0.05),
    new THREE.Vector3(0, 1.5, 0)
  ]);
  const stemGeometry = new THREE.TubeGeometry(stemCurve, 20, 0.05, 8, false);
  const stem = new THREE.Mesh(stemGeometry, stemMat);
  stem.scale.y = 0.001;
  group.add(stem);

  // Petal
  const petalGeo = new THREE.SphereGeometry(0.3, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2);
  const petals = [];
  for (let i = 0; i < 10; i++) {
    const petal = new THREE.Mesh(petalGeo, petalMat);
    const angle = i * (Math.PI * 2 / 10);
    const radius = 0.05 + 0.01 * i;
    const yPos = 1.7 + i * 0.02;
    petal.position.set(Math.cos(angle) * radius, yPos, Math.sin(angle) * radius);
    petal.rotation.y = angle + Math.PI / 2;
    petal.rotation.z = Math.PI / 4;
    petal.scale.set(0.001, 0.001, 0.001);
    group.add(petal);
    petals.push(petal);
  }

  // Leaves
  const leaves = [];
  const leafOffsets = [
    { x: -0.02, y: 0.4, z: 0.05 },
    { x: 0.02, y: 0.5, z: -0.05 },
    { x: 0.02, y: 0.7, z: 0.05 }
  ];
  for (let i = 0; i < 3; i++) {
    const leafShape = new THREE.Shape();
    leafShape.moveTo(0, 0);
    leafShape.quadraticCurveTo(0.1, 0.25, 0, 0.5);
    leafShape.quadraticCurveTo(-0.1, 0.25, 0, 0);
    const leafGeo = new THREE.ExtrudeGeometry(leafShape, {
      depth: 0.01,
      bevelEnabled: false
    });
    const leaf = new THREE.Mesh(leafGeo, leafMat);
    leaf.rotation.z = Math.PI / 6;
    leaf.rotation.y = (i === 0 ? 1 : -1) * Math.PI / 4;
    leaf.position.set(leafOffsets[i].x, leafOffsets[i].y, leafOffsets[i].z);
    leaf.scale.set(0.001, 0.001, 0.001);
    group.add(leaf);
    leaves.push(leaf);
  }

  // pollen grains
  const pollenCount = 100;
  const pollenGeometry = new THREE.BufferGeometry();
  const positions = new Float32Array(pollenCount * 3);
  for (let i = 0; i < pollenCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 0.5;
    positions[i * 3 + 1] = 1.7 + Math.random() * 0.2;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 0.5;
  }
  pollenGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const pollenMaterial = new THREE.PointsMaterial({ color: 0xffe066, size: 0.02 });
  const pollenParticles = new THREE.Points(pollenGeometry, pollenMaterial);
  pollenParticles.visible = false;
  group.add(pollenParticles);

  // Animation
  gsap.to(stem.scale, {
    y: 1,
    duration: 1.8,
    ease: 'power2.out',
    onComplete: () => {
      petals.forEach((petal, i) => {
        gsap.to(petal.scale, {
          x: 1,
          y: 1,
          z: 1,
          duration: 1.2,
          delay: i * 0.08,
          ease: 'back.out(1.7)'
        });
      });

      leaves.forEach((leaf, i) => {
        gsap.to(leaf.scale, {
          x: 1,
          y: 1,
          z: 1,
          duration: 0.8,
          ease: 'back.out(1.7)'
        });
      });

      gsap.delayedCall(1.2, () => {
        pollenParticles.visible = true;
        gsap.to(pollenParticles.position, {
          y: "+=0.6",
          duration: 2,
          ease: 'sine.out',
          onComplete: () => group.remove(pollenParticles)
        });
      });

      gsap.to(pivot.rotation, {
        z: 0.1,
        duration: 3,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true
      });
    }
  });

  return pivot; 
}
