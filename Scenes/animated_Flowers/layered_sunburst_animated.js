import * as THREE from 'https://cdn.jsdelivr.net/npm/three@latest/build/three.module.js';
import gsap from 'https://cdn.jsdelivr.net/npm/gsap@3.12.2/index.js';

export function createLayeredSunburstFlower(materials = {}) {
  const group = new THREE.Group();

  const petalMat = materials.petal || new THREE.MeshStandardMaterial({ color: 0xffffff, side: THREE.DoubleSide });
  const centerMat = materials.center || new THREE.MeshStandardMaterial({ color: 0x800080 });
  const stemMat = materials.stem || new THREE.MeshStandardMaterial({ color: 0x228833 });
  const leafMat = materials.leaf || new THREE.MeshStandardMaterial({ color: 0x3cb371 });


  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.05, 0.75, 0.05),
    new THREE.Vector3(0, 1.5, 0)
  ]);
  const stemGeometry = new THREE.TubeGeometry(stemCurve, 20, 0.05, 8, false);
  const stem = new THREE.Mesh(stemGeometry, stemMat);
  stem.scale.y = 0.001;
  group.add(stem);

 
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
  const petals = [];

  const outerCount = 6;
  for (let i = 0; i < outerCount; i++) {
    const angle = i * (Math.PI * 2 / outerCount);
    const petal = new THREE.Mesh(petalGeo, petalMat);
    petal.rotation.x = -Math.PI / 3.5;
    petal.scale.set(0.001, 0.001, 0.001);
    const wrapper = new THREE.Group();
    wrapper.add(petal);
    wrapper.rotation.y = angle;
    wrapper.position.y = 1.2;
    group.add(wrapper);
    petals.push(petal);
  }

  const innerCount = 6;
  for (let i = 0; i < innerCount; i++) {
    const angle = i * (Math.PI * 2 / innerCount) + Math.PI / innerCount;
    const petal = new THREE.Mesh(petalGeo, petalMat);
    petal.rotation.x = -Math.PI / 3.5;
    petal.scale.set(0.001, 0.001, 0.001);
    const wrapper = new THREE.Group();
    wrapper.add(petal);
    wrapper.rotation.y = angle;
    wrapper.position.y = 1.3;
    wrapper.scale.set(0.75, 0.75, 0.75);
    group.add(wrapper);
    petals.push(petal);
  }


  const center = new THREE.Mesh(new THREE.SphereGeometry(0.2, 32, 32), centerMat);
  center.position.y = 1.5;
  center.scale.set(0.001, 0.001, 0.001);
  group.add(center);

  //Leaves
  const leaves = [];
  const leafOffsets = [
    { x: -0.02, y: 0.4, z: 0.05 },
    { x: 0.02, y: 0.5, z: -0.05 },
    { x: 0.02, y: 0.7, z: 0.05 }
  ];
  for (let i = 0; i < leafOffsets.length; i++) {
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
    positions[i * 3 + 1] = 1.5 + Math.random() * 0.2;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 0.5;
  }
  pollenGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const pollenMaterial = new THREE.PointsMaterial({ color: 0xffe066, size: 0.02 });
  const pollenParticles = new THREE.Points(pollenGeometry, pollenMaterial);
  pollenParticles.visible = false;
  group.add(pollenParticles);

  
  const pivot = new THREE.Group();
  pivot.add(group);
  group.position.y = 0.001;

  // animation
  gsap.to(stem.scale, {
    y: 1,
    duration: 2,
    ease: 'power2.out',
    onComplete: () => {
      gsap.to(center.scale, {
        x: 1, y: 1, z: 1,
        duration: 1.5,
        ease: 'back.out(1.7)'
      });

      petals.forEach((petal, i) => {
        gsap.to(petal.scale, {
          x: 1, y: 1, z: 1,
          duration: 1.5,
          delay: 0.05 * i,
          ease: 'back.out(1.7)'
        });
      });

      leaves.forEach((leaf, i) => {
        gsap.to(leaf.scale, {
          x: 1, y: 1, z: 1,
          duration: 0.8,
          delay: 0.2,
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

      // move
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
