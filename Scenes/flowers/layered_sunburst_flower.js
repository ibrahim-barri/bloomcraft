import * as THREE from 'https://cdn.jsdelivr.net/npm/three@latest/build/three.module.js';

export function createLayeredSunburstFlower(materials = {}) {
  const group = new THREE.Group();

  const petalMat = materials.petal || new THREE.MeshStandardMaterial({ color: 0xffffff, side: THREE.DoubleSide });
  const centerMat = materials.center || new THREE.MeshStandardMaterial({ color: 0x800080 });
  const stemMat = materials.stem || new THREE.MeshStandardMaterial({ color: 0x228833 });

  // شكل بتلة ناعمة منحنية للأعلى
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.quadraticCurveTo(0.3, 0.7, 0, 1.4);
  shape.quadraticCurveTo(-0.3, 0.7, 0, 0);

  const extrudeSettings = {
    depth: 0.02,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.008,
    bevelSegments: 1,
    steps: 1
  };

  const petalGeo = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  group.petals = [];

  const outerCount = 6;
  const innerCount = 6;

  // الطبقة الخارجية
  for (let i = 0; i < outerCount; i++) {
    const angle = i * (Math.PI * 2 / outerCount);
    const petal = new THREE.Mesh(petalGeo, petalMat);
    petal.rotation.x = -Math.PI / 3.5;

    const wrapper = new THREE.Group();
    wrapper.add(petal);
    wrapper.rotation.y = angle;
    wrapper.position.y = 2.7;
    group.add(wrapper);
    group.petals.push(petal);
  }

  // الطبقة الداخلية (بتلات أصغر وموزعة بين الخارجية)
  for (let i = 0; i < innerCount; i++) {
    const angle = i * (Math.PI * 2 / innerCount) + Math.PI / innerCount;
    const petal = new THREE.Mesh(petalGeo, petalMat);
    petal.scale.set(0.75, 0.75, 0.75);
    petal.rotation.x = -Math.PI / 3;

    const wrapper = new THREE.Group();
    wrapper.add(petal);
    wrapper.rotation.y = angle;
    wrapper.position.y = 2.9;
    group.add(wrapper);
    group.petals.push(petal);
  }

  // مركز الزهرة
  const center = new THREE.Mesh(
    new THREE.SphereGeometry(0.2, 32, 32),
    centerMat
  );
  center.position.y = 3;
  group.add(center);

  // الساق
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, 3),
    stemMat
  );
  stem.position.y = 1.5;
  group.add(stem);

  return group;
}