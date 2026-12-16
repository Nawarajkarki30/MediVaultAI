// frontend/src/components/explanation/Interactive3DBody.tsx
// MediVault AI — Screen 02: Interactive 3D Anatomical Body
//
// Renders a real, licensed anatomical reference body with co-registered organs:
//   Source: HuBMAP Human Reference Atlas (HRA) 3D Reference Object Library v1.2
//           (Visible Human Male: skin, liver, heart, left/right kidney)
//   License: Creative Commons Attribution 4.0 International (CC BY 4.0)
//   Modifications: materials replaced with translucent educational shading; no geometry edits.
// See frontend/public/models/ATTRIBUTION.md.
//
// Educational visualisation only — not a surgical, radiological or patient-specific reconstruction.

import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import {
  RotateCw,
  Plus,
  Minus,
  RotateCcw,
  Info,
  ShieldCheck,
  AlertTriangle,
  Loader2,
} from 'lucide-react';
import { OrganSystemId, OrganMetadata } from '../../types/explanation';
import { ORGAN_METADATA_MAP } from '../../data/demoExplanation';

interface Interactive3DBodyProps {
  highlightedOrganId: OrganSystemId;
  selectedOrganId: OrganSystemId;
  onSelectOrgan: (organId: OrganSystemId) => void;
  onOpenOrganDetails: (organId: OrganSystemId) => void;
  language: 'en' | 'ne';
  onErrorFallback?: (errorReason: string) => void;
  className?: string;
}

export interface ClickedBodyRegion {
  nameEn: string;
  nameNe: string;
  bonesEn: string;
  bonesNe: string;
  clinicalNoteEn: string;
  clinicalNoteNe: string;
  position: { x: number; y: number; z: number };
}

/**
 * Maps 3D coordinates on the Visible Human Male surface to anatomical bones & joints.
 * Allows patients to click anywhere on the body to understand local skeletal structure.
 */
