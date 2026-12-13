import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { Hall } from '../data/types'
import { getDB } from '../lib/store'
import { getPosterImage, preloadPosters, stage } from './stage'

/*
 * Illustrative reconstruction of a TMV auditorium: red ergonomic seats on stepped tiers, black acoustic walls,
 * magenta/violet accent strips (the TMV logo colours), a laser projector beam from the booth.
 * Proportions are NOT measured — the UI labels this as an illustrative 3D reconstruction.
 */

export type Layout = { rows: number; cols: number; aisles: number[] }

const SCREEN_Z = -11
const SCREEN_Y = 3.4
const SCREEN_W = 12.5
const SCREEN_H = 5.3
const ROW_DEPTH = 1.15
const ROW_RISE = 0.38
const SEAT_W = 0.62
const FIRST_ROW_Z = -4.6

export function seatPosition(l: Layout, row: number, col: number) {
  // col is 1-based; aisles insert a gap after the listed column.
  const gaps = l.aisles.filter((a) => a < col).length
  const totalW = (l.cols + l.aisles.length) * SEAT_W
  const x = -totalW / 2 + (col - 1 + gaps) * SEAT_W + SEAT_W / 2
  const z = FIRST_ROW_Z + row * ROW_DEPTH
  const y = row * ROW_RISE
  return new THREE.Vector3(x, y, z)
}

function seatGeometry() {
  const base = new THREE.BoxGeometry(0.52, 0.16, 0.5)
  base.translate(0, 0.42, 0)
  const back = new THREE.BoxGeometry(0.54, 0.72, 0.12)
  back.rotateX(-0.12)
  back.translate(0, 0.82, 0.24)
  const armL = new THREE.BoxGeometry(0.06, 0.3, 0.5)
  armL.translate(-0.3, 0.5, 0)
  const armR = armL.clone()
  armR.translate(0.6, 0, 0)
  return mergeGeometries([base, back, armL, armR])!
}

function Seats({ layout, taken, selected, interactive, onPick }: { layout: Layout; taken?: Set<string>; selected?: string[]; interactive?: boolean; onPick?: (id: string) => void }) {
  const ref = useRef<THREE.InstancedMesh>(null!)
  const geo = useMemo(seatGeometry, [])
  const count = layout.rows * layout.cols
  const ids = useMemo(() => {
    const a: string[] = []
    for (let r = 0; r < layout.rows; r++) for (let c = 1; c <= layout.cols; c++) a.push(String.fromCharCode(65 + r) + c)
    return a
  }, [layout])

  useEffect(() => {
    const m = new THREE.Matrix4()
    const col = new THREE.Color()
    ids.forEach((id, i) => {
      const r = id.charCodeAt(0) - 65
      const c = Number(id.slice(1))
      const p = seatPosition(layout, r, c)
      m.makeTranslation(p.x, p.y, p.z)
      ref.current.setMatrixAt(i, m)
      const isSel = selected?.includes(id)
      const isTaken = taken?.has(id)
      col.set(isSel ? '#ff2e74' : isTaken ? '#2a2230' : '#8f1024')
      ref.current.setColorAt(i, col)
    })
    ref.current.instanceMatrix.needsUpdate = true
    if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true
  }, [ids, layout, taken, selected])

  return (
    <instancedMesh
      ref={ref}
      args={[geo, undefined, count]}
      castShadow
      onClick={interactive ? (e) => (e.stopPropagation(), e.instanceId != null && onPick?.(ids[e.instanceId])) : undefined}
      onPointerOver={interactive ? (e) => (e.stopPropagation(), (document.body.style.cursor = 'pointer')) : undefined}
      onPointerOut={interactive ? () => (document.body.style.cursor = '') : undefined}
    >
      <meshStandardMaterial roughness={0.85} metalness={0.05} />
    </instancedMesh>
  )
}

