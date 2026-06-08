// Ribbon.js
// ----------
// This module creates a decorative ribbon composed of loops, a center knot, and two hanging tails.
// The tails are attached via pivot groups so they can animate naturally as if swaying in the wind.
// The function returns both the complete ribbon object and references to the tail pivots for animation.

import * as THREE from 'https://cdn.jsdelivr.net/npm/three@latest/build/three.module.js';

export function createRibbon() {
  const ribbonGroup = new THREE.Group();   // Main container for the entire ribbon
  const bowGroup = new THREE.Group();      // Subgroup for positioning the bow itself

  // Material shared across all ribbon components
  const material = new THREE.MeshStandardMaterial({
    color: 0xff2e63,
    roughness: 0.5,
    metalness: 0.3,
    side: THREE.DoubleSide,
  });

  // 1. Ribbon wraps (multiple torus loops stacked vertically)
  const wraps = 3;
  const wrapSpacing = 0.05;
  for (let i = 0; i < wraps; i++) {
    const torus = new THREE.Mesh(
      new THREE.TorusGeometry(0.4, 0.025, 16, 100),
      material
    );
    torus.rotation.x = Math.PI / 2;
    torus.position.y = i * wrapSpacing - (wrapSpacing * (wraps - 1)) / 2;
    ribbonGroup.add(torus);
  }

  // 2. Center knot in front of the loops
  const knot = new THREE.Mesh(
    new THREE.BoxGeometry(0.15, 0.15, 0.05),
    material
  );
  knot.position.set(0, 0.1, 0.07);
  bowGroup.add(knot);

  // 3. Left loop – rounded, wide, slightly forward
  const leftCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.05, 0.1, 0.07),   // Start at knot
    new THREE.Vector3(-0.35, 0.25, 0.15),  // Up and out
    new THREE.Vector3(-0.45, 0.1, 0.25),   // Lower and deeper
    new THREE.Vector3(-0.2, -0.05, 0.15),  // Return inward
    new THREE.Vector3(-0.05, 0.1, 0.07)    // Back to start
  ]);
  const leftLoop = new THREE.Mesh(
    new THREE.TubeGeometry(leftCurve, 100, 0.07, 20, true),
    material
  );
  bowGroup.add(leftLoop);

  // 4. Right loop – mirrored version of the left
  const rightCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.05, 0.1, 0.07),
    new THREE.Vector3(0.35, 0.25, 0.15),
    new THREE.Vector3(0.45, 0.1, 0.25),
    new THREE.Vector3(0.2, -0.05, 0.15),
    new THREE.Vector3(0.05, 0.1, 0.07)
  ]);
  const rightLoop = new THREE.Mesh(
    new THREE.TubeGeometry(rightCurve, 100, 0.07, 20, true),
    material
  );
  bowGroup.add(rightLoop);

  // 5. Hanging tails – pivoted at top so they can swing like in wind
  const tailWidth = 0.06;
  const tailHeight = 0.35;
  const tailDepth = 0.01;

  // Left tail pivot group (pivot at top, tail geometry below)
  const leftTailPivot = new THREE.Object3D();
  leftTailPivot.position.set(-0.02, 0.025, 0.08); // Top of tail = pivot

  const leftTail = new THREE.Mesh(
    new THREE.BoxGeometry(tailWidth, tailHeight, tailDepth),
    material
  );
  leftTail.position.y = -tailHeight / 2; // Move geometry down from pivot
  leftTailPivot.add(leftTail);
  bowGroup.add(leftTailPivot);

  // Right tail pivot group
  const rightTailPivot = new THREE.Object3D();
  rightTailPivot.position.set(0.02, 0.025, 0.08);

  const rightTail = new THREE.Mesh(
    new THREE.BoxGeometry(tailWidth, tailHeight, tailDepth),
    material
  );
  rightTail.position.y = -tailHeight / 2;
  rightTailPivot.add(rightTail);
  bowGroup.add(rightTailPivot);

  // 6. Final placement and scaling
  bowGroup.position.z = 0.36;            // Push ribbon bow forward slightly
  ribbonGroup.add(bowGroup);
  ribbonGroup.position.y = 1.2;
  ribbonGroup.scale.set(1.5, 1.5, 1.5);

  // Return the ribbon group + tail pivot references for animation
  return {
    object: ribbonGroup,
    tails: {
      left: leftTailPivot,
      right: rightTailPivot
    }
  };
}
