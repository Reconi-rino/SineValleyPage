import * as THREE from 'three';
import { createStudioSoftboxEnv } from './studioEnv';
import { buildHardwareRig, type HardwareRig } from './hardwareModel';

export interface ProjectedAnchor {
  x: number;
  y: number;
  visible: boolean;
}

export interface AnchorScreenCoords {
  hardware: ProjectedAnchor;
  afe: ProjectedAnchor;
  ble: ProjectedAnchor;
  dsp: ProjectedAnchor;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export class GemFXExperience {
  public readonly renderer: THREE.WebGLRenderer;
  public readonly scene: THREE.Scene;
  public readonly camera: THREE.PerspectiveCamera;
  public readonly rig: HardwareRig;

  private canvas: HTMLCanvasElement;
  private targetScroll = 0;
  private currentScroll = 0;
  private mouseTarget = new THREE.Vector2(0, 0);
  private mouseCurrent = new THREE.Vector2(0, 0);
  private clock = new THREE.Clock();
  private audioEnergy = 0.25;
  private tempVec = new THREE.Vector3();
  private camPos = new THREE.Vector3();
  private camLook = new THREE.Vector3();

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x060709, 0.045);

    this.camera = new THREE.PerspectiveCamera(
      36,
      window.innerWidth / window.innerHeight,
      0.1,
      60
    );

    // Custom Pure Black-and-White Softbox Strip Studio HDRI
    const envMap = createStudioSoftboxEnv(this.renderer);
    this.scene.environment = envMap;

    // Minimal sculptural studio fill + warm micro rim accent (HDRI does 90% of work)
    const rimKey = new THREE.DirectionalLight(0xeef4ff, 1.35);
    rimKey.position.set(-4.5, 6.2, -3.8);
    this.scene.add(rimKey);

    const warmAccent = new THREE.DirectionalLight(0xffb470, 0.72);
    warmAccent.position.set(5.2, 3.0, 4.2);
    this.scene.add(warmAccent);

    const macroGlowLight = new THREE.PointLight(0xff6a1a, 0.0, 5.0);
    macroGlowLight.position.set(0, 0.75, 0.05);
    macroGlowLight.name = 'macroGlowLight';
    this.scene.add(macroGlowLight);

    // Build Procedural Beveled Hardware
    this.rig = buildHardwareRig();
    this.scene.add(this.rig.root);

