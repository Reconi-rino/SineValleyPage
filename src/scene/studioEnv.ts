import * as THREE from 'three';

/**
 * Generates a Leica / Teenage Engineering-inspired monochrome Softbox Strip
 * studio environment map (HDR-like intensity values via MeshBasicMaterial > 1.0)
 * using PMREMGenerator.
 *
 * Designed specifically for:
 * - Razor-sharp specular sweeps along beveled anodized aluminum edges
 * - Deep velvet matte reflections on black PCB soldermask
 * - Controlled metallic gradients across ENIG immersion gold pads & RF shield
 */
export function createStudioSoftboxEnv(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x040507);

  // Dark matte studio enclosure walls to keep contrast deep
  const roomGeo = new THREE.BoxGeometry(28, 18, 28);
  const roomMat = new THREE.MeshBasicMaterial({
    color: 0x090b0f,
    side: THREE.BackSide,
  });
  const room = new THREE.Mesh(roomGeo, roomMat);
  envScene.add(room);

  const addStrip = (
    w: number,
    h: number,
    pos: [number, number, number],
    rot: [number, number, number],
    colorHex: number,
    intensity: number
  ) => {
    const geo = new THREE.PlaneGeometry(w, h);
    const col = new THREE.Color(colorHex).multiplyScalar(intensity);
    const mat = new THREE.MeshBasicMaterial({
      color: col,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.rotation.set(rot[0], rot[1], rot[2]);
    envScene.add(mesh);
  };

  // Primary overhead long linear softbox strip (sweeps crisp specular across chassis & PCB)
  addStrip(16, 1.8, [0, 8.2, -1.5], [Math.PI / 2, 0, 0.18], 0xffffff, 2.8);

  // Secondary parallel overhead cool diffuser strip
  addStrip(14, 1.1, [0, 8.1, 4.5], [Math.PI / 2, 0, -0.1], 0xdce6f7, 1.6);

  // Left crisp vertical rim strip (highlights aluminum chamfered bevels)
  addStrip(1.3, 10, [-11.5, 2.5, 2.5], [0, Math.PI / 2.2, 0], 0xeef3ff, 2.4);

  // Right low-angle warm grazing rim strip (brings out ENIG gold & Braun orange accents)
  addStrip(1.6, 9, [11.5, 1.8, -2.5], [0, -Math.PI / 2.3, 0], 0xffe4c4, 1.9);

  // Rear low backlight bar (silhouettes stompbox profile & knobs in Act 1)
  addStrip(14, 1.2, [0, 2.6, -12], [0, 0, 0], 0xf2f6ff, 2.6);

  // Subtle front soft fill so dark matte aluminum retains readable tonal shape
  addStrip(8, 2.4, [-2.5, 3.8, 12.2], [0, Math.PI, 0], 0x9aa6ba, 0.85);

  const renderTarget = pmrem.fromScene(envScene, 0.025);
  pmrem.dispose();

  return renderTarget.texture;
}