function Tiers({ layout }: { layout: Layout }) {
  const w = (layout.cols + layout.aisles.length) * SEAT_W + 3
  return (
    <group>
      {Array.from({ length: layout.rows }, (_, r) => (
        <mesh key={r} position={[0, r * ROW_RISE - 0.5 + 0.0, FIRST_ROW_Z + r * ROW_DEPTH]} receiveShadow>
          <boxGeometry args={[w, 1 + r * 0 + 0.001, ROW_DEPTH]} />
          <meshStandardMaterial color="#120f16" roughness={0.95} />
        </mesh>
      ))}
      {/* step lights: tiny warm LEDs on each riser — wayfinding, as in real auditoriums */}
      {Array.from({ length: layout.rows }, (_, r) => (
        <mesh key={'l' + r} position={[-w / 2 + 0.3, r * ROW_RISE + 0.01, FIRST_ROW_Z + r * ROW_DEPTH - ROW_DEPTH / 2]}>
          <boxGeometry args={[0.25, 0.02, 0.02]} />
          <meshBasicMaterial color="#ffb86b" toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}

// Tiny offscreen canvas for fast ambient poster-backdrop blur without expensive full-res CPU filters.
let blurCanvas: HTMLCanvasElement | null = null
function drawBlurredBackdrop(g: CanvasRenderingContext2D, poster: HTMLImageElement, W: number, H: number) {
  if (!blurCanvas) {
    blurCanvas = document.createElement('canvas')
    blurCanvas.width = 96
    blurCanvas.height = 40
  }
  const bw = blurCanvas.width
  const bh = blurCanvas.height
  const bg = blurCanvas.getContext('2d')!
  const cover = Math.max(bw / poster.naturalWidth, bh / poster.naturalHeight)
  const dw = poster.naturalWidth * cover
  const dh = poster.naturalHeight * cover
  bg.clearRect(0, 0, bw, bh)
  bg.filter = 'brightness(0.45) saturate(1.25)'
  bg.drawImage(poster, (bw - dw) / 2, (bh - dh) / 2, dw, dh)
  bg.filter = 'none'
  g.save()
  g.imageSmoothingEnabled = true
  g.imageSmoothingQuality = 'high'
  g.drawImage(blurCanvas, 0, 0, W, H)
  g.restore()
}

function drawScreen(canvas: HTMLCanvasElement, redraw: () => void) {
  const g = canvas.getContext('2d')!
  const W = canvas.width
  const H = canvas.height
  const m = stage.movie
  const poster = m?.poster ? getPosterImage(m.poster, redraw) : null
  if (m && poster) {
    // Blurred poster fills the scope frame; the sharp one-sheet stands centred at full height.
    g.fillStyle = m.palette.bg
    g.fillRect(0, 0, W, H)
    drawBlurredBackdrop(g, poster, W, H)
    const ph = H * 0.94
    const pw = (poster.naturalWidth / poster.naturalHeight) * ph
    g.shadowColor = 'rgba(0,0,0,0.7)'
    g.shadowBlur = 32
    g.drawImage(poster, (W - pw) / 2, (H - ph) / 2, pw, ph)
    g.shadowBlur = 0
    return
  }
  if (m) {
    // Poster still loading: show the film's palette & title immediately so the screen is never blank black.
    const grad = g.createRadialGradient(W / 2, H * 0.35, 0, W / 2, H * 0.5, W * 0.65)
    grad.addColorStop(0, m.palette.accent + '44')
    grad.addColorStop(1, m.palette.bg)
    g.fillStyle = m.palette.bg
    g.fillRect(0, 0, W, H)
    g.fillStyle = grad
    g.fillRect(0, 0, W, H)
    g.textAlign = 'center'
    g.fillStyle = '#f2eee8'
    g.font = `900 ${Math.round(H * 0.14)}px Archivo, sans-serif`
    g.fillText(m.title.toUpperCase().slice(0, 32), W / 2, H * 0.52)
    g.fillStyle = m.palette.accent
    g.fillRect(W / 2 - 48, H * 0.6, 96, 4)
    return
  }
  // No film yet: the TMV logo on its light streaks.
  const grad = g.createLinearGradient(0, 0, W, H)
  grad.addColorStop(0, '#0b0712')
  grad.addColorStop(1, '#000')
  g.fillStyle = grad
  g.fillRect(0, 0, W, H)
  g.globalAlpha = 0.55
  ;['#ff2e74', '#7b2cff', '#2b4bff', '#e0123c'].forEach((c, i) => {
    g.save()
    g.translate(W * (0.15 + i * 0.22), H / 2)
    g.rotate(-0.42)
    const lg = g.createLinearGradient(-60, 0, 60, 0)
    lg.addColorStop(0, 'transparent')
    lg.addColorStop(0.5, c)
    lg.addColorStop(1, 'transparent')
    g.fillStyle = lg
    g.fillRect(-90, -H, 180, H * 2)
    g.restore()
  })
  g.globalAlpha = 1
  g.textAlign = 'center'
  g.fillStyle = '#fff'
  g.font = `900 ${H * 0.42}px Archivo`
  g.fillText('TMV', W / 2, H * 0.58)
  g.font = `600 ${H * 0.07}px Archivo`
  g.fillText('C  I  N  E  M  A  S', W / 2, H * 0.74)
}

function Screen() {
  const { canvas, tex } = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = 1280
    c.height = Math.round((1280 * SCREEN_H) / SCREEN_W)
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    return { canvas: c, tex: t }
  }, [])
  const ver = useRef(-1)
  const light = useRef<THREE.PointLight>(null!)
  useEffect(() => {
    // Preload every poster up front so the first film on screen is already decoded.
    preloadPosters(
      getDB().movies.map((mv) => mv.poster),
      () => (ver.current = -1),
    )
    document.fonts?.ready.then(() => {
      ver.current = -1
    })
  }, [])
  useFrame(({ clock }) => {
    if (ver.current !== stage.movieVersion) {
      ver.current = stage.movieVersion
      drawScreen(canvas, () => (ver.current = -1))
      tex.needsUpdate = true
      light.current.color.set(stage.movie?.palette.glow ?? '#c7b8ff')
    }
    // projector flicker, subtle
    light.current.intensity = (14 + Math.sin(clock.elapsedTime * 40) * 0.6) * (0.35 + 0.65 * stage.curtain)
  })
  return (
    <group position={[0, SCREEN_Y, SCREEN_Z]}>
      <mesh>
        <planeGeometry args={[SCREEN_W, SCREEN_H]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      {/* masking frame */}
      <mesh position={[0, 0, -0.02]}>
        <planeGeometry args={[SCREEN_W + 0.6, SCREEN_H + 0.6]} />
        <meshBasicMaterial color="#000" />
      </mesh>
      <pointLight ref={light} position={[0, 0, 3]} distance={26} decay={1.4} />
    </group>
  )
}

function Curtain({ side }: { side: 1 | -1 }) {
  const ref = useRef<THREE.Mesh>(null!)
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(SCREEN_W / 2 + 1.2, SCREEN_H + 2.2, 80, 1)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 7) * 0.12)
    g.computeVertexNormals()
    return g
  }, [])
  useFrame(() => {
    const open = stage.curtain
    const halfW = SCREEN_W / 4 + 0.6
    ref.current.position.x = side * (halfW + open * (SCREEN_W / 2 + 0.4))
    ref.current.scale.x = 1 - open * 0.55
  })
  return (
    <mesh ref={ref} geometry={geo} position={[0, SCREEN_Y, SCREEN_Z + 0.25]}>
      <meshStandardMaterial color="#5a0716" roughness={0.6} side={THREE.DoubleSide} />
    </mesh>
  )
}

