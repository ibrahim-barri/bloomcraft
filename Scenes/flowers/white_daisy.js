import * as THREE from 'https://cdn.jsdelivr.net/npm/three@latest/build/three.module.js';

export function createWhiteDaisy(materials = {}) {
  const group = new THREE.Group();

  const petalMat = materials.petal || new THREE.MeshStandardMaterial({ color: 0xffffff });
  const centerMat = materials.center || new THREE.MeshStandardMaterial({ color: 0xffd700 });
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
    new THREE.SphereGeometry(0.25, 20, 20),
    centerMat
  );
  center.position.y = 3;
  group.add(center);

  const petalGeo = new THREE.CapsuleGeometry(0.03, 0.6, 4, 8);
  group.petals = [];

  for (let i = 0; i < 16; i++) {
    const petal = new THREE.Mesh(petalGeo, petalMat);
    const angle = i * (Math.PI * 2 / 16);
    petal.position.set(Math.sin(angle) * 0.45, 3, Math.cos(angle) * 0.45);
    petal.lookAt(center.position);
    petal.rotation.x += Math.PI / 10;
    group.add(petal);
    group.petals.push(petal);
  }

  return group;
}