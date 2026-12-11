import { Suspense, createRef, useEffect, useMemo, useRef, useState } from "react";
import type { MutableRefObject, ReactNode, RefObject } from "react";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { Environment, Lightformer, MeshReflectorMaterial, RoundedBox } from "@react-three/drei";
import { BackSide, SRGBColorSpace, TextureLoader, Vector3 } from "three";
import type { Group, Mesh, MeshStandardMaterial, PointLight } from "three";

import type { Plan, PlanId } from "@/site-config";
import { FLIP } from "./plans";
import type { Billing } from "./plans";

/*
 * Segundo beat 3D: tres losas de vidrio ahumado con marco de aluminio que
 * suben desde un piso de piedra negra cuando la sección entra en pantalla (una
 * animación con tiempo propio, no atada al scroll), con reflejo y tilt con el
 * mouse. Al cambiar mensual/anual cada losa da media vuelta y vuelve. El contenido de cada losa es HTML real del árbol principal: en cada
 * frame proyectamos las cuatro esquinas de la losa y le aplicamos a la tarjeta
 * la homografía (matrix3d) que la apoya exacto sobre el vidrio.
 */

const FLOOR_Y = -3.3;
const SLAB_W = 3.4;
const SLAB_H = 6.4;
const CARD_W = 340;
const CARD_H = 640;
const LAYOUT = [
  { x: -4, rotY: 0.22, z: 0, scale: 1, order: 1 },
  { x: 0, rotY: 0, z: 0.55, scale: 1.08, order: 0 },
  { x: 4, rotY: -0.22, z: 0, scale: 1, order: 2 },
];

const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4);
const easeInCubic = (t: number) => t * t * t;
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

/** Panorama del estudio (Higgsfield) para los reflejos del vidrio y el aluminio. */
const STUDIO_PANORAMA = "/assets/world/studio-panorama.jpg";
const RISE = { duration: 1.35, stagger: 0.14, trigger: 0.38 };

/** Ángulo del giro de una losa (radianes) según el tiempo desde el cambio de plan. */
function flipAngle(elapsed: number) {
  if (elapsed < 0) return 0;
  if (elapsed < FLIP.half) return easeInCubic(elapsed / FLIP.half) * (Math.PI / 2);
  const t = (elapsed - FLIP.half) / FLIP.enter;
  if (t >= 1) return 0;
  return -(1 - easeOutCubic(t)) * (Math.PI / 2);
}

/* ── Homografía rectángulo → cuadrilátero, como matrix3d de CSS ───────── */
type M3 = number[];
const adj = (m: M3): M3 => [
  m[4] * m[8] - m[5] * m[7], m[2] * m[7] - m[1] * m[8], m[1] * m[5] - m[2] * m[4],
  m[5] * m[6] - m[3] * m[8], m[0] * m[8] - m[2] * m[6], m[2] * m[3] - m[0] * m[5],
  m[3] * m[7] - m[4] * m[6], m[1] * m[6] - m[0] * m[7], m[0] * m[4] - m[1] * m[3],
];
const mulMM = (a: M3, b: M3): M3 => {
  const c: M3 = [];
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      let sum = 0;
      for (let k = 0; k < 3; k++) sum += a[3 * i + k] * b[3 * k + j];
      c[3 * i + j] = sum;
    }
  }
  return c;
};
const mulMV = (m: M3, v: number[]) => [
  m[0] * v[0] + m[1] * v[1] + m[2] * v[2],
  m[3] * v[0] + m[4] * v[1] + m[5] * v[2],
  m[6] * v[0] + m[7] * v[1] + m[8] * v[2],
];
const basis = (p: number[]): M3 => {
  const m = [p[0], p[2], p[4], p[1], p[3], p[5], 1, 1, 1];
  const v = mulMV(adj(m), [p[6], p[7], 1]);
  return mulMM(m, [v[0], 0, 0, 0, v[1], 0, 0, 0, v[2]]);
};
const SRC = basis([0, 0, CARD_W, 0, 0, CARD_H, CARD_W, CARD_H]);
const SRC_ADJ = adj(SRC);