const beamVert = /* glsl */ `
varying vec2 vUv; varying vec3 vN; varying vec3 vView;
void main(){
  vUv = uv;
  vec4 mv = modelViewMatrix * vec4(position,1.0);
  vN = normalize(normalMatrix * normal);
  vView = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}`
const beamFrag = /* glsl */ `
uniform float uTime; uniform float uStrength; uniform vec3 uColor;
varying vec2 vUv; varying vec3 vN; varying vec3 vView;
void main(){
  float facing = pow(abs(dot(vN, vView)), 2.2);
  float along = smoothstep(0.0, 0.08, 1.0 - vUv.y) * (0.35 + 0.65 * vUv.y);
  // slow volumetric swirl in the haze (continuous bands, not points)
  float haze = 0.75 + 0.25 * sin(vUv.y * 9.0 - uTime * 0.6 + sin(vUv.x * 18.0 + uTime * 0.3) * 1.4);
  float flicker = 0.94 + 0.06 * sin(uTime * 47.0);
  gl_FragColor = vec4(uColor, facing * along * haze * flicker * uStrength * 0.22);
}`

function Beam() {
  const ref = useRef<THREE.Mesh>(null!)
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 }, uStrength: { value: 1 }, uColor: { value: new THREE.Color('#dcd6ff') } },
        vertexShader: beamVert,
        fragmentShader: beamFrag,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      }),
    [],
  )
  const { geo, pos, quat } = useMemo(() => {
    const from = new THREE.Vector3(0, 8.6, 9.5)
    const to = new THREE.Vector3(0, SCREEN_Y, SCREEN_Z)
    const len = from.distanceTo(to)
    const g = new THREE.CylinderGeometry(SCREEN_W * 0.5, 0.08, len, 48, 1, true)
    // uv.y = 1 at screen end, 0 at lens
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), from.clone().sub(to).normalize())
    return { geo: g, pos: from.clone().add(to).multiplyScalar(0.5), quat: q }
  }, [])
  useFrame(({ clock }) => {
    mat.uniforms.uTime.value = clock.elapsedTime
    mat.uniforms.uStrength.value = 0.25 + 0.75 * stage.curtain
    if (stage.movie) mat.uniforms.uColor.value.lerp(new THREE.Color(stage.movie.palette.glow), 0.02)
  })
  return <mesh ref={ref} geometry={geo} material={mat} position={pos} quaternion={quat} renderOrder={10} />
}