export function detectBodyRegionFromCoords(x: number, y: number, z: number): ClickedBodyRegion {
  const isRight = x < 0; // Anatomical orientation (viewer left is patient right)
  const sideEn = isRight ? 'Right' : 'Left';
  const sideNe = isRight ? 'दायाँ' : 'बायाँ';

  if (y > 0.65) {
    return {
      nameEn: 'Head, Cranium & Brain',
      nameNe: 'टाउको, खप्पर तथा मस्तिष्क',
      bonesEn: 'Cranial Vault (Frontal/Parietal/Occipital), Mandible, Cervical Spine (C1–C7)',
      bonesNe: 'खप्परको हड्डी, चिउँडो, घाँटीको मेरुदण्ड (C1–C7)',
      clinicalNoteEn:
        'Cranial X-rays, Brain MRIs, and Head CTs evaluate skull integrity, cerebral hemispheres, fluid ventricles, and cervical alignment.',
      clinicalNoteNe:
        'खप्परको एक्सरे, मस्तिष्कको एमआरआई वा सीटी स्क्यानले टाउकोको हड्डी, मस्तिष्कको बनावट र नसाहरूको अवस्था जाँच गर्छ।',
      position: { x, y, z },
    };
  }

  if (y > 0.25 && Math.abs(x) >= 0.22) {
    return {
      nameEn: `${sideEn} Shoulder & Clavicle`,
      nameNe: `${sideNe} काँध तथा हँसलीको हड्डी`,
      bonesEn: 'Clavicle (Collarbone), Scapula (Shoulder blade), Acromion, Humerus Head',
      bonesNe: 'हँसलीको हड्डी, काँधको पाता, पाखुराको जोर्नी',
      clinicalNoteEn:
        'Shoulder X-rays assess collarbone fractures, joint dislocations, and rotator cuff impingement.',
      clinicalNoteNe:
        'काँधको एक्सरेले हँसली भाँचिएको, जोर्नी सरेको वा नसा च्यापिएको मूल्याङ्कन गर्छ।',
      position: { x, y, z },
    };
  }

  if (y <= 0.25 && y > -0.05 && Math.abs(x) >= 0.28) {
    return {
      nameEn: `${sideEn} Forearm & Elbow`,
      nameNe: `${sideNe} कुहिनो तथा पाखुरा (रेडियस/अल्ना)`,
      bonesEn: 'Radius (Thumb side), Ulna (Pinky side), Olecranon (Elbow)',
      bonesNe: 'रेडियस, अल्ना र कुहिनोको हड्डी',
      clinicalNoteEn:
        'Forearm X-rays commonly detect distal radius fractures (Colles fracture) and elbow dislocations.',
      clinicalNoteNe:
        'हातको एक्सरेले नाडी नजिकको हड्डी भाँचिएको (कलेज फ्र्याक्चर) र कुहिनोको अवस्था जाँच गर्छ।',
      position: { x, y, z },
    };
  }

  if (y <= -0.05 && Math.abs(x) >= 0.32) {
    return {
      nameEn: `${sideEn} Hand, Wrist & Fingers`,
      nameNe: `${sideNe} हत्केला, नाडी तथा औंलाहरू`,
      bonesEn:
        'Carpals (8 wrist bones, including Scaphoid), Metacarpals (5), Phalanges (14 finger bones)',
      bonesNe: 'नाडीका ८ वटा हड्डीहरू (स्काफोइड सहित), हत्केलाका ५ हड्डी, औंलाका १४ हड्डीहरू',
      clinicalNoteEn:
        'Wrist and hand X-rays evaluate scaphoid hairline fractures, boxer fractures, and finger joint sprains.',
      clinicalNoteNe:
        'नाडी र औंलाको एक्सरेले नाडीको भित्री हड्डी भाँचिएको र औंलाको जोर्नीको चोट पत्ता लगाउँछ।',
      position: { x, y, z },
    };
  }

  if (y > 0.25 && Math.abs(x) < 0.22) {
    return {
      nameEn: 'Thorax & Ribcage',
      nameNe: 'छाती तथा करङको हड्डी',
      bonesEn: 'Sternum (Breastbone), 12 pairs of Ribs, Thoracic Spine (T1–T12)',
      bonesNe: 'छातीको बीचको हड्डी, १२ जोडी करङहरू, ढाडको मेरुदण्ड (T1–T12)',
      clinicalNoteEn:
        'Chest X-rays check for rib fractures, flail chest, pneumothorax, and heart/lung silhouette health.',
      clinicalNoteNe:
        'छातीको एक्सरेले करङ भाँचिएको, फोक्सोमा हावा वा पानी जमेको र मुटुको आकार मूल्याङ्कन गर्छ।',
      position: { x, y, z },
    };
  }

  if (y > -0.15 && y <= 0.25 && Math.abs(x) < 0.22) {
    return {
      nameEn: 'Pelvis & Hip Girdle',
      nameNe: 'कम्मर तथा पेल्भिसको हड्डी',
      bonesEn: 'Ilium, Ischium, Pubic bones, Sacrum, Coccyx, Acetabulum (Hip socket)',
      bonesNe: 'इलियाक, प्युबिक हड्डी, स्याक्रम र हिप जोर्नीको खाल्डो',
      clinicalNoteEn:
        'Pelvic X-rays check for hip fractures, sacroiliac arthritis, and femoral neck alignment.',
      clinicalNoteNe: 'पेल्भिस एक्सरेले कम्मरको हड्डी भाँचिएको, हिप खिइएको र जोर्नीको दूरी हेर्छ।',
      position: { x, y, z },
    };
  }

  if (y > -0.55 && y <= -0.15) {
    return {
      nameEn: `${sideEn} Thigh & Femur`,
      nameNe: `${sideNe} तिघ्राको हड्डी (फिमर)`,
      bonesEn: 'Femur (Longest bone in human body), Greater & Lesser Trochanters',
      bonesNe: 'फिमर (मानव शरीरको सबैभन्दा लामो र बलियो हड्डी)',
      clinicalNoteEn:
        'Femoral radiographs check for shaft fractures, stress fractures, and hip bone mineral density.',
      clinicalNoteNe:
        'तिघ्राको एक्सरेले फिमर हड्डी भाँचिएको, अत्यधिक चापका कारण परेको चिरा र हड्डीको घनत्व मूल्याङ्कन गर्छ।',
      position: { x, y, z },
    };
  }

  if (y > -0.7 && y <= -0.55) {
    return {
      nameEn: `${sideEn} Knee Joint`,
      nameNe: `${sideNe} घुँडाको जोर्नी`,
      bonesEn: 'Patella (Kneecap), Femoral Condyles, Tibial Plateau, Fibular Head',
      bonesNe: 'घुँडाको बाटुलो हड्डी, जोर्नीको कार्टिलेज, टिबियाको माथिल्लो भाग',
      clinicalNoteEn:
        'Knee X-rays measure joint space narrowing (osteoarthritis), patellar fractures, and ligament avulsions.',
      clinicalNoteNe:
        'घुँडाको एक्सरेले बाटुलो हड्डी भाँचिएको, जोर्नीको दूरी घटेको (बाथ) र कार्टिलेजको अवस्था देखाउँछ।',
      position: { x, y, z },
    };
  }

  return {
    nameEn: `${sideEn} Lower Leg, Ankle & Foot`,
    nameNe: `${sideNe} पिँडुला, गोलीगाँठो तथा खुट्टाका हड्डीहरू`,
    bonesEn: 'Tibia (Shinbone), Fibula, Talus, Calcaneus (Heel bone), Metatarsals, Phalanges',
    bonesNe: 'टिबिया, फिबुला, गोलीगाँठो, कुर्कुच्चा, पैताला र खुट्टाका औंलाहरू',
    clinicalNoteEn:
      'Lower leg and ankle X-rays evaluate bimalleolar ankle fractures, shinbone stress fractures, and heel spurs.',
    clinicalNoteNe:
      'खुट्टाको एक्सरेले गोलीगाँठो भाँचिएको, पिँडुलाको हड्डीको चोट र कुर्कुच्चाको अवस्था देखाउँछ।',
    position: { x, y, z },
  };
}

