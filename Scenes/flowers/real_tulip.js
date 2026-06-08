import * as THREE from 'https://cdn.jsdelivr.net/npm/three@latest/build/three.module.js';

export function createRealTulip(materials = {}) {
  const group = new THREE.Group();

  const petalMat = materials.petal || new THREE.MeshStandardMaterial({ color: 0xf06292, side: THREE.DoubleSide });
  const stemMat = materials.stem || new THREE.MeshStandardMaterial({ color: 0x2e7d32 });
  const leafMat = materials.leaf || stemMat;

  const stemJoint = new THREE.Group();
  group.stemJoint = stemJoint;
  group.add(stemJoint);

  // ساق التوليب
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, 3),
    stemMat
  );
  stem.position.y = 1.5;
  stemJoint.add(stem);

  // شكل بتلة أهليلجي ناعم مفتوح من الأعلى
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.quadraticCurveTo(0.3, 1.1, 0, 1.7);  // صعود
  shape.quadraticCurveTo(-0.3, 1.1, 0, 0);  // نزول

  const extrudeSettings = {
    depth: 0.025,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.015,
    bevelSegments: 2,
    steps: 1
  };

  const petalGeo = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  group.petals = [];

  // بتلة 1: أمامية
  const p1 = new THREE.Mesh(petalGeo, petalMat);
  p1.position.y = 3;
  p1.rotation.set(-Math.PI / 2.5, 0, 0);
  p1.scale.set(1.4, 1.2, 1.4); // أكبر عرضًا وارتفاعًا
  group.add(p1); group.petals.push(p1);

  // بتلة 2: خلفية
  const p2 = new THREE.Mesh(petalGeo, petalMat);
  p2.position.y = 3;
  p2.rotation.set(-Math.PI / 2.5, Math.PI, 0);
  p2.scale.set(1.4, 1.2, 1.4); // أكبر عرضًا وارتفاعًا
  group.add(p2); group.petals.push(p2);

  // بتلة 3: يمين
  const p3 = new THREE.Mesh(petalGeo, petalMat);
  p3.position.y = 3;
  p3.rotation.set(-Math.PI / 2.5, Math.PI / 2, 0);
  p3.scale.set(1.4, 1.2, 1.4); // أكبر عرضًا وارتفاعًا
  group.add(p3); group.petals.push(p3);

  // بتلة 4: يسار
  const p4 = new THREE.Mesh(petalGeo, petalMat);
  p4.position.y = 3;
  p4.rotation.set(-Math.PI / 2.5, -Math.PI / 2, 0);
  p4.scale.set(1.4, 1.2, 1.4); // أكبر عرضًا وارتفاعًا
  group.add(p4); group.petals.push(p4);

  // ورقة جانبية
  const leaf = new THREE.Mesh(
    new THREE.CylinderGeometry(0.01, 0.04, 1.8, 12, 1, true),
    leafMat
  );
  leaf.position.set(0.25, 1, 0.2);
  leaf.rotation.z = -Math.PI / 3;
  group.add(leaf);

  return group;
}