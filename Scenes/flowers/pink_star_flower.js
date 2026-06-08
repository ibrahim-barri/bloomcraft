import * as THREE from 'https://cdn.jsdelivr.net/npm/three@latest/build/three.module.js';

export function createPinkStarFlower(materials = {}) {
  const group = new THREE.Group();

  const petalMat = materials.petal || new THREE.MeshStandardMaterial({ color: 0xffc1e3, side: THREE.DoubleSide });
  const centerMat = materials.center || new THREE.MeshStandardMaterial({ color: 0xffee33 });
  const stemMat = materials.stem || new THREE.MeshStandardMaterial({ color: 0x8b5a2b });

  const stemJoint = new THREE.Group();
  group.stemJoint = stemJoint;
  group.add(stemJoint);

  // الساق البني
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.12, 3),
    stemMat
  );
  stem.position.y = 1.5;
  stemJoint.add(stem);

  // المركز
  const center = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 16, 16),
    centerMat
  );
  center.position.y = 3;
  group.add(center);

  // بتلات منحنية (Cone مائل للخارج)
  const petalGeo = new THREE.ConeGeometry(0.15, 0.8, 12, 1, true);
  group.petals = [];

  for (let i = 0; i < 5; i++) {
    const petal = new THREE.Mesh(petalGeo, petalMat);
    const angle = i * (Math.PI * 2 / 5);
    petal.position.set(Math.sin(angle) * 0.35, 3, Math.cos(angle) * 0.35);
    petal.rotation.y = angle;
    petal.rotation.x = Math.PI / 2.8;
    group.add(petal);
    group.petals.push(petal);
  }

  return group;
}