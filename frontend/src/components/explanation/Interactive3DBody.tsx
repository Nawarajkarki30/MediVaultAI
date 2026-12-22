// frontend/src/components/explanation/Interactive3DBody.tsx
// MediVault AI — Screen 02: Botanical-Obsidian 3D Anatomical Atlas
//
// Renders a real, licensed anatomical reference body with co-registered organs:
//   Source: HuBMAP Human Reference Atlas (HRA) 3D Reference Object Library v1.2
//           (Visible Human Male: skin, liver, heart, left/right kidney, pelvis, brain)
//   License: Creative Commons Attribution 4.0 International (CC BY 4.0)
//   Modifications: materials replaced with calm translucent botanical shading; no geometry edits.
// See frontend/public/models/ATTRIBUTION.md.
//
// Educational visualization only — not a surgical, radiological, or patient-specific reconstruction.

import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import {
  RotateCw,
  Plus,
  Minus,
  RotateCcw,
  Info,
  AlertTriangle,
  Loader2,
  X,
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
 */
export function detectBodyRegionFromCoords(x: number, y: number, z: number): ClickedBodyRegion {
  const isRight = x < 0;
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

const ORGAN_MODELS: Array<{ organId: OrganSystemId; url: string }> = [
  { organId: 'liver', url: `${MODEL_BASE}/VH_M_Liver.glb` },
  { organId: 'heart', url: `${MODEL_BASE}/VH_M_Heart.glb` },
  { organId: 'kidneys', url: `${MODEL_BASE}/VH_M_Kidney_L.glb` },
  { organId: 'kidneys', url: `${MODEL_BASE}/VH_M_Kidney_R.glb` },
  { organId: 'skeletal', url: `${MODEL_BASE}/VH_M_Pelvis.glb` },
  { organId: 'brain', url: `${MODEL_BASE}/Allen_M_Brain.glb` },
];

const MODELLED_ORGANS: ReadonlySet<OrganSystemId> = new Set([
  'liver',
  'heart',
  'kidneys',
  'skeletal',
  'brain',
]);

/** Full head-to-mid-thigh framing with generous headroom above skull and clear room for bottom pill. */
function getCameraHome(isSmall: boolean): { y: number; z: number } {
  return isSmall ? { y: 0.21, z: 2.72 } : { y: 0.21, z: 2.5 };
}

/** Gentle organ camera focus targets so switching systems frames the highlighted anatomy cleanly. */
function getCameraTargetForOrgan(organId: OrganSystemId, isSmall: boolean): { y: number; z: number } {
  const home = getCameraHome(isSmall);
  switch (organId) {
    case 'brain':
      return { y: 0.56, z: isSmall ? 2.1 : 1.95 };
    case 'heart':
      return { y: 0.34, z: isSmall ? 2.45 : 2.25 };
    case 'liver':
      return { y: 0.22, z: isSmall ? 2.6 : 2.38 };
    case 'kidneys':
      return { y: 0.16, z: isSmall ? 2.55 : 2.35 };
    case 'skeletal':
      return { y: 0.02, z: isSmall ? 2.6 : 2.4 };
    default:
      return home;
  }
}

const ZOOM_MIN = 1.1;
const ZOOM_MAX = 3.6;

/** Calm editorial translucent botanical-ivory Fresnel shell. */
function createBodyShellMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uBase: { value: new THREE.Color(0x0b3d2b) },
      uRim: { value: new THREE.Color(0xd6ece0) },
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
        float rim = pow(1.0 - facing, 2.45);
        vec3 col = mix(uBase, uRim, rim);
        float alpha = 0.04 + 0.50 * rim;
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
    color: 0x5da883,
    emissive: 0x0b261b,
    emissiveIntensity: 0.18,
    roughness: 0.52,
    metalness: 0.04,
    transparent: true,
    opacity: 0.11,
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
    const hex = ORGAN_METADATA_MAP[organId]?.colorHighlight ?? '#e09a2b';
    material.color.set(hex);
    material.emissive.set(hex);
    material.emissiveIntensity = 0.46;
    material.opacity = 1;
    material.transparent = false;
    material.depthWrite = true;
  } else {
    material.color.set(0x5da883);
    material.emissive.set(0x0b261b);
    material.emissiveIntensity = 0.16;
    material.opacity = 0.11;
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
  const targetCameraRef = useRef<{ y: number; z: number }>(getCameraHome(false));

  const autoRotateRef = useRef<boolean>(false);
  const selectedOrganRef = useRef<OrganSystemId>(selectedOrganId);
  const onSelectOrganRef = useRef(onSelectOrgan);
  const onErrorFallbackRef = useRef(onErrorFallback);

  const [isAutoRotating, setIsAutoRotating] = useState<boolean>(false);
  const [webGlAvailable, setWebGlAvailable] = useState<boolean>(true);
  const [loadingError, setLoadingError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const [clickedRegion, setClickedRegion] = useState<ClickedBodyRegion | null>(null);
  const [isRegionModalOpen, setIsRegionModalOpen] = useState<boolean>(false);

  useEffect(() => {
    onSelectOrganRef.current = onSelectOrgan;
    onErrorFallbackRef.current = onErrorFallback;
  }, [onSelectOrgan, onErrorFallback]);

  useEffect(() => {
    autoRotateRef.current = isAutoRotating;
  }, [isAutoRotating]);

  // Restyle organs & smoothly guide camera focus when selected organ changes.
  useEffect(() => {
    selectedOrganRef.current = selectedOrganId;
    organMaterialsRef.current.forEach((mat, organId) =>
      applyOrganStyle(mat, organId, selectedOrganId)
    );
    const isSmall = typeof window !== 'undefined' && window.innerWidth < 640;
    targetCameraRef.current = getCameraTargetForOrgan(selectedOrganId, isSmall);
  }, [selectedOrganId]);

  const activeOrgan: OrganMetadata =
    ORGAN_METADATA_MAP[selectedOrganId] ||
    ORGAN_METADATA_MAP[highlightedOrganId] ||
    ORGAN_METADATA_MAP['liver'];
  const activeOrganModelled = MODELLED_ORGANS.has(activeOrgan.id);
  const isReportPrimaryOrgan = activeOrgan.id === highlightedOrganId;

  const checkWebGLSupport = useCallback((): boolean => {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
      return !!(window.WebGLRenderingContext && gl);
    } catch {
      return false;
    }
  }, []);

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

    const camera = new THREE.PerspectiveCamera(37, width / height, 0.05, 50);
    const initialTarget = getCameraTargetForOrgan(selectedOrganRef.current, isSmallScreen);
    targetCameraRef.current = initialTarget;
    camera.position.set(0, initialTarget.y, initialTarget.z);
    camera.lookAt(0, initialTarget.y, 0);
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

    // Calm editorial studio lighting (warm key + soft botanical fill + ivory-mint rim)
    scene.add(new THREE.AmbientLight(0xd8f3e5, 0.92));
    const keyLight = new THREE.DirectionalLight(0xfffaf2, 1.7);
    keyLight.position.set(1.6, 2.5, 3);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight(0x52b788, 0.78);
    fillLight.position.set(-2, -1, -2);
    scene.add(fillLight);
    const rimLight = new THREE.DirectionalLight(0xb7e4ce, 1.0);
    rimLight.position.set(0, 1.6, -3);
    scene.add(rimLight);

    const bodyGroup = new THREE.Group();
    bodyGroupRef.current = bodyGroup;
    scene.add(bodyGroup);

    // Warm golden pinpoint marker for click-anywhere bone inspection
    const beaconGroup = new THREE.Group();
    beaconGroup.visible = false;
    beaconGroupRef.current = beaconGroup;

    const beaconSphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.022, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xf5b942 })
    );
    beaconGroup.add(beaconSphere);

    const beaconRing = new THREE.Mesh(
      new THREE.RingGeometry(0.026, 0.046, 32),
      new THREE.MeshBasicMaterial({
        color: 0xe09a2b,
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide,
      })
    );
    beaconRing.rotation.x = -Math.PI / 2;
    beaconGroup.add(beaconRing);
    bodyGroup.add(beaconGroup);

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

      const bodyHit = hits.find((h) => {
        let curr: THREE.Object3D | null = h.object;
        while (curr && curr !== bodyGroup) {
          if (curr.userData?.isBodyShell) return true;
          curr = curr.parent;
        }
        return false;
      });

      if (bodyHit && bodyGroupRef.current) {
        const localPoint = bodyGroupRef.current.worldToLocal(bodyHit.point.clone());
        const region = detectBodyRegionFromCoords(localPoint.x, localPoint.y, localPoint.z);
        setClickedRegion(region);

        if (beaconGroupRef.current) {
          beaconGroupRef.current.position.copy(localPoint);
          beaconGroupRef.current.visible = true;
        }
      }
    };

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
      g.rotation.x = Math.max(-0.35, Math.min(0.35, g.rotation.x + (e.clientY - prevY) * 0.004));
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
      const nextZ = Math.max(
        ZOOM_MIN,
        Math.min(ZOOM_MAX, targetCameraRef.current.z + e.deltaY * 0.002)
      );
      targetCameraRef.current = { ...targetCameraRef.current, z: nextZ };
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

      // Smooth damped camera glide toward selected organ target
      const target = targetCameraRef.current;
      if (reduced) {
        camera.position.y = target.y;
        camera.position.z = target.z;
      } else {
        camera.position.y += (target.y - camera.position.y) * 0.08;
        camera.position.z += (target.z - camera.position.z) * 0.08;
      }
      camera.lookAt(0, camera.position.y, 0);

      if (!reduced && autoRotateRef.current) {
        bodyGroup.rotation.y += 0.0045;
      }

      const selMat = organMaterials.get(selectedOrganRef.current);
      if (selMat) {
        selMat.emissiveIntensity = reduced ? 0.48 : 0.45 + Math.sin(time * 0.0028) * 0.12;
      }

      if (beaconGroupRef.current?.visible && !reduced) {
        const ringChild = beaconGroupRef.current.children[1];
        if (ringChild) {
          const pulse = 1 + Math.sin(time * 0.007) * 0.22;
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
    targetCameraRef.current = {
      ...targetCameraRef.current,
      z: Math.max(ZOOM_MIN, targetCameraRef.current.z - 0.35),
    };
  };

  const handleZoomOut = () => {
    targetCameraRef.current = {
      ...targetCameraRef.current,
      z: Math.min(ZOOM_MAX, targetCameraRef.current.z + 0.35),
    };
  };

  const handleReset = () => {
    const isSmall = typeof window !== 'undefined' && window.innerWidth < 640;
    targetCameraRef.current = getCameraHome(isSmall);
    if (bodyGroupRef.current) {
      bodyGroupRef.current.rotation.set(0, 0, 0);
      bodyGroupRef.current.position.set(0, 0, 0);
    }
    setIsAutoRotating(false);
    setClickedRegion(null);
    if (beaconGroupRef.current) beaconGroupRef.current.visible = false;
  };

  if (!webGlAvailable || loadingError) {
    return (
      <div className={`p-1.5 rounded-[26px] bg-[#EFEFE9] border border-[#E0E5DF] ${className}`}>
        <div
          className="w-full h-full min-h-[380px] rounded-[20px] bg-[radial-gradient(ellipse_at_50%_40%,_#173429_0%,_#0D1F18_55%,_#07110D_100%)] p-6 flex flex-col items-center justify-center text-center space-y-4"
          data-testid="3d-webgl-fallback"
        >
          <div className="w-14 h-14 rounded-2xl bg-[#C9851A]/15 border border-[#C9851A]/35 flex items-center justify-center text-[#F2B75B]">
            <AlertTriangle className="w-7 h-7" />
          </div>
          <div className="space-y-1.5 max-w-sm">
            <h3 className="text-base font-semibold text-white">
              {language === 'en' ? '3D Acceleration Unavailable' : '३D भिजुअलाइजेसन उपलब्ध छैन'}
            </h3>
            <p className="text-xs text-[#B7CEC3] leading-relaxed">
              {language === 'en'
                ? 'Your device does not support WebGL, or the anatomical model could not be loaded. The complete plain-language explanation is available in List View.'
                : 'तपाईंको उपकरणले WebGL समर्थन गर्दैन वा मोडेल लोड हुन सकेन। सम्पूर्ण सरल व्याख्या सूची मोडमा उपलब्ध छ।'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onErrorFallback?.('User switched to List View')}
            className="px-4 py-2.5 rounded-full bg-[#075D30] hover:bg-[#054A26] text-white text-xs font-semibold transition-colors focus:ring-2 focus:ring-[#6EE7B7]"
          >
            {language === 'en' ? 'Switch to List View' : 'सूची मोडमा जानुहोस्'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`space-y-2 ${className}`}>
      {/* Tactile Double-Bezel Hero Frame (#EFEFE9 outer housing -> Botanical-Obsidian 3D Studio) */}
      <div className="p-1.5 rounded-[26px] bg-[#EFEFE9] border border-[#E0E5DF] shadow-[0_8px_24px_-14px_rgba(14,32,24,0.16)]">
        <div
          className="relative w-full h-[330px] sm:h-[430px] lg:h-[510px] rounded-[20px] overflow-hidden bg-[radial-gradient(ellipse_at_50%_40%,_#173429_0%,_#0D1F18_54%,_#07110D_100%)] flex flex-col justify-between select-none"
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
              className="absolute inset-0 z-[5] flex flex-col items-center justify-center gap-2 text-[#C8E6D6] text-xs pointer-events-none"
              role="status"
              data-testid="3d-model-loading"
            >
              <Loader2 className="w-5 h-5 animate-spin text-[#74C69D]" />
              <span>
                {language === 'en' ? 'Loading body atlas…' : 'शरीररचना नक्सा लोड हुँदैछ…'}
              </span>
            </div>
          )}

          {/* Slim Frosted Controls (Top-Left, Gallery Breathing Room) */}
          <div
            className="absolute top-3 left-3 z-10 flex flex-col gap-0.5 bg-[#091611]/55 backdrop-blur-md p-1 rounded-2xl border border-white/10"
            role="toolbar"
            aria-label="3D Viewport Controls"
          >
            <button
              type="button"
              onClick={handleToggleRotate}
              title={isAutoRotating ? 'Pause Rotation' : 'Auto Rotate'}
              aria-label={isAutoRotating ? 'Pause 3D rotation' : 'Start 3D auto rotation'}
              aria-pressed={isAutoRotating}
              className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors ${
                isAutoRotating
                  ? 'bg-[#075D30] text-white'
                  : 'text-[#C6DDD1] hover:text-white hover:bg-white/10'
              } focus:outline-hidden focus:ring-2 focus:ring-[#74C69D]`}
            >
              <RotateCw className={`w-3.5 h-3.5 ${isAutoRotating ? 'animate-spin' : ''}`} />
            </button>

            <button
              type="button"
              onClick={handleZoomIn}
              title="Zoom In"
              aria-label="Zoom in on 3D anatomical model"
              className="w-9 h-9 rounded-xl flex items-center justify-center text-[#C6DDD1] hover:text-white hover:bg-white/10 transition-colors focus:outline-hidden focus:ring-2 focus:ring-[#74C69D]"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={handleZoomOut}
              title="Zoom Out"
              aria-label="Zoom out on 3D anatomical model"
              className="w-9 h-9 rounded-xl flex items-center justify-center text-[#C6DDD1] hover:text-white hover:bg-white/10 transition-colors focus:outline-hidden focus:ring-2 focus:ring-[#74C69D]"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={handleReset}
              title="Reset View"
              aria-label="Reset 3D camera to initial position"
              className="w-9 h-9 rounded-xl flex items-center justify-center text-[#C6DDD1] hover:text-white hover:bg-white/10 transition-colors focus:outline-hidden focus:ring-2 focus:ring-[#74C69D]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Compact Bottom Floating Glass Focus Card */}
          <div className="absolute bottom-3.5 left-3.5 right-3.5 z-10 pointer-events-auto">
            {clickedRegion ? (
              <div className="bg-[#091712]/88 backdrop-blur-md border border-[#E09A2B]/50 px-3.5 py-2.5 rounded-2xl flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full bg-[#F5B942] shrink-0 animate-pulse"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#F2B75B]">
                      {language === 'en' ? 'Body Region · Bones & Joints' : 'शारीरिक भाग · हाडजोर्नी'}
                    </p>
                    <h4 className="text-xs sm:text-sm font-semibold text-white truncate">
                      {language === 'en' ? clickedRegion.nameEn : clickedRegion.nameNe}
                    </h4>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsRegionModalOpen(true)}
                    className="px-2.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-[#F7E7C8] text-[11px] font-semibold transition-colors"
                    title="View Bone & Joint Details"
                    aria-label={`View bone details about ${clickedRegion.nameEn}`}
                  >
                    {language === 'en' ? 'Details' : 'विवरण'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setClickedRegion(null);
                      if (beaconGroupRef.current) beaconGroupRef.current.visible = false;
                    }}
                    className="w-7 h-7 rounded-full text-[#A6BFB3] hover:text-white hover:bg-white/10 flex items-center justify-center transition-colors"
                    title="Clear Pin"
                    aria-label="Clear selected body region"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-[#091712]/84 backdrop-blur-md border border-white/12 px-3.5 py-2.5 rounded-2xl flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-3 h-3 rounded-full shrink-0 ring-2 ring-white/20"
                    style={{ backgroundColor: activeOrgan.colorHighlight }}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="text-[10px] font-medium text-[#9EC3B0] flex items-center gap-1.5">
                      <span>
                        {isReportPrimaryOrgan
                          ? language === 'en'
                            ? 'Focus of this report'
                            : 'यस रिपोर्टको मुख्य अङ्ग'
                          : language === 'en'
                            ? 'Inspecting body system'
                            : 'हेरिएको अङ्ग प्रणाली'}
                      </span>
                      {!activeOrganModelled && (
                        <>
                          <span>·</span>
                          <span className="text-[#88A898]">
                            {language === 'en' ? 'text guide' : 'पाठ विवरण'}
                          </span>
                        </>
                      )}
                    </p>
                    <h4 className="text-xs sm:text-sm font-semibold text-white truncate">
                      {language === 'en' ? activeOrgan.nameEn : activeOrgan.nameNe}
                    </h4>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenOrganDetails(activeOrgan.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-full bg-white/10 hover:bg-white/18 text-white text-xs font-medium shrink-0 transition-colors focus:outline-hidden focus:ring-2 focus:ring-[#74C69D]"
                  title="View Organ Details"
                  aria-label={`View details about ${activeOrgan.nameEn}`}
                >
                  <Info className="w-3.5 h-3.5 text-[#86EFAC]" />
                  <span>{language === 'en' ? 'About' : 'जानकारी'}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Clean Readable Attribution & Tap Hint Below the Frame (Never Collides with 3D Legs!) */}
      <p
        className="px-1 text-[11px] text-[#64737A] leading-relaxed"
        data-testid="3d-model-attribution"
      >
        {language === 'en'
          ? 'Tap anywhere on the body to inspect bones & joints · 3D atlas: Human Reference Atlas (HuBMAP), NLM '
          : 'हाडजोर्नी हेर्न शरीरको कुनै पनि भाग थिच्नुहोस् · ३D नक्सा: Human Reference Atlas (HuBMAP), NLM '}
        <a
          href="https://creativecommons.org/licenses/by/4.0/"
          target="_blank"
          rel="noopener noreferrer"
          className="underline decoration-[#CBD4CE] hover:text-[#075D30]"
        >
          CC BY 4.0
        </a>
      </p>

      {/* Unified Warm Bottom Sheet / Dialog for Clicked Bone Region */}
      {isRegionModalOpen && clickedRegion && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-[#1E2629]/45 backdrop-blur-xs animate-in fade-in duration-150"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl border border-[#E5E9E4] p-5 sm:p-6 shadow-2xl space-y-4 text-[#1E2629]">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-0.5">
                <p className="text-[11px] font-semibold text-[#C9851A]">
                  {language === 'en' ? 'Body Region Guide' : 'शारीरिक भागको जानकारी'}
                </p>
                <h3 className="text-lg font-semibold text-[#1E2629]">
                  {language === 'en' ? clickedRegion.nameEn : clickedRegion.nameNe}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsRegionModalOpen(false)}
                className="w-9 h-9 rounded-full bg-[#FAF9F5] hover:bg-[#EFEFE9] text-[#64737A] hover:text-[#1E2629] flex items-center justify-center transition-colors"
                aria-label="Close region details"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#FAF9F5] border border-[#E5E9E4] space-y-1 text-xs">
              <p className="font-semibold text-[#1E2629]">
                {language === 'en' ? 'Bones & Joints Here' : 'यहाँका हड्डी तथा जोर्नीहरू'}
              </p>
              <p className="text-[#4B5B62] leading-relaxed">
                {language === 'en' ? clickedRegion.bonesEn : clickedRegion.bonesNe}
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#F6F9F7] border border-[#DCE8E0] space-y-1 text-xs">
              <p className="font-semibold text-[#075D30]">
                {language === 'en' ? 'What Scans Check Here' : 'स्क्यान वा एक्सरेले यहाँ के हेर्छ'}
              </p>
              <p className="text-[#3E5248] leading-relaxed">
                {language === 'en' ? clickedRegion.clinicalNoteEn : clickedRegion.clinicalNoteNe}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsRegionModalOpen(false)}
              className="w-full py-2.5 rounded-full bg-[#075D30] hover:bg-[#054A26] font-semibold text-xs text-white transition-colors"
            >
              {language === 'en' ? 'Close' : 'बन्द गर्नुहोस्'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