function cssHomography(dst: number[]) {
  const t = mulMM(basis(dst), SRC_ADJ);
  const k = t[8];
  const n = t.map((value) => value / k);
  return `matrix3d(${n[0]},${n[3]},0,${n[6]},${n[1]},${n[4]},0,${n[7]},0,0,1,0,${n[2]},${n[5]},0,${n[8]})`;
}

interface Props {
  billing: Billing;
  plans: Plan[];
  recommended: PlanId;
  renderCard: (plan: Plan, index: number) => ReactNode;
}

export default function PlansCanvas({ billing, plans, recommended, renderCard }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const riseAt = useRef<number | null>(null);
  const flipAt = useRef(-1e9);
  const lastBilling = useRef(billing);
  const pointer = useRef({ x: 0, y: 0 });
  const hovered = useRef<number | null>(null);
  const [visible, setVisible] = useState(false);
  const cardRefs = useMemo(() => plans.map(() => createRef<HTMLDivElement>()), [plans]);

  useEffect(() => {
    if (billing === lastBilling.current) return;
    lastBilling.current = billing;
    flipAt.current = performance.now();
  }, [billing]);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    // Las losas suben solas cuando se ve buena parte del escenario; si volvés
    // arriba hasta que el escenario sale de pantalla, la próxima vez suben de nuevo.
    const onScroll = () => {
      const rect = wrap.getBoundingClientRect();
      const vh = window.innerHeight;
      const seen = (vh - rect.top) / vh;
      if (riseAt.current === null && seen > RISE.trigger && rect.bottom > 0) riseAt.current = performance.now();
      else if (riseAt.current !== null && rect.top > vh) riseAt.current = null;
    };
    const onMove = (event: PointerEvent) => {
      const rect = wrap.getBoundingClientRect();
      pointer.current.x = clamp(((event.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
      pointer.current.y = clamp(((event.clientY - rect.top) / rect.height) * 2 - 1, -1, 1);
    };
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: "200px 0px" });
    observer.observe(wrap);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <div className="ma-plans__canvas" ref={wrapRef}>
      <Canvas
        camera={{ fov: 32, position: [0, 0.6, 15] }}
        dpr={[1, 1.75]}
        frameloop={visible ? "always" : "never"}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
      >
        <CameraRig />
        <fog args={["#050505", 15, 32]} attach="fog" />
        <ambientLight intensity={0.18} />
        <Suspense
          fallback={
            <Environment frames={1} resolution={256}>
              <StudioFormers />
            </Environment>
          }
        >
          <StudioEnvironment />
        </Suspense>
        {plans.map((plan, index) => (
          <Slab
            card={cardRefs[index]}
            featured={Boolean(plan.badge)}
            flipAt={flipAt}
            hovered={hovered}
            index={index}
            key={plan.id}
            pointer={pointer}
            recommended={plan.id === recommended}
            riseAt={riseAt}
          />
        ))}
        <mesh position={[0, FLOOR_Y, 0]} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[60, 40]} />
          <MeshReflectorMaterial
            blur={[420, 120]}
            color="#0a0a0a"
            depthScale={1.1}
            maxDepthThreshold={1.4}
            metalness={0.55}
            minDepthThreshold={0.4}
            mixBlur={1}
            mixStrength={26}
            resolution={1024}
            roughness={0.92}
          />
        </mesh>
      </Canvas>
      <div className="ma-plans__overlay" role="list">
        {plans.map((plan, index) => (
          <div
            className="ma-slab"
            data-placed="false"
            key={plan.id}
            onBlurCapture={() => {
              if (hovered.current === index) hovered.current = null;
            }}
            onFocusCapture={() => {
              hovered.current = index;
            }}
            onPointerEnter={() => {
              hovered.current = index;
            }}
            onPointerLeave={() => {
              if (hovered.current === index) hovered.current = null;
            }}
            ref={cardRefs[index]}
            role="listitem"
          >
            {renderCard(plan, index)}
          </div>
        ))}
      </div>
    </div>
  );
}

