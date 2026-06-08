import * as THREE from 'https://cdn.jsdelivr.net/npm/three@latest/build/three.module.js';

export function createSunflower(materials = {}) {
  const group = new THREE.Group();

  const petalMat = materials.petal || new THREE.MeshStandardMaterial({ color: '#fcd116' });
  const leafMat = materials.leaf || new THREE.MeshStandardMaterial({ color: '#339966' });
  const centerMat = materials.center || new THREE.MeshStandardMaterial({ color: '#654321' });
  const stemMat = materials.stem || new THREE.MeshStandardMaterial({ color: '#228833' });

  // مفصل الساق
  const stemJoint = new THREE.Group();

  // الساق
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, 3),
    stemMat
  );
  stem.position.y = 1.5;
  stemJoint.add(stem);
  group.add(stemJoint);

  // مركز الزهرة (قرص بني)
  const center = new THREE.Mesh(
    new THREE.CylinderGeometry(0.3, 0.3, 0.2, 32),
    centerMat
  );
  center.rotation.x = Math.PI / 2;
  center.position.y = 3;
  group.add(center);

  // بتلات موزعة دائريًا حول المركز
  const petalGeo = new THREE.CapsuleGeometry(0.07, 0.5, 4, 8);
  group.petals = [];
  for (let i = 0; i < 20; i++) {
    const petal = new THREE.Mesh(petalGeo, petalMat);
    const angle = i * (Math.PI * 2 / 20);
    petal.position.set(Math.sin(angle) * 0.45, 3, Math.cos(angle) * 0.45);
    petal.lookAt(0, 3, 0);
    group.add(petal);
    group.petals.push(petal);
  }

  // ورقة جانبية
  const leaf = new THREE.Mesh(
    new THREE.SphereGeometry(0.2, 12, 12, 0, Math.PI),
    leafMat
  );
  leaf.position.set(0.1, 1, 0.2);
  leaf.rotation.z = Math.PI / 2;
  group.add(leaf);

  // مرجع المفصل
  group.stemJoint = stemJoint;

  return group;
}