const MODEL_BASE = '/models';
const BODY_MODEL = `${MODEL_BASE}/VH_M_Skin.glb`;

/** Organ models from the HRA library, all in the same body coordinate frame as the skin. */
const ORGAN_MODELS: Array<{ organId: OrganSystemId; url: string }> = [
  { organId: 'liver', url: `${MODEL_BASE}/VH_M_Liver.glb` },
  { organId: 'heart', url: `${MODEL_BASE}/VH_M_Heart.glb` },
  { organId: 'kidneys', url: `${MODEL_BASE}/VH_M_Kidney_L.glb` },
  { organId: 'kidneys', url: `${MODEL_BASE}/VH_M_Kidney_R.glb` },
  { organId: 'skeletal', url: `${MODEL_BASE}/VH_M_Pelvis.glb` },
  { organId: 'brain', url: `${MODEL_BASE}/Allen_M_Brain.glb` },
];

/** Organs and skeletal structures that have a real 3D reference mesh. Others are explained in text only. */
const MODELLED_ORGANS: ReadonlySet<OrganSystemId> = new Set([
  'liver',
  'heart',
  'kidneys',
  'skeletal',
  'brain',
]);

/** Camera framing: Torso & organ prominence matching the approved wireframe. */
function getCameraHome(isSmall: boolean): THREE.Vector3 {
  return isSmall ? new THREE.Vector3(0, 0.14, 2.3) : new THREE.Vector3(0, 0.14, 2.1);
}
const ZOOM_MIN = 0.9;
const ZOOM_MAX = 3.6;

/** Translucent "x-ray" body shell: Fresnel rim glow, faint interior. */
function createBodyShellMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uBase: { value: new THREE.Color(0x1d4ed8) },
      uRim: { value: new THREE.Color(0x7dd3fc) },
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vView = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uBase;
      uniform vec3 uRim;
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        float facing = abs(dot(normalize(vNormal), normalize(vView)));
        float rim = pow(1.0 - facing, 2.2);
        vec3 col = mix(uBase, uRim, rim);
        float alpha = 0.06 + 0.65 * rim;
        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
}

function createOrganMaterial(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0c4a6e,
    emissiveIntensity: 0.4,
    roughness: 0.45,
    metalness: 0.05,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
  });
}

function applyOrganStyle(
  material: THREE.MeshStandardMaterial,
  organId: OrganSystemId,
  selectedOrganId: OrganSystemId
) {
  const isSelected = organId === selectedOrganId;
  if (isSelected) {
    const hex = ORGAN_METADATA_MAP[organId]?.colorHighlight ?? '#f59e0b';
    material.color.set(hex);
    material.emissive.set(hex);
    material.emissiveIntensity = 0.55;
    material.opacity = 1;
    material.transparent = false;
    material.depthWrite = true;
  } else {
    material.color.set(0x38bdf8);
    material.emissive.set(0x0c4a6e);
    material.emissiveIntensity = 0.4;
    material.opacity = 0.28;
    material.transparent = true;
    material.depthWrite = false;
  }
  material.needsUpdate = true;
}