function StudioFormers() {
  return (
    <>
      <Lightformer color="#FFC53D" form="rect" intensity={2.2} position={[0, 6, -1]} rotation-x={Math.PI / 2} scale={[14, 0.6, 1]} />
      <Lightformer color="#ffffff" form="rect" intensity={1.3} position={[-7, 2, 4]} rotation-y={Math.PI / 2} scale={[4, 9, 1]} />
      <Lightformer color="#ffffff" form="rect" intensity={0.8} position={[7, 1, 3]} rotation-y={-Math.PI / 2} scale={[3, 7, 1]} />
      <Lightformer color="#ffffff" form="rect" intensity={0.35} position={[-3, 4, 8]} rotation={[-0.4, -0.3, 0.6]} scale={[1.2, 12, 1]} />
    </>
  );
}

/** El panorama del estudio envuelve la escena de reflejos; las tiras de luz quedan encima. */
function StudioEnvironment() {
  const source = useLoader(TextureLoader, STUDIO_PANORAMA);
  const map = useMemo(() => {
    const texture = source.clone();
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 4;
    texture.needsUpdate = true;
    return texture;
  }, [source]);
  return (
    <Environment frames={1} resolution={512}>
      <mesh rotation-y={Math.PI}>
        <sphereGeometry args={[40, 64, 32]} />
        <meshBasicMaterial color="#b4b0aa" map={map} side={BackSide} toneMapped={false} />
      </mesh>
      <StudioFormers />
    </Environment>
  );
}

function CameraRig() {
  const { camera, size } = useThree();
  useEffect(() => {
    const aspect = size.width / Math.max(size.height, 1);
    const halfWidth = 6.6;
    const tan = Math.tan(((32 / 2) * Math.PI) / 180);
    camera.position.z = Math.max(15, halfWidth / (tan * aspect));
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }, [camera, size]);
  return null;
}

const CORNERS = [
  [-SLAB_W / 2, SLAB_H / 2],
  [SLAB_W / 2, SLAB_H / 2],
  [-SLAB_W / 2, -SLAB_H / 2],
  [SLAB_W / 2, -SLAB_H / 2],
];

