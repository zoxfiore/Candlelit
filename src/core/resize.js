// Keep the canvas and the camera correct when the window really changes size (rotation, resize).
// A phone's address bar sliding in and out is NOT a resize for us: see core/viewport.js.

import { onViewportChange } from "./viewport.js";
import { pixelRatio } from "./quality.js";

export function handleResize(renderer, camera) {
  onViewportChange(({ width, height }) => {
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
    renderer.setPixelRatio(pixelRatio());
  });
}