    window.addEventListener('resize', this.handleResize);
    window.addEventListener('pointermove', this.handlePointerMove, { passive: true });
  }

  public setScrollProgress(p: number): void {
    this.targetScroll = clamp01(p);
  }

  public getSmoothedScroll(): number {
    return this.currentScroll;
  }

  public setAudioEnergy(energy: number): void {
    this.audioEnergy = clamp01(energy);
  }

  private handleResize = (): void => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private handlePointerMove = (e: PointerEvent): void => {
    this.mouseTarget.x = (e.clientX / window.innerWidth) * 2 - 1;
    this.mouseTarget.y = (e.clientY / window.innerHeight) * 2 - 1;
  };

  /**
   * Advances damping, drives all 4 Acts of 3D choreography, and renders frame.
   */
  public tick(): {
    scroll: number;
    cameraZ: number;
    anchors: AnchorScreenCoords;
  } {
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.getElapsedTime();

    // Silky damped scroll & mouse parallax
    this.currentScroll += (this.targetScroll - this.currentScroll) * Math.min(1, dt * 8.5);
    this.mouseCurrent.x += (this.mouseTarget.x - this.mouseCurrent.x) * Math.min(1, dt * 5.0);
    this.mouseCurrent.y += (this.mouseTarget.y - this.mouseCurrent.y) * Math.min(1, dt * 5.0);

    const p = this.currentScroll;

    // =========================================================
    // ACT WEIGHTS
    // Act 1: 0.00 - 0.20 (Exterior Industrial Freeze)
    // Act 2: 0.20 - 0.50 (Mechanical Exploded View + Wireframe Dissolve)
    // Act 3: 0.50 - 0.75 (DSP Macro Dive + Glowing Copper Traces + Flatten to Grid)
    // Act 4: 0.75 - 1.00 (Ecosystem Pullback & Handoff)
    // =========================================================
    const tExplode = smoothstep(0.18, 0.44, p);
    const tWireframeIn = smoothstep(0.24, 0.36, p);
    const tWireframeOut = 1.0 - smoothstep(0.42, 0.52, p);
    const tSolidFadeOut = 1.0 - smoothstep(0.22, 0.39, p);

    const tMacroDive = smoothstep(0.47, 0.62, p);
    const tTraceGlow = smoothstep(0.49, 0.59, p) * (1.0 - smoothstep(0.71, 0.80, p));
    const tFlatten = smoothstep(0.61, 0.75, p);
    const tGridShow = smoothstep(0.58, 0.70, p) * (1.0 - smoothstep(0.95, 1.0, p) * 0.35);
    const tEcoShift = smoothstep(0.75, 0.96, p);

    // 1. Hardware Subtle Parallax Tilt (strongest in Act 1 & 2, calms in Macro/Grid)
    const parallaxStrength = (1.0 - tMacroDive * 0.78);
    const baseTiltX = lerp(0.16, 0.04, tExplode);
    const baseRotY = lerp(-0.36, -0.14, tExplode) * (1.0 - tMacroDive);

    this.rig.root.rotation.x = baseTiltX + this.mouseCurrent.y * 0.075 * parallaxStrength;
    this.rig.root.rotation.y =
      baseRotY +
      this.mouseCurrent.x * 0.11 * parallaxStrength +
      Math.sin(elapsed * 0.45) * 0.015 * parallaxStrength;

    // Gentle vertical composition shift (hardware sits slightly higher in Act 1 so bottom-left title breathes)
    this.rig.root.position.y = lerp(0.32, 0.02, tExplode) - tEcoShift * 0.22;
    this.rig.root.position.x = lerp(0.55, 0.0, smoothstep(0.08, 0.28, p));

    // 2. Act 2: Exploded Z/Y Lift of Top Enclosure, Knobs, Footswitch & Fasteners
    const liftFasteners = Math.pow(tExplode, 0.85) * 3.1;
    const liftKnobs = Math.pow(tExplode, 0.95) * 2.55;
    const liftFootswitch = Math.pow(tExplode, 0.98) * 2.35;
    const liftShell = Math.pow(tExplode, 1.08) * 1.95;

    this.rig.fastenersGroup.position.y = liftFasteners;
    this.rig.knobsGroup.position.y = liftKnobs;
    this.rig.footswitchGroup.position.y = liftFootswitch;
    this.rig.topShellGroup.position.y = liftShell;

    // Smoothly turn top enclosure/knobs solid -> translucent wireframe -> fade out
    const solidOpacity = tSolidFadeOut;
    for (const mat of this.rig.topSolidMaterials) {
      mat.opacity = solidOpacity;
      mat.depthWrite = solidOpacity > 0.6;
    }
    const wireOpacity = tWireframeIn * tWireframeOut * 0.42;
    for (const wMat of this.rig.topWireframeMaterials) {
      wMat.opacity = wireOpacity;
    }

    const showTop = solidOpacity > 0.01 || wireOpacity > 0.01;
    this.rig.topShellGroup.visible = showTop;
    this.rig.knobsGroup.visible = showTop;
    this.rig.footswitchGroup.visible = showTop;
    this.rig.fastenersGroup.visible = showTop;

    // Subtle pulsing status LED in Act 1
    this.rig.statusLedMat.emissiveIntensity = 1.6 + Math.sin(elapsed * 2.8) * 0.45 + this.audioEnergy * 1.4;

    // 3. Act 3: Copper Traces Illuminate, PCB Flattens & Retreats Into Engineering Grid
    for (const sm of this.rig.traceShaderMaterials) {
      sm.uniforms.uTime.value = elapsed;
      sm.uniforms.uIntensity.value = tTraceGlow;
      sm.uniforms.uAudioEnergy.value = this.audioEnergy;
    }

    const macroGlowLight = this.scene.getObjectByName('macroGlowLight') as THREE.PointLight | undefined;
    if (macroGlowLight) {
      macroGlowLight.intensity = tTraceGlow * (1.45 + this.audioEnergy * 1.25);
    }

    // Flatten physical PCB & bottom tray as circuit morphs into floating DSP chain
    const pcbScaleY = lerp(1.0, 0.04, tFlatten);
    const pcbOpacity = 1.0 - smoothstep(0.64, 0.77, p);
    this.rig.pcbGroup.scale.set(1, pcbScaleY, 1);
    this.rig.bottomTray.scale.set(1, pcbScaleY, 1);
    this.rig.bottomTray.position.y = -tExplode * 0.36;

    for (const pMat of this.rig.pcbFadeMaterials) {
      pMat.opacity = pcbOpacity;
      pMat.depthWrite = pcbOpacity > 0.55;
    }
    this.rig.pcbGroup.visible = pcbOpacity > 0.01 || tTraceGlow > 0.01;
    this.rig.bottomTray.visible = pcbOpacity > 0.01;

    // Engineering coordinate grid materializes underneath
    this.rig.gridMaterial.uniforms.uOpacity.value = tGridShow;
    this.rig.gridMaterial.uniforms.uTime.value = elapsed;

    // 4. Camera 4-Act Cinematic Trajectory
    // Act 1: Sleek 3/4 Hero product angle (Exterior — commanding studio presence)
    const cam1 = new THREE.Vector3(1.85, 3.15, 4.95);
    const look1 = new THREE.Vector3(0.2, 0.12, 0.1);

    // Act 2: Higher crisp axonometric inspection angle (Exploded View)
    const cam2 = new THREE.Vector3(1.55, 4.95, 4.95);
    const look2 = new THREE.Vector3(0.0, 0.35, 0.0);

    // Act 3: Dramatic macro dive straight over DSP chip & glowing traces
    const cam3 = new THREE.Vector3(0.0, 2.55, 1.38);
    const look3 = new THREE.Vector3(0.0, 0.08, 0.02);

    // Act 4: Calm architectural overview over dark engineering grid for Ecosystem handoff
    const cam4 = new THREE.Vector3(0.0, 4.8, 5.4);
    const look4 = new THREE.Vector3(0.0, -0.35, 0.0);

    const w12 = smoothstep(0.14, 0.42, p);
    const w23 = smoothstep(0.46, 0.64, p);
    const w34 = smoothstep(0.70, 0.90, p);

    this.camPos.copy(cam1).lerp(cam2, w12).lerp(cam3, w23).lerp(cam4, w34);
    this.camLook.copy(look1).lerp(look2, w12).lerp(look3, w23).lerp(look4, w34);

    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camLook);

    this.renderer.render(this.scene, this.camera);

    // 5. Project 3D Hardware Anchors for Act 2 Silkscreen Callouts
    const project = (obj: THREE.Object3D): ProjectedAnchor => {
      obj.getWorldPosition(this.tempVec);
      this.tempVec.project(this.camera);
      const visible = this.tempVec.z >= -1 && this.tempVec.z <= 1;
      return {
        x: (this.tempVec.x * 0.5 + 0.5) * window.innerWidth,
        y: (-this.tempVec.y * 0.5 + 0.5) * window.innerHeight,
        visible,
      };
    };

    return {
      scroll: p,
      cameraZ: this.camera.position.z,
      anchors: {
        hardware: project(this.rig.anchors.hardware),
        afe: project(this.rig.anchors.afe),
        ble: project(this.rig.anchors.ble),
        dsp: project(this.rig.anchors.dsp),
      },
    };
  }
}