function Slab({
  index,
  featured,
  recommended,
  riseAt,
  flipAt,
  pointer,
  hovered,
  card,
}: {
  index: number;
  featured: boolean;
  recommended: boolean;
  riseAt: MutableRefObject<number | null>;
  flipAt: MutableRefObject<number>;
  pointer: MutableRefObject<{ x: number; y: number }>;
  hovered: MutableRefObject<number | null>;
  card: RefObject<HTMLDivElement | null>;
}) {
  const layout = LAYOUT[index] ?? LAYOUT[0];
  const group = useRef<Group>(null);
  const flip = useRef<Group>(null);
  const light = useRef<PointLight>(null);
  const rim = useRef<Mesh>(null);
  const rimMaterial = useRef<MeshStandardMaterial>(null);
  const hover = useRef(0);
  const point = useMemo(() => new Vector3(), []);

  useFrame(({ camera, size }) => {
    const g = group.current;
    if (!g) return;
    // La losa señalada se agranda, avanza y toma el borde dorado, como la del medio.
    hover.current += ((hovered.current === index ? 1 : 0) - hover.current) * 0.12;
    const scale = layout.scale * (1 + 0.06 * hover.current);
    const height = SLAB_H * scale;
    const restY = FLOOR_Y + height / 2 + 0.02;
    g.scale.setScalar(scale);
    g.position.z = layout.z + 0.5 * hover.current;
    const now = performance.now();
    const risen = riseAt.current === null ? 0 : (now - riseAt.current) / 1000;
    const t = easeOutQuart(clamp((risen - layout.order * RISE.stagger) / RISE.duration));
    const y = restY - (1 - t) * (height + 1.4);
    const flipElapsed = now - flipAt.current - index * FLIP.stagger;
    const angle = flipAngle(flipElapsed);
    if (flip.current) flip.current.rotation.y = angle;
    // Destello del borde mientras la losa termina de girar.
    const enterT = (flipElapsed - FLIP.half) / FLIP.enter;
    const flash = enterT > 0 && enterT < 1 ? Math.sin(enterT * Math.PI) : 0;
    g.position.y = y;
    if (rim.current && rimMaterial.current) {
      const glow = Math.max(featured ? 1 : hover.current, flash);
      rim.current.visible = glow > 0.02;
      rimMaterial.current.emissiveIntensity = 0.3 * glow;
      rimMaterial.current.opacity = glow;
    }
    g.rotation.y += (layout.rotY + pointer.current.x * 0.1 - g.rotation.y) * 0.08;
    g.rotation.x += (pointer.current.y * 0.05 - g.rotation.x) * 0.08;
    g.updateMatrixWorld();
    const face = flip.current ?? g;

    const el = card.current;
    if (el) {
      // De canto la homografía degenera: la tarjeta se oculta esos pocos frames.
      const edgeOn = Math.abs(angle) > 1.36;
      el.style.visibility = edgeOn ? "hidden" : "";
      const dst: number[] = [];
      for (const [cx, cy] of CORNERS) {
        point.set(cx, cy, 0.125).applyMatrix4(face.matrixWorld).project(camera);
        dst.push(((point.x + 1) / 2) * size.width, ((1 - point.y) / 2) * size.height);
      }
      el.style.transform = cssHomography(dst);
      // Lo que queda bajo el piso no se ve: recortamos la tarjeta con la misma línea.
      const below = clamp((FLOOR_Y - (y - height / 2)) / height);
      el.style.clipPath = below > 0.001 ? `inset(0 0 ${below * 100}% 0)` : "none";
      if (el.dataset.placed !== "true") el.dataset.placed = "true";
    }

    if (light.current) {
      light.current.intensity += ((recommended ? 32 : 0) - light.current.intensity) * 0.1;
    }
  });

  return (
    <group position={[layout.x, FLOOR_Y - SLAB_H, layout.z]} ref={group} scale={layout.scale}>
      <group ref={flip}>
      <RoundedBox args={[SLAB_W + 0.18, SLAB_H + 0.18, 0.2]} position={[0, 0, -0.05]} radius={0.18} smoothness={4}>
        <meshStandardMaterial color="#3b3c3e" metalness={1} roughness={0.34} />
      </RoundedBox>
      <RoundedBox
        args={[SLAB_W + 0.05, SLAB_H + 0.05, 0.22]}
        position={[0, 0, -0.02]}
        radius={0.15}
        ref={rim}
        smoothness={4}
        visible={featured}
      >
        <meshStandardMaterial
          color="#FFC53D"
          emissive="#FFC53D"
          emissiveIntensity={0.3}
          metalness={0.7}
          ref={rimMaterial}
          roughness={0.35}
          transparent
        />
      </RoundedBox>
      <RoundedBox args={[SLAB_W, SLAB_H, 0.24]} radius={0.14} smoothness={4}>
        <meshPhysicalMaterial clearcoat={1} clearcoatRoughness={0.08} color="#0b0c0d" metalness={0.15} reflectivity={0.7} roughness={0.12} />
      </RoundedBox>
      </group>
      <pointLight color="#FFD27A" decay={2} distance={9} intensity={0} position={[0, SLAB_H / 2 + 0.6, 2.2]} ref={light} />
    </group>
  );
}