function Room({ layout }: { layout: Layout }) {
  const back = FIRST_ROW_Z + layout.rows * ROW_DEPTH + 4
  const depth = back - SCREEN_Z + 2
  const cz = (back + SCREEN_Z) / 2
  const halfW = 9.5
  const strips = useMemo(() => [-1, 1].flatMap((s) => Array.from({ length: 6 }, (_, i) => ({ s, z: SCREEN_Z + 2 + i * (depth / 6) }))), [depth])
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.01, cz]} receiveShadow>
        <planeGeometry args={[halfW * 2, depth]} />
        <meshStandardMaterial color="#0d0a10" roughness={1} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * halfW, 5, cz]} rotation-y={(-s * Math.PI) / 2}>
          <planeGeometry args={[depth, 12]} />
          <meshStandardMaterial color="#0b0910" roughness={0.9} />
        </mesh>
      ))}
      <mesh position={[0, 10.5, cz]} rotation-x={Math.PI / 2}>
        <planeGeometry args={[halfW * 2, depth]} />
        <meshStandardMaterial color="#060508" />
      </mesh>
      <mesh position={[0, 5, SCREEN_Z - 0.3]}>
        <planeGeometry args={[halfW * 2, 12]} />
        <meshStandardMaterial color="#050407" />
      </mesh>
      <mesh position={[0, 5, back]} rotation-y={Math.PI}>
        <planeGeometry args={[halfW * 2, 12]} />
        <meshStandardMaterial color="#08060b" />
      </mesh>
      {/* projection booth window */}
      <mesh position={[0, 8.6, back - 0.05]} rotation-y={Math.PI}>
        <planeGeometry args={[1.2, 0.5]} />
        <meshBasicMaterial color="#e9e4ff" toneMapped={false} />
      </mesh>
      {/* acoustic panels + accent light strips in the TMV palette */}
      {strips.map(({ s, z }, i) => (
        <group key={i}>
          <mesh position={[s * (halfW - 0.05), 4.2, z]} rotation-y={(-s * Math.PI) / 2}>
            <planeGeometry args={[0.08, 5.5]} />
            <meshBasicMaterial color={i % 2 ? '#7b2cff' : '#ff2e74'} toneMapped={false} />
          </mesh>
          <mesh position={[s * (halfW - 0.1), 4.2, z + depth / 12]} rotation-y={(-s * Math.PI) / 2}>
            <planeGeometry args={[depth / 6 - 0.6, 6]} />
            <meshStandardMaterial color="#141019" roughness={0.95} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function HouseLights() {
  const amb = useRef<THREE.AmbientLight>(null!)
  const l1 = useRef<THREE.PointLight>(null!)
  const l2 = useRef<THREE.PointLight>(null!)
  useFrame(() => {
    amb.current.intensity = 0.12 + 0.3 * stage.lights
    l1.current.intensity = 30 * stage.lights
    l2.current.intensity = 30 * stage.lights
  })
  return (
    <>
      <ambientLight ref={amb} color="#6b5a8a" />
      <pointLight ref={l1} position={[-8.5, 6, 0]} color="#ff2e74" distance={16} />
      <pointLight ref={l2} position={[8.5, 6, 0]} color="#7b2cff" distance={16} />
    </>
  )
}

/** Camera rigs: a scroll-driven dolly (home), and a seat point-of-view (booking). */
function ScrollRig({ layout }: { layout: Layout }) {
  const { camera, size } = useThree()
  const look = useRef(new THREE.Vector3(0, SCREEN_Y, SCREEN_Z))
  const backZ = FIRST_ROW_Z + layout.rows * ROW_DEPTH + 2.6
  const path = useMemo(() => {
    // Final framing: close enough to feel the screen, far enough that the whole poster fits — on phones too.
    const fov = THREE.MathUtils.degToRad((camera as THREE.PerspectiveCamera).fov)
    const aspect = size.width / size.height
    const fitHeight = (SCREEN_H * 0.62) / Math.tan(fov / 2)
    const fitPoster = (SCREEN_H * 0.94 * 0.68 * 0.62) / (Math.tan(fov / 2) * aspect)
    const endDist = Math.min(18, Math.max(5.2, fitHeight, fitPoster))
    const thirdZ = Math.max(FIRST_ROW_Z + 3, SCREEN_Z + endDist + 2)
    return new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 8.2, backZ), // from the projection booth
        new THREE.Vector3(-2.5, 5.4, backZ - 5),
        new THREE.Vector3(1.2, 2.6 + Math.max(0, thirdZ - FIRST_ROW_Z) * ROW_RISE * 0.3, thirdZ),
        new THREE.Vector3(0, SCREEN_Y, SCREEN_Z + endDist), // the screen fills the frame
      ])
  }, [backZ, size.width, size.height, camera])
  // Portrait phones only: lift the screen into the upper part of the frame at the end of the dolly,
  // leaving the lower third for the title and buttons. Zero on landscape/desktop.
  const portraitShift = useMemo(() => {
    const aspect = size.width / size.height
    if (aspect >= 0.8) return 0
    const end = path.points[path.points.length - 1]
    const fov = THREE.MathUtils.degToRad((camera as THREE.PerspectiveCamera).fov)
    return 2 * (end.z - SCREEN_Z) * Math.tan(fov / 2) * 0.17
  }, [path, size.width, size.height, camera])
  useFrame((_, dt) => {
    const p = THREE.MathUtils.clamp(stage.progress, 0, 1)
    const target = path.getPoint(p)
    target.x += stage.mouse.x * 0.6 * (1 - p)
    target.y += stage.mouse.y * 0.3 * (1 - p)
    camera.position.lerp(target, 1 - Math.pow(0.001, dt))
    const shift = portraitShift * THREE.MathUtils.smoothstep(p, 0.35, 0.75)
    look.current.lerp(new THREE.Vector3(stage.mouse.x * 0.8, SCREEN_Y - 0.2 - shift, SCREEN_Z), 0.1)
    camera.lookAt(look.current)
  })
  return null
}