export const Interactive3DBody: React.FC<Interactive3DBodyProps> = ({
  highlightedOrganId,
  selectedOrganId,
  onSelectOrgan,
  onOpenOrganDetails,
  language,
  onErrorFallback,
  className = '',
}) => {
  const mountRef = useRef<HTMLDivElement>(null);

  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const bodyGroupRef = useRef<THREE.Group | null>(null);
  const organMaterialsRef = useRef<Map<OrganSystemId, THREE.MeshStandardMaterial>>(new Map());
  const beaconGroupRef = useRef<THREE.Group | null>(null);

  // Refs so the render loop / handlers read the latest values without rebuilding the scene.
  const autoRotateRef = useRef<boolean>(false);
  const selectedOrganRef = useRef<OrganSystemId>(selectedOrganId);
  const onSelectOrganRef = useRef(onSelectOrgan);
  const onErrorFallbackRef = useRef(onErrorFallback);

  const [isAutoRotating, setIsAutoRotating] = useState<boolean>(false);
  const [webGlAvailable, setWebGlAvailable] = useState<boolean>(true);
  const [loadingError, setLoadingError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Interactive anatomical click-anywhere pin state
  const [clickedRegion, setClickedRegion] = useState<ClickedBodyRegion | null>(null);
  const [isRegionModalOpen, setIsRegionModalOpen] = useState<boolean>(false);

  useEffect(() => {
    onSelectOrganRef.current = onSelectOrgan;
    onErrorFallbackRef.current = onErrorFallback;
  }, [onSelectOrgan, onErrorFallback]);

  useEffect(() => {
    autoRotateRef.current = isAutoRotating;
  }, [isAutoRotating]);

  // Restyle organs whenever the selection changes (no scene rebuild).
  useEffect(() => {
    selectedOrganRef.current = selectedOrganId;
    organMaterialsRef.current.forEach((mat, organId) =>
      applyOrganStyle(mat, organId, selectedOrganId)
    );
  }, [selectedOrganId]);

  const activeOrgan: OrganMetadata =
    ORGAN_METADATA_MAP[selectedOrganId] ||
    ORGAN_METADATA_MAP[highlightedOrganId] ||
    ORGAN_METADATA_MAP['liver'];
  const activeOrganModelled = MODELLED_ORGANS.has(activeOrgan.id);

  const checkWebGLSupport = useCallback((): boolean => {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
      return !!(window.WebGLRenderingContext && gl);
    } catch {
      return false;
    }
  }, []);

  // Build the scene once.
  useEffect(() => {
    if (!checkWebGLSupport()) {
      setWebGlAvailable(false);
      return;
    }

    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 400;
    const height = container.clientHeight || 520;
    const isSmallScreen = window.innerWidth < 640;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.05, 50);
    const homePos = getCameraHome(isSmallScreen);
    camera.position.copy(homePos);
    camera.lookAt(0, 0.14, 0);
    cameraRef.current = camera;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSmallScreen,
        alpha: true,
        powerPreference: 'default',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, isSmallScreen ? 1.5 : 2));
      renderer.setSize(width, height);
      renderer.setClearColor(0x000000, 0);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      container.appendChild(renderer.domElement);
    } catch (e: unknown) {
      setWebGlAvailable(false);
      setLoadingError((e as Error).message);
      onErrorFallbackRef.current?.((e as Error).message);
      return;
    }

    // Lighting: Key, Fill, and Rim lights for high-fidelity holographic depth
    scene.add(new THREE.AmbientLight(0xbfdbfe, 0.95));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.8);
    keyLight.position.set(1.5, 2.5, 3);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight(0x60a5fa, 0.9);
    fillLight.position.set(-2, -1, -2);
    scene.add(fillLight);
    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.2);
    rimLight.position.set(0, 1.5, -3);
    scene.add(rimLight);

    const bodyGroup = new THREE.Group();
    bodyGroupRef.current = bodyGroup;
    scene.add(bodyGroup);

    // Glowing 3D pinpoint marker for interactive click-to-inspect on the body
    const beaconGroup = new THREE.Group();
    beaconGroup.visible = false;
    beaconGroupRef.current = beaconGroup;

    const beaconSphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.022, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
    );
    beaconGroup.add(beaconSphere);

    const beaconRing = new THREE.Mesh(
      new THREE.RingGeometry(0.026, 0.046, 32),
      new THREE.MeshBasicMaterial({
        color: 0xf59e0b,
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide,
      })
    );
    beaconRing.rotation.x = -Math.PI / 2;
    beaconGroup.add(beaconRing);
    bodyGroup.add(beaconGroup);

    // Load models
    const loader = new GLTFLoader();
    const organMaterials = new Map<OrganSystemId, THREE.MeshStandardMaterial>();
    organMaterialsRef.current = organMaterials;
    let disposed = false;

    const loadBody = loader.loadAsync(BODY_MODEL).then((gltf) => {
      if (disposed) return;
      const shellMaterial = createBodyShellMaterial();
      gltf.scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.isMesh) {
          mesh.material = shellMaterial;
          mesh.renderOrder = 10;
          mesh.userData = { isBodyShell: true };
        }
      });
      bodyGroup.add(gltf.scene);
    });

    const loadOrgans = ORGAN_MODELS.map(({ organId, url }) =>
      loader
        .loadAsync(url)
        .then((gltf) => {
          if (disposed) return;
          let mat = organMaterials.get(organId);
          if (!mat) {
            mat = createOrganMaterial();
            organMaterials.set(organId, mat);
            applyOrganStyle(mat, organId, selectedOrganRef.current);
          }
          const organMat = mat;
          gltf.scene.traverse((obj) => {
            const mesh = obj as THREE.Mesh;
            if (mesh.isMesh) mesh.material = organMat;
          });
          gltf.scene.userData = { organId };
          bodyGroup.add(gltf.scene);
        })
        // A missing organ should not take down the whole viewer.
        .catch((err) => console.warn(`[Interactive3DBody] organ model failed: ${url}`, err))
    );

    Promise.all([loadBody, ...loadOrgans])
      .then(() => {
        if (!disposed) setIsLoading(false);
      })
      .catch((err: Error) => {
        if (disposed) return;
        setIsLoading(false);
        setLoadingError(err?.message || 'Failed to load anatomical model');
        onErrorFallbackRef.current?.(err?.message || 'model load failed');
      });

    // Click-to-select organs (ignores drags)
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const handlePointerUp = (event: PointerEvent) => {
      if (Math.hypot(event.clientX - downX, event.clientY - downY) > 5) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(bodyGroup.children, true);

      // 1. Primary check: Did user click an internal organ?
      for (const hit of hits) {
        let curr: THREE.Object3D | null = hit.object;
        while (curr && curr !== bodyGroup) {
          if (curr.userData?.organId) {
            setClickedRegion(null);
            if (beaconGroupRef.current) beaconGroupRef.current.visible = false;
            onSelectOrganRef.current(curr.userData.organId as OrganSystemId);
            return;
          }
          curr = curr.parent;
        }
      }

      // 2. Secondary check: Clicked anywhere on the 3D body surface (arms, hands, knees, ribs, head)
      const bodyHit = hits.find((h) => {
        let curr: THREE.Object3D | null = h.object;
        while (curr && curr !== bodyGroup) {
          if (curr.userData?.isBodyShell) return true;
          curr = curr.parent;
        }
        return false;
      });

      if (bodyHit && bodyGroupRef.current) {
        // Transform hit point into bodyGroup local coordinates
        const localPoint = bodyGroupRef.current.worldToLocal(bodyHit.point.clone());
        const region = detectBodyRegionFromCoords(localPoint.x, localPoint.y, localPoint.z);
        setClickedRegion(region);

        if (beaconGroupRef.current) {
          beaconGroupRef.current.position.copy(localPoint);
          beaconGroupRef.current.visible = true;
        }
      }
    };

    // Drag to orbit
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      downX = prevX = e.clientX;
      downY = prevY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging || !bodyGroupRef.current) return;
      const g = bodyGroupRef.current;
      g.rotation.y += (e.clientX - prevX) * 0.008;
      g.rotation.x = Math.max(-0.4, Math.min(0.4, g.rotation.x + (e.clientY - prevY) * 0.004));
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onPointerRelease = () => {
      isDragging = false;
    };

    const dom = renderer.domElement;
    dom.style.touchAction = 'pan-y';
    dom.addEventListener('pointerdown', onPointerDown);
    dom.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerRelease);

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      camera.position.z = Math.max(
        ZOOM_MIN,
        Math.min(ZOOM_MAX, camera.position.z + e.deltaY * 0.002)
      );
    };
    dom.addEventListener('wheel', onWheel, { passive: false });

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width: w, height: h } = entry.contentRect;
        if (w > 0 && h > 0) {
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        }
      }
    });
    resizeObserver.observe(container);

    const reducedMotionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    let frameId = 0;

    const animate = (time: number) => {
      frameId = requestAnimationFrame(animate);
      const reduced = !!reducedMotionQuery?.matches;

      if (!reduced && autoRotateRef.current) {
        bodyGroup.rotation.y += 0.005;
      }

      // Gentle emissive pulse on the selected organ
      const selMat = organMaterials.get(selectedOrganRef.current);
      if (selMat) {
        selMat.emissiveIntensity = reduced ? 0.55 : 0.5 + Math.sin(time * 0.003) * 0.15;
      }

      // Animate pulsing 3D click beacon if active
      if (beaconGroupRef.current?.visible && !reduced) {
        const ringChild = beaconGroupRef.current.children[1];
        if (ringChild) {
          const pulse = 1 + Math.sin(time * 0.008) * 0.25;
          ringChild.scale.set(pulse, pulse, pulse);
        }
      }

      renderer.render(scene, camera);
    };
    frameId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      dom.removeEventListener('pointerdown', onPointerDown);
      dom.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerRelease);
      dom.removeEventListener('wheel', onWheel);
      resizeObserver.disconnect();

      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.isMesh) {
          mesh.geometry?.dispose();
          const m = mesh.material;
          if (Array.isArray(m)) m.forEach((x) => x.dispose());
          else m?.dispose();
        }
      });
      organMaterials.clear();
      renderer.dispose();
      dom.parentElement?.removeChild(dom);
    };
  }, [checkWebGLSupport]);

  const handleToggleRotate = () => setIsAutoRotating((prev) => !prev);

  const handleZoomIn = () => {
    if (!cameraRef.current) return;
    cameraRef.current.position.z = Math.max(ZOOM_MIN, cameraRef.current.position.z - 0.35);
  };

  const handleZoomOut = () => {
    if (!cameraRef.current) return;
    cameraRef.current.position.z = Math.min(ZOOM_MAX, cameraRef.current.position.z + 0.35);
  };

  const handleReset = () => {
    if (!cameraRef.current || !bodyGroupRef.current) return;
    const isSmall = typeof window !== 'undefined' && window.innerWidth < 640;
    cameraRef.current.position.copy(getCameraHome(isSmall));
    cameraRef.current.lookAt(0, 0.14, 0);
    bodyGroupRef.current.rotation.set(0, 0, 0);
    bodyGroupRef.current.position.set(0, 0, 0);
    setIsAutoRotating(false);
    setClickedRegion(null);
    if (beaconGroupRef.current) beaconGroupRef.current.visible = false;
  };

  if (!webGlAvailable || loadingError) {
    return (
      <div
        className="w-full h-full min-h-[420px] rounded-3xl bg-slate-900 border border-slate-800 p-6 flex flex-col items-center justify-center text-center space-y-4"
        data-testid="3d-webgl-fallback"
      >
        <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
          <AlertTriangle className="w-7 h-7" />
        </div>
        <div className="space-y-1.5 max-w-sm">
          <h3 className="text-base font-bold text-white">
            {language === 'en' ? '3D Acceleration Unavailable' : '३D भिजुअलाइजेसन उपलब्ध छैन'}
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            {language === 'en'
              ? 'Your device does not support WebGL, or the anatomical model could not be loaded. The complete report explanation is fully available in List View.'
              : 'तपाईंको उपकरणले WebGL समर्थन गर्दैन वा मोडेल लोड हुन सकेन। सम्पूर्ण विवरण सूची मोडमा पूर्ण रूपमा उपलब्ध छ।'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onErrorFallback?.('User switched to List View')}
          className="px-4 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-xs font-semibold shadow-xs transition-colors focus:ring-2 focus:ring-brand-400"
        >
          {language === 'en' ? 'Switch to List View' : 'सूची मोडमा जानुहोस्'}
        </button>
      </div>
    );
  }

  return (
    <div
      className={`relative w-full h-full min-h-[460px] lg:min-h-[540px] rounded-3xl overflow-hidden bg-[radial-gradient(ellipse_at_center,_#13306b_0%,_#0b1a3d_45%,_#060d20_100%)] border border-slate-700/60 shadow-xl flex flex-col justify-between select-none ${className}`}
      data-testid="3d-body-viewport"
      aria-label="Interactive 3D Anatomical Body"
    >
      <div
        ref={mountRef}
        className="absolute inset-0 cursor-grab active:cursor-grabbing w-full h-full"
        role="region"
        aria-label="3D Anatomical Body Viewport"
      />

      {isLoading && (
        <div
          className="absolute inset-0 z-[5] flex flex-col items-center justify-center gap-2 text-sky-200 text-xs pointer-events-none"
          role="status"
          data-testid="3d-model-loading"
        >
          <Loader2 className="w-6 h-6 animate-spin text-sky-400" />
          <span>
            {language === 'en' ? 'Loading anatomical model…' : 'शरीररचना मोडेल लोड हुँदैछ…'}
          </span>
        </div>
      )}

      {/* Floating vertical controls */}
      <div
        className="absolute top-4 left-4 z-10 flex flex-col gap-2 bg-slate-900/80 backdrop-blur-md p-1.5 rounded-2xl border border-slate-700/70 shadow-lg"
        role="toolbar"
        aria-label="3D Viewport Controls"
      >
        <button
          type="button"
          onClick={handleToggleRotate}
          title={isAutoRotating ? 'Pause Rotation' : 'Auto Rotate'}
          aria-label={isAutoRotating ? 'Pause 3D rotation' : 'Start 3D auto rotation'}
          aria-pressed={isAutoRotating}
          className={`w-11 h-11 sm:w-10 sm:h-10 min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-xs font-semibold transition-all ${
            isAutoRotating
              ? 'bg-brand-500 text-white shadow-xs'
              : 'text-slate-300 hover:text-white hover:bg-slate-800'
          } focus:outline-hidden focus:ring-2 focus:ring-brand-400`}
        >
          <RotateCw className={`w-4 h-4 ${isAutoRotating ? 'animate-spin' : ''}`} />
        </button>

        <button
          type="button"
          onClick={handleZoomIn}
          title="Zoom In"
          aria-label="Zoom in on 3D anatomical model"
          className="w-11 h-11 sm:w-10 sm:h-10 min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-slate-300 hover:text-white hover:bg-slate-800 text-xs font-semibold transition-all focus:outline-hidden focus:ring-2 focus:ring-brand-400"
        >
          <Plus className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={handleZoomOut}
          title="Zoom Out"
          aria-label="Zoom out on 3D anatomical model"
          className="w-11 h-11 sm:w-10 sm:h-10 min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-slate-300 hover:text-white hover:bg-slate-800 text-xs font-semibold transition-all focus:outline-hidden focus:ring-2 focus:ring-brand-400"
        >
          <Minus className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={handleReset}
          title="Reset View"
          aria-label="Reset 3D camera to initial position"
          className="w-11 h-11 sm:w-10 sm:h-10 min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-slate-300 hover:text-white hover:bg-slate-800 text-xs font-semibold transition-all focus:outline-hidden focus:ring-2 focus:ring-brand-400"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Safety / provenance tag */}
      <div className="absolute top-4 right-4 z-10 hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900/80 backdrop-blur-md border border-slate-700/60 text-[11px] text-sky-300 shadow-md">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
        <span>{language === 'en' ? 'Educational Anatomical Guide' : 'शैक्षिक शरीररचना गाइड'}</span>
      </div>

      {/* Highlighted organ card / Clicked Body Region + attribution */}
      <div className="absolute bottom-4 left-4 right-4 z-10 pointer-events-auto space-y-1.5">
        {clickedRegion ? (
          <div className="bg-slate-900/95 backdrop-blur-md border border-amber-500/70 p-3 sm:p-3.5 rounded-2xl shadow-xl flex items-center justify-between gap-3 animate-in fade-in-50">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border border-amber-500/60 bg-amber-500/20 text-amber-400"
                aria-hidden="true"
              >
                <div className="w-3.5 h-3.5 rounded-full bg-amber-400 animate-pulse" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-wider font-semibold text-amber-400 flex items-center gap-1.5">
                  <span>{language === 'en' ? 'Selected Body Region' : 'छानिएको शारीरिक भाग'}</span>
                  <span className="text-slate-500">•</span>
                  <span className="text-slate-300 font-normal">
                    {language === 'en' ? 'Bones & Joints' : 'कंकाल तथा हाडजोर्नी'}
                  </span>
                </p>
                <h4 className="text-sm font-bold text-white truncate flex items-center gap-1.5">
                  <span>{language === 'en' ? clickedRegion.nameEn : clickedRegion.nameNe}</span>
                </h4>
                <p className="text-[11px] text-slate-300 truncate">
                  <span className="text-slate-400 font-medium">
                    {language === 'en' ? 'Bones: ' : 'हड्डीहरू: '}
                  </span>
                  {language === 'en' ? clickedRegion.bonesEn : clickedRegion.bonesNe}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setIsRegionModalOpen(true)}
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-amber-400 hover:text-white flex items-center justify-center shrink-0 transition-colors focus:ring-2 focus:ring-amber-400"
                title="View Bone & Joint Details"
                aria-label={`View bone details about ${clickedRegion.nameEn}`}
              >
                <Info className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setClickedRegion(null);
                  if (beaconGroupRef.current) beaconGroupRef.current.visible = false;
                }}
                className="text-[10px] font-semibold text-slate-400 hover:text-white px-2 py-1 rounded-lg hover:bg-slate-800 transition-colors"
                title="Clear Pin"
              >
                {language === 'en' ? 'Clear' : 'हटाउनुहोस्'}
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-slate-900/90 backdrop-blur-md border border-slate-700/80 p-3 sm:p-3.5 rounded-2xl shadow-xl flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border"
                style={{
                  backgroundColor: `${activeOrgan.colorHighlight}20`,
                  borderColor: `${activeOrgan.colorHighlight}60`,
                  color: activeOrgan.colorHighlight,
                }}
                aria-hidden="true"
              >
                <div
                  className="w-4 h-4 rounded-full"
                  style={{ backgroundColor: activeOrgan.colorHighlight }}
                />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-wider font-semibold text-sky-400 flex items-center gap-1">
                  <span>{language === 'en' ? 'Highlighted Organ' : 'चिन्हित अङ्ग'}</span>
                  {!activeOrganModelled && (
                    <>
                      <span className="text-slate-500">•</span>
                      <span className="text-slate-400 font-normal normal-case">
                        {language === 'en' ? 'not shown in 3D' : '३D मा देखाइएको छैन'}
                      </span>
                    </>
                  )}
                </p>
                <h4 className="text-sm font-bold text-white truncate flex items-center gap-1.5">
                  <span>{language === 'en' ? activeOrgan.nameEn : activeOrgan.nameNe}</span>
                  <span className="text-[11px] font-normal text-slate-400">
                    {language === 'en' ? '(related to this report)' : '(यस रिपोर्टसँग सम्बन्धित)'}
                  </span>
                </h4>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onOpenOrganDetails(activeOrgan.id)}
              className="w-11 h-11 sm:w-9 sm:h-9 min-w-[44px] min-h-[44px] rounded-full bg-slate-800 hover:bg-slate-700 text-sky-400 hover:text-white flex items-center justify-center shrink-0 transition-colors focus:ring-2 focus:ring-sky-400"
              title="View Organ Details"
              aria-label={`View details about ${activeOrgan.nameEn}`}
            >
              <Info className="w-4 h-4" />
            </button>
          </div>
        )}

        <p
          className="text-[9px] text-slate-500 text-center leading-tight"
          data-testid="3d-model-attribution"
        >
          3D model: Human Reference Atlas (HuBMAP), NLM Visible Human Male ·{' '}
          <a
            href="https://creativecommons.org/licenses/by/4.0/"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-slate-300"
          >
            CC BY 4.0
          </a>{' '}
          · materials modified · click anywhere on the body to inspect local bones & joints
        </p>
      </div>

      {/* Interactive Region Inspection Modal */}
      {isRegionModalOpen && clickedRegion && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md bg-slate-900 border border-slate-700/80 rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4 text-white">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold tracking-wider text-amber-400">
                  {language === 'en' ? 'Anatomical Bone Inspection' : 'शारीरिक हड्डी निरीक्षण'}
                </span>
                <h3 className="text-lg font-bold">
                  {language === 'en' ? clickedRegion.nameEn : clickedRegion.nameNe}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsRegionModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-800/80 border border-slate-700 space-y-1 text-xs">
              <p className="font-semibold text-sky-300">
                {language === 'en' ? 'Bones & Articulations' : 'हड्डी तथा जोर्नीहरू'}
              </p>
              <p className="text-slate-300 leading-relaxed">
                {language === 'en' ? clickedRegion.bonesEn : clickedRegion.bonesNe}
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-1 text-xs">
              <p className="font-semibold text-amber-400">
                {language === 'en'
                  ? 'Radiology & Fracture Evaluation'
                  : 'एक्सरे तथा फ्र्याक्चर मूल्याङ्कन'}
              </p>
              <p className="text-slate-300 leading-relaxed">
                {language === 'en' ? clickedRegion.clinicalNoteEn : clickedRegion.clinicalNoteNe}
              </p>
            </div>

            <p className="text-[11px] text-slate-400 leading-normal">
              {language === 'en'
                ? 'Educational anatomical map. If an X-ray or MRI is uploaded for this anatomical site, MediVault AI highlights findings and translates technical radiologist impression into plain language.'
                : 'शैक्षिक शरीररचना नक्सा। यदि यस भागको एक्सरे वा MRI रिपोर्ट अपलोड गरियो भने प्रणालीले रिपोर्टका मुख्य बुँदाहरूलाई सरल भाषामा व्याख्या गर्दछ।'}
            </p>

            <button
              type="button"
              onClick={() => setIsRegionModalOpen(false)}
              className="w-full py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 font-semibold text-xs text-white transition-colors"
            >
              {language === 'en' ? 'Close Inspection' : 'बन्द गर्नुहोस्'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
