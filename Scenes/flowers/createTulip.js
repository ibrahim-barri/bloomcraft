import * as THREE from 'https://cdn.jsdelivr.net/npm/three@latest/build/three.module.js';

export function createTulip(materials = {}) {
  const group = new THREE.Group();

  // المواد الافتراضية
  const petalMat = materials.petal || new THREE.MeshStandardMaterial({ color: 0xff3399, side: THREE.DoubleSide });
  const stemMat = materials.stem || new THREE.MeshStandardMaterial({ color: 0x228833 });
  const leafMat = materials.leaf || stemMat;

  // مفصل الساق
  const stemJoint = new THREE.Group();
  group.stemJoint = stemJoint;
  group.add(stemJoint);

  // الساق
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, 3),
    stemMat
  );
  stem.position.y = 1.5;
  stemJoint.add(stem);

  // شكل بتلة واقعية ناعمة
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.quadraticCurveTo(0.25, 1.1, 0, 1.7);
  shape.quadraticCurveTo(-0.25, 1.1, 0, 0);

  const extrudeSettings = {
    depth: 0.015,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.01,
    bevelSegments: 1,
    steps: 1
  };

  const petalGeo = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  group.petals = [];

  // 3 بتلات واقعية
  const angles = [0, Math.PI * 2 / 3, Math.PI * 4 / 3];
  for (let i = 0; i < 3; i++) {
    const petal = new THREE.Mesh(petalGeo, petalMat);
    petal.position.y = 3.05;
    petal.rotation.set(-Math.PI / 3.2, angles[i], 0);
    petal.scale.set(1.1, 1.0, 1.1);
    group.add(petal);
    group.petals.push(petal);
  }

  // ورقة جانبية منحنية
  const leaf = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.12, 0.6, 4, 8),
    leafMat
  );
  leaf.rotation.z = -Math.PI / 4;
  leaf.position.set(0.35, 1, 0.2);
  group.add(leaf);

  return group;
}