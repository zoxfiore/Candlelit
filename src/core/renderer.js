// The WebGL renderer: draws the 3D scene into a <canvas>.

import * as THREE from "three";
import { LOW, PIXEL_RATIO } from "./quality.js";
import { viewport } from "./viewport.js";

export function createRenderer(container) {
  const renderer = new THREE.WebGLRenderer({ antialias: !LOW, powerPreference: "high-performance" });
  renderer.setSize(viewport.width, viewport.height);
  renderer.setPixelRatio(PIXEL_RATIO); // more pixels are too slow for little gain (see core/quality.js)

  // real-time shadows (each light with castShadow = true renders a shadow map)
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = LOW ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap; // filtered = soft edges (cheaper on phones)

  // colour: tone mapping turns very bright light values into nice screen colours
  // AgX: a film-like curve, bright lights roll off softly instead of turning flat yellow/white
  renderer.toneMapping = THREE.AgXToneMapping;
  renderer.toneMappingExposure = 1.75;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  container.appendChild(renderer.domElement);
  return renderer;
}