function SeatRig({ layout }: { layout: Layout }) {
  const { camera } = useThree()
  const look = useRef(new THREE.Vector3(0, SCREEN_Y, SCREEN_Z))
  useFrame((_, dt) => {
    const s = stage.seat ?? stage.hover
    let target: THREE.Vector3
    if (s) {
      target = seatPosition(layout, s.row, s.col).add(new THREE.Vector3(0, 1.15, 0.1))
    } else {
      target = new THREE.Vector3(0, 7.5, FIRST_ROW_Z + layout.rows * ROW_DEPTH + 3)
    }
    camera.position.lerp(target, 1 - Math.pow(0.02, dt))
    look.current.lerp(new THREE.Vector3(stage.mouse.x * 1.5, SCREEN_Y + stage.mouse.y * 0.6, SCREEN_Z), 0.08)
    camera.lookAt(look.current)
  })
  return null
}

export default function Auditorium({
  mode,
  hall,
  taken,
  selected,
  onPick,
  className,
}: {
  mode: 'scroll' | 'seat'
  hall?: Hall
  taken?: Set<string>
  selected?: string[]
  onPick?: (id: string) => void
  className?: string
}) {
  const layout: Layout = hall ? { rows: hall.rows, cols: hall.cols, aisles: hall.aisles } : { rows: 11, cols: 18, aisles: [4, 14] }
  return (
    <Canvas
      className={className}
      dpr={[1, 1.75]}
      camera={{ fov: mode === 'seat' ? 62 : 50, near: 0.1, far: 80, position: [0, 8, 12] }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      onCreated={({ gl, scene }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        scene.background = new THREE.Color('#030205')
        scene.fog = new THREE.Fog('#030205', 14, 40)
      }}
    >
      <HouseLights />
      <Room layout={layout} />
      <Tiers layout={layout} />
      <Seats layout={layout} taken={taken} selected={selected} interactive={mode === 'seat'} onPick={onPick} />
      <Screen />
      <Curtain side={-1} />
      <Curtain side={1} />
      <Beam />
      {mode === 'scroll' ? <ScrollRig layout={layout} /> : <SeatRig layout={layout} />}
    </Canvas>
  )
}
