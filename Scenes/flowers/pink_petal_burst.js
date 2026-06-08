import * as THREE from 'https://cdn.jsdelivr.net/npm/three@latest/build/three.module.js';

export function createPinkPetalBurst(materials = {}) {
  const group = new THREE.Group();

  const petalMat = materials.petal || new THREE.MeshStandardMaterial({ color: 0xff69b4 });
  const centerMat = materials.center || new THREE.MeshStandardMaterial({ color: 0xf8f8ff });
  const stemMat = materials.stem || new THREE.MeshStandardMaterial({ color: 0x8b5a2b });

  const stemJoint = new THREE.Group();
  group.stemJoint = stemJoint;
  group.add(stemJoint);

  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.07, 0.07, 3),
    stemMat
  );
  stem.position.y = 1.5;
  stemJoint.add(stem);

  const center = new THREE.Mesh(
    new THREE.SphereGeometry(0.15, 16, 16),
    centerMat
  );
  center.position.y = 3;
  group.add(center);

  const petalGeo = new THREE.CapsuleGeometry(0.03, 0.4, 4, 8);
  group.petals = [];

  for (let i = 0; i < 28; i++) {
    const angle = i * (Math.PI * 2 / 28);
    const radius = 0.38 + 0.03 * (i % 2); // اختلاف بسيط بالعمق
    const petal = new THREE.Mesh(petalGeo, petalMat);
    petal.position.set(Math.sin(angle) * radius, 3, Math.cos(angle) * radius);
    petal.lookAt(center.position);
    petal.rotation.x += Math.PI / 12;
    group.add(petal);
    group.petals.push(petal);
  }

  return group;
}