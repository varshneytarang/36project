import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { gsap } from '../lib/gsap'
import { readLenisMotion } from '../lib/lenis'
import { BACKGROUND_CONFIG, type BackgroundTier } from './config'
import {
  measureSections,
  progress,
  subscribeToMeasurements,
  type SectionMeasurement,
} from './sections'
import { backgroundStages } from './stages'
import { sampleShape, shapeDrawers } from './shapes'
import { fragmentShader, vertexShader } from './shaders'

export type SceneDebugState = {
  tier: BackgroundTier
  fps: number
  particles: number
  dpr: number
  stage: number
  progress: number
  ink: string
  skipped: string[]
}

type SceneProps = {
  tier: BackgroundTier
  debug: boolean
  skippedSections: string[]
  onFirstFrame: () => void
  onRenderer: (renderer: THREE.WebGLRenderer | null) => void
  onFatal: (error: Error) => void
  onDebug: (state: SceneDebugState) => void
}

type IdleWindow = Window & {
  requestIdleCallback?: (
    callback: (deadline: IdleDeadline) => void,
    options?: { timeout: number },
  ) => number
  cancelIdleCallback?: (handle: number) => void
}

const ZERO_VECTOR = new THREE.Vector3()

function randomNormal() {
  return Math.sqrt(-2 * Math.log(Math.max(Math.random(), Number.EPSILON))) *
    Math.cos(Math.PI * 2 * Math.random())
}

function makeParticleAttributes(count: number) {
  const positions = new Float32Array(count * 3)
  const from = new Float32Array(count * 3)
  const to = new Float32Array(count * 3)
  const disk = new Float32Array(count * 4)
  const orbit = new Float32Array(count * 3)
  const random = new Float32Array(count)
  for (let index = 0; index < count; index += 1) {
    const diskOffset = index * 4
    const orbitOffset = index * 3
    const halo = Math.random() < BACKGROUND_CONFIG.HALO_SHARE
    const uniform = Math.random()
    const radius = halo
      ? -(1.1 + 0.35 * uniform)
      : BACKGROUND_CONFIG.DISK_R_IN +
        (BACKGROUND_CONFIG.DISK_R_OUT - BACKGROUND_CONFIG.DISK_R_IN) *
          Math.pow(uniform, 2.2)
    const spread = halo ? 0.015 : 0.04 + 0.05 * (radius - BACKGROUND_CONFIG.DISK_R_IN)
    disk[diskOffset] = radius
    disk[diskOffset + 1] = Math.random() * Math.PI * 2
    disk[diskOffset + 2] = randomNormal() * spread
    disk[diskOffset + 3] = 0

    orbit[orbitOffset] = 0.01 + Math.random() * 0.04
    orbit[orbitOffset + 1] = Math.random() * Math.PI * 2
    orbit[orbitOffset + 2] = 0.5 + Math.random() * 1.5
    random[index] = Math.random()
  }

  return { positions, from, to, disk, orbit, random }
}

function smoothStep(value: number, lower: number, upper: number) {
  const amount = THREE.MathUtils.clamp((value - lower) / (upper - lower), 0, 1)
  return amount * amount * (3 - 2 * amount)
}

export function Scene({
  tier,
  debug,
  skippedSections,
  onFirstFrame,
  onRenderer,
  onFatal,
  onDebug,
}: SceneProps) {
  const count = tier === 'full' ? BACKGROUND_CONFIG.N_FULL : BACKGROUND_CONFIG.N_LITE
  const arrays = useMemo(() => makeParticleAttributes(count), [count])
  const shapeBuffers = useMemo(
    () => Array.from({ length: backgroundStages.length }, () => null as Float32Array | null),
    [],
  )
  const currentStage = useRef(0)
  const smoothedProgress = useRef(0)
  const currentTime = useRef(0)
  const timeSpeed = useRef(1)
  const dirty = useRef(true)
  const measurement = useRef<SectionMeasurement>({
    centers: [],
    ink: [],
    unavailable: [],
  })
  const viewport = useRef({ width: 0, height: 0 })
  const canvas = useRef<HTMLCanvasElement>(null)
  const renderer = useRef<THREE.WebGLRenderer | null>(null)
  const camera = useMemo(() => new THREE.PerspectiveCamera(45, 1, 0.1, 60), [])
  const scene = useMemo(() => new THREE.Scene(), [])
  const horizon = useMemo(
    () =>
      new THREE.Mesh(
        new THREE.CircleGeometry(1, 64),
        new THREE.MeshBasicMaterial({ color: '#0a0a0a', depthWrite: true }),
      ),
    [],
  )
  const firstFrame = useRef(false)
  const uniform = useMemo(() => {
    const ink = Array.from({ length: 4 }, () => new THREE.Vector2(-100000, -100000))
    return {
      uTime: { value: 0 },
      uP: { value: 0 },
      uFromVortex: { value: 1 },
      uToVortex: { value: 0 },
      uDiskTilt: { value: BACKGROUND_CONFIG.DISK_TILT },
      uFlowGain: { value: BACKGROUND_CONFIG.FLOW_GAIN },
      uSwirl: { value: Number(BACKGROUND_CONFIG.SWIRL) },
      uSize: { value: BACKGROUND_CONFIG.SIZE },
      uDpr: { value: 1 },
      uReveal: { value: 0 },
      uOpacity: { value: Number(BACKGROUND_CONFIG.OPACITY) },
      uViewW: { value: 1 },
      uViewH: { value: 1 },
      uColHalf: { value: Number(BACKGROUND_CONFIG.COL_HALF) },
      uTextSafe: { value: BACKGROUND_CONFIG.TEXT_SAFE },
      uXform: { value: new THREE.Vector4(0, 0, 0.9, 0) },
      uInk: { value: ink },
      uInkCount: { value: 0 },
    }
  }, [])

  const geometry = useMemo(() => {
    const particleGeometry = new THREE.BufferGeometry()
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(arrays.positions, 3))
    particleGeometry.setAttribute(
      'aFrom',
      new THREE.BufferAttribute(arrays.from, 3).setUsage(THREE.DynamicDrawUsage),
    )
    particleGeometry.setAttribute(
      'aTo',
      new THREE.BufferAttribute(arrays.to, 3).setUsage(THREE.DynamicDrawUsage),
    )
    particleGeometry.setAttribute('aDisk', new THREE.BufferAttribute(arrays.disk, 4))
    particleGeometry.setAttribute('aOrbit', new THREE.BufferAttribute(arrays.orbit, 3))
    particleGeometry.setAttribute('aRand', new THREE.BufferAttribute(arrays.random, 1))
    particleGeometry.setDrawRange(0, arrays.positions.length / 3)
    return particleGeometry
  }, [arrays])

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: uniform,
        vertexShader,
        fragmentShader,
        transparent: true,
        depthWrite: false,
        depthTest: true,
        toneMapped: false,
      }),
    [uniform],
  )

  const points = useMemo(() => {
    const instance = new THREE.Points(geometry, material)
    instance.frustumCulled = false
    return instance
  }, [geometry, material])

  useEffect(() => {
    const element = canvas.current
    if (!element) return

    let instance: THREE.WebGLRenderer
    try {
      instance = new THREE.WebGLRenderer({
        canvas: element,
        alpha: true,
        antialias: false,
        powerPreference: 'low-power',
        stencil: false,
      })
    } catch (error) {
      onFatal(error instanceof Error ? error : new Error(String(error)))
      return
    }

    instance.setClearColor(0x000000, 0)
    instance.setSize(window.innerWidth, window.innerHeight, false)
    renderer.current = instance
    onRenderer(instance)

    return () => {
      if (renderer.current === instance) renderer.current = null
      onRenderer(null)
      instance.dispose()
      instance.forceContextLoss()
    }
  }, [onFatal, onRenderer])

  useEffect(() => {
    const fromAttribute = geometry.getAttribute('aFrom') as THREE.BufferAttribute
    const toAttribute = geometry.getAttribute('aTo') as THREE.BufferAttribute
    let disposed = false
    let idleHandle: number | undefined
    let fallbackTimer = 0
    const idleWindow = window as IdleWindow

    const copyStage = (destination: Float32Array, stageIndex: number) => {
      destination.fill(0)
      const stage = backgroundStages[stageIndex]
      if (stage?.kind === 'shape' && shapeBuffers[stageIndex]) {
        destination.set(shapeBuffers[stageIndex]!.subarray(0, destination.length))
      }
    }

    const syncTargets = (fromIndex: number, toIndex: number) => {
      copyStage(arrays.from, fromIndex)
      copyStage(arrays.to, toIndex)
      fromAttribute.needsUpdate = true
      toAttribute.needsUpdate = true
    }

    const updateTargetsForStage = (index: number) => {
      currentStage.current = index
      syncTargets(index, tier === 'static' ? index : Math.min(index + 1, backgroundStages.length - 1))
    }
    updateTargetsForStage(currentStage.current)

    const chooseShape = () => {
      const center = currentStage.current
      const ahead = Array.from({ length: backgroundStages.length }, (_, index) => index)
        .filter((index) => {
          const stage = backgroundStages[index]
          return stage.kind === 'shape' && !shapeBuffers[index]
        })
        .sort((left, right) => {
          const leftDistance = left < center ? center - left : Math.max(0, left - center - 2)
          const rightDistance = right < center ? center - right : Math.max(0, right - center - 2)
          return leftDistance - rightDistance
        })
      return ahead[0]
    }

    const generate = async () => {
      if (disposed) return
      const stageIndex = chooseShape()
      if (stageIndex === undefined) return
      try {
        if ('fonts' in document) {
          await Promise.all([
            document.fonts.load('360px "Special Elite"'),
            document.fonts.load('440px "Special Elite"'),
          ])
        }
        if (disposed) return
        const stage = backgroundStages[stageIndex]
        if (stage.shape) {
          shapeBuffers[stageIndex] = sampleShape(
            shapeDrawers[stage.shape],
            BACKGROUND_CONFIG.N_FULL,
          )
          const current = currentStage.current
          if (stageIndex === current || stageIndex === current + 1) {
            syncTargets(current, tier === 'static' ? current : Math.min(current + 1, backgroundStages.length - 1))
            dirty.current = true
          }
        }
      } catch (error) {
        onFatal(error instanceof Error ? error : new Error(String(error)))
        return
      }
      if (disposed || chooseShape() === undefined) return
      if (idleWindow.requestIdleCallback) {
        idleHandle = idleWindow.requestIdleCallback(() => void generate(), { timeout: 2000 })
      } else {
        fallbackTimer = window.setTimeout(() => void generate(), 50)
      }
    }

    if (idleWindow.requestIdleCallback) {
      idleHandle = idleWindow.requestIdleCallback(() => void generate(), { timeout: 2000 })
    } else {
      fallbackTimer = window.setTimeout(() => void generate(), 50)
    }

    return () => {
      disposed = true
      if (idleHandle !== undefined) idleWindow.cancelIdleCallback?.(idleHandle)
      window.clearTimeout(fallbackTimer)
    }
  }, [arrays, count, geometry, onFatal, shapeBuffers, tier])

  useEffect(() => () => geometry.dispose(), [geometry])
  useEffect(() => () => material.dispose(), [material])
  useEffect(() => () => {
    horizon.geometry.dispose()
    horizon.material.dispose()
  }, [horizon])

  useEffect(() => {
    const reveal = { value: 0 }
    const revealTween = gsap.to(reveal, {
      value: 1,
      duration: tier === 'static' ? 0 : BACKGROUND_CONFIG.REVEAL_S,
      ease: 'power2.out',
      paused: true,
      onUpdate: () => {
        uniform.uReveal.value = reveal.value
      },
    })
    const fromAttribute = geometry.getAttribute('aFrom') as THREE.BufferAttribute
    const toAttribute = geometry.getAttribute('aTo') as THREE.BufferAttribute
    const quality = { level: 0 }
    const qualitySteps = BACKGROUND_CONFIG.QUALITY_FRACTIONS
    const baseDpr = tier === 'full'
      ? Math.min(window.devicePixelRatio || 1, 1.75)
      : 1
    const setQuality = (index: number) => {
      const activeRenderer = renderer.current
      if (!activeRenderer) return
      quality.level = THREE.MathUtils.clamp(index, 0, qualitySteps.length - 1)
      const ratio = qualitySteps[quality.level]
      geometry.setDrawRange(0, Math.max(1, Math.floor(count * ratio)))
      const dpr = tier === 'full'
        ? Math.min(baseDpr, BACKGROUND_CONFIG.QUALITY_DPRS[quality.level])
        : Math.min(1, BACKGROUND_CONFIG.QUALITY_DPRS[quality.level])
      activeRenderer.setPixelRatio(dpr)
      uniform.uDpr.value = dpr
    }

    let stageIndex = currentStage.current
    let lastFrameAt = -1
    let lastActivityAt = performance.now()
    let lastQualityChange = lastActivityAt
    let slowSince = 0
    let averageFrameMs = tier === 'lite' ? 0 : 16.7
    let lastStatsAt = lastActivityAt
    let frameCount = 0
    let manualProgress: number | null = null
    let holdProgress = false
    let debugQuality = 0
    const pointerTarget = new THREE.Vector2(0, 0)
    let unmeasuredSections = measurement.current.unavailable

    const onActivity = () => {
      lastActivityAt = performance.now()
      if (tier === 'static') dirty.current = true
    }
    const onPointerMove = (event: PointerEvent) => {
      lastActivityAt = performance.now()
      if (tier === 'static' || event.pointerType === 'touch') return
      pointerTarget.set(
        ((event.clientX / window.innerWidth) * 2 - 1) * BACKGROUND_CONFIG.CAMERA_PARALLAX,
        -((event.clientY / window.innerHeight) * 2 - 1) * BACKGROUND_CONFIG.CAMERA_PARALLAX,
      )
    }
    const onVisibility = () => {
      lastFrameAt = -1
      if (!document.hidden) {
        lastActivityAt = performance.now()
        dirty.current = true
      }
    }
    const onRefresh = () => {
      lastActivityAt = performance.now()
      dirty.current = true
      try {
        const next = measureSections()
        if (next.centers.length !== backgroundStages.length) {
          throw new Error('Particle background could not measure every home section')
        }
        measurement.current = next
        unmeasuredSections = next.unavailable
      } catch (error) {
        onFatal(error instanceof Error ? error : new Error(String(error)))
      }
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (!debug) return
      if (/^[1-9]$/.test(event.key)) {
        manualProgress = Math.min(Number(event.key) - 1, backgroundStages.length - 1)
        holdProgress = false
      } else if (event.key.toLowerCase() === 'h') {
        holdProgress = !holdProgress
      } else if (event.key.toLowerCase() === 'q') {
        debugQuality = (debugQuality + 1) % qualitySteps.length
        setQuality(debugQuality)
        lastQualityChange = performance.now()
      }
      dirty.current = true
    }

    window.addEventListener('scroll', onActivity, { passive: true })
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('keydown', onKeyDown, { passive: true })
    document.addEventListener('visibilitychange', onVisibility, { passive: true })
    const resizeUniforms = () => {
      const width = window.innerWidth
      const height = window.innerHeight
      viewport.current = { width, height }
      const activeRenderer = renderer.current
      if (activeRenderer) activeRenderer.setSize(width, height, false)
      camera.aspect = width / Math.max(height, 1)
      camera.updateProjectionMatrix()
      // oxlint-disable-next-line react/immutability -- Three.js shader uniforms are mutable by design.
      uniform.uViewW.value = viewport.current.width
      // oxlint-disable-next-line react/immutability -- Three.js shader uniforms are mutable by design.
      uniform.uViewH.value = viewport.current.height
      dirty.current = true
    }
    scene.add(horizon, points)
    resizeUniforms()
    setQuality(quality.level)
    window.addEventListener('resize', resizeUniforms, { passive: true })
    onRefresh()
    const removeMeasurementsListener = subscribeToMeasurements(onRefresh)

    const tick = (time: number) => {
      try {
        if (document.hidden) return
        const now = performance.now()
        if (tier === 'static' && !dirty.current) return
        const idle = now - lastActivityAt > BACKGROUND_CONFIG.IDLE_AFTER_MS
        const fps = tier === 'lite'
          ? BACKGROUND_CONFIG.LITE_FPS
          : idle
            ? BACKGROUND_CONFIG.IDLE_FPS
            : BACKGROUND_CONFIG.ACTIVE_FPS
        if (lastFrameAt >= 0 && time - lastFrameAt < 1 / fps) return

        const delta = lastFrameAt < 0 ? 1 / fps : Math.min(time - lastFrameAt, 0.1)
        lastFrameAt = time
        const scroll = readLenisMotion()
        const targetProgress = manualProgress ??
          progress(scroll.scroll, viewport.current.height, measurement.current.centers)
        if (!holdProgress) {
          smoothedProgress.current = tier === 'static'
            ? targetProgress
            : smoothedProgress.current +
              (targetProgress - smoothedProgress.current) *
                (1 - Math.exp(-delta * BACKGROUND_CONFIG.PROGRESS_RATE))
        }
        smoothedProgress.current = THREE.MathUtils.clamp(
          smoothedProgress.current,
          0,
          backgroundStages.length - 1,
        )

        const maxStage = backgroundStages.length - 1
        const nextStageIndex = tier === 'static'
          ? Math.min(Math.round(smoothedProgress.current), maxStage)
          : Math.min(Math.floor(smoothedProgress.current), maxStage - 1)
        if (nextStageIndex !== stageIndex) {
          stageIndex = nextStageIndex
          currentStage.current = stageIndex
          const toIndex = tier === 'static'
            ? stageIndex
            : Math.min(stageIndex + 1, maxStage)
          arrays.from.fill(0)
          arrays.to.fill(0)
          const fromShape = shapeBuffers[stageIndex]
          const toShape = shapeBuffers[toIndex]
          if (fromShape) arrays.from.set(fromShape)
          if (toShape) arrays.to.set(toShape)
          fromAttribute.needsUpdate = true
          toAttribute.needsUpdate = true
        }

        const stage = backgroundStages[stageIndex]
        const nextIndex = tier === 'static'
          ? stageIndex
          : Math.min(stageIndex + 1, maxStage)
        const nextStage = backgroundStages[nextIndex]
        const rawFraction = tier === 'static'
          ? smoothedProgress.current - Math.floor(smoothedProgress.current)
          : smoothedProgress.current - stageIndex
        const blend = tier === 'static'
          ? 0
          : smoothStep(
              rawFraction,
              BACKGROUND_CONFIG.HOLD_IN,
              BACKGROUND_CONFIG.HOLD_OUT,
            )

        uniform.uP.value = blend
        uniform.uFromVortex.value = stage.kind === 'vortex' ? 1 : 0
        uniform.uToVortex.value = nextStage.kind === 'vortex' ? 1 : 0
        uniform.uSwirl.value = tier === 'static' ? 0 : BACKGROUND_CONFIG.SWIRL
        uniform.uOpacity.value =
          tier === 'lite'
            ? 0.4
            : tier === 'static'
              ? BACKGROUND_CONFIG.OPACITY
              : BACKGROUND_CONFIG.OPACITY

        const viewportWidth = viewport.current.width
        const viewportHeight = viewport.current.height
        const mobile = viewportWidth < BACKGROUND_CONFIG.MOBILE_WIDTH
        const halfHeight = 10 * Math.tan((45 * Math.PI) / 360)
        const halfWidth = halfHeight * (viewportWidth / Math.max(viewportHeight, 1))
        const fromTransform = stageTransform(stage, mobile, halfWidth, halfHeight)
        const toTransform = stageTransform(nextStage, mobile, halfWidth, halfHeight)
        uniform.uXform.value.set(
          THREE.MathUtils.lerp(fromTransform.x, toTransform.x, blend),
          THREE.MathUtils.lerp(fromTransform.y, toTransform.y, blend),
          THREE.MathUtils.lerp(fromTransform.scale, toTransform.scale, blend),
          THREE.MathUtils.lerp(fromTransform.spin, toTransform.spin, blend),
        )
        uniform.uColHalf.value = mobile
          ? Math.min(BACKGROUND_CONFIG.COL_HALF, viewportWidth * 0.5)
          : BACKGROUND_CONFIG.COL_HALF

        const inkIntervals = measurement.current.ink
        uniform.uInkCount.value = Math.min(inkIntervals.length, 4)
        for (let index = 0; index < 4; index += 1) {
          const interval = inkIntervals[index]
          uniform.uInk.value[index].set(
            interval ? interval.top - scroll.scroll : -100000,
            interval ? interval.bottom - scroll.scroll : -100000,
          )
        }

        const vortexPresence = THREE.MathUtils.lerp(
          uniform.uFromVortex.value,
          uniform.uToVortex.value,
          blend,
        )
        horizon.visible = vortexPresence > 0.001
        horizon.scale.setScalar(vortexPresence)

        if (tier !== 'static') {
          const velocity = THREE.MathUtils.clamp(Math.abs(scroll.velocity), 0, 30)
          const targetSpeed = 1 + velocity * BACKGROUND_CONFIG.VELOCITY_TIME_GAIN
          timeSpeed.current +=
            (targetSpeed - timeSpeed.current) * (1 - Math.exp(-delta * 4))
          currentTime.current += delta * timeSpeed.current
          uniform.uTime.value = currentTime.current
          const cameraEase = 1 - Math.exp(-delta * 4)
          camera.position.x += (pointerTarget.x - camera.position.x) * cameraEase
          camera.position.y += (pointerTarget.y - camera.position.y) * cameraEase
          camera.lookAt(ZERO_VECTOR)
        } else {
          uniform.uTime.value = 0
        }

        if (tier === 'static') {
          const boundary = Math.floor(smoothedProgress.current) + 0.5
          const distance = Math.abs(smoothedProgress.current - boundary)
          const fade = THREE.MathUtils.clamp(distance / 0.16, 0, 1)
          uniform.uOpacity.value *= fade * fade * (3 - 2 * fade)
        }

        if (uniform.uReveal.value < 1 && revealTween.paused()) revealTween.play()
        const frameStarted = performance.now()
        const activeRenderer = renderer.current
        if (!activeRenderer) return
        activeRenderer.render(scene, camera)
        const frameDuration =
          tier === 'full' && !idle
            ? delta * 1000
            : performance.now() - frameStarted
        averageFrameMs = averageFrameMs * 0.9 + frameDuration * 0.1
        dirty.current = false

        if (!firstFrame.current) {
          firstFrame.current = true
          onFirstFrame()
        }

        if (tier !== 'static') {
          if (averageFrameMs > BACKGROUND_CONFIG.SLOW_FRAME_MS) {
            if (!slowSince) slowSince = now
            if (now - slowSince >= BACKGROUND_CONFIG.SLOW_FRAME_MS_BEFORE_STEP) {
              if (quality.level >= qualitySteps.length - 1) {
                onFatal(new Error('Particle background exceeded its frame budget at minimum quality'))
                return
              }
              setQuality(quality.level + 1)
              lastQualityChange = now
              slowSince = now
            }
          } else {
            slowSince = 0
            if (
              quality.level > 0 &&
              averageFrameMs < BACKGROUND_CONFIG.SLOW_FRAME_MS * 0.65 &&
              now - lastQualityChange >= BACKGROUND_CONFIG.QUALITY_STEP_UP_MS
            ) {
              setQuality(quality.level - 1)
              lastQualityChange = now
            }
          }
        }

        frameCount += 1
        if (debug && now - lastStatsAt >= 250) {
          const elapsed = Math.max(now - lastStatsAt, 1)
          const intervals = inkIntervals
            .map((interval) => `${Math.round(interval.top)}:${Math.round(interval.bottom)}`)
            .join(' ')
          onDebug({
            tier,
            fps: Math.round((frameCount * 1000) / elapsed),
            particles: geometry.drawRange.count,
            dpr: Number((renderer.current?.getPixelRatio() ?? 1).toFixed(2)),
            stage: stageIndex,
            progress: smoothedProgress.current,
            ink: intervals || 'none',
            skipped: [...skippedSections, ...unmeasuredSections],
          })
          frameCount = 0
          lastStatsAt = now
        }
      } catch (error) {
        onFatal(error instanceof Error ? error : new Error(String(error)))
      }
    }

    gsap.ticker.add(tick)
    const revealCleanup = () => {
      revealTween.kill()
      gsap.ticker.remove(tick)
      window.removeEventListener('scroll', onActivity)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('resize', resizeUniforms)
      removeMeasurementsListener()
      scene.remove(horizon, points)
    }

    return revealCleanup
  }, [
    arrays,
    camera,
    count,
    debug,
    geometry,
    horizon,
    material,
    onDebug,
    onFatal,
    onFirstFrame,
    points,
    scene,
    shapeBuffers,
    skippedSections,
    tier,
    uniform,
  ])

  return (
    <canvas
      ref={canvas}
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        display: 'block',
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
      }}
    />
  )
}

function stageTransform(
  stage: (typeof backgroundStages)[number],
  mobile: boolean,
  halfWidth: number,
  halfHeight: number,
) {
  const anchorX = mobile ? 0 : stage.anchor.x
  const anchorY = mobile ? 0 : stage.anchor.y
  return {
    x: anchorX * halfWidth,
    y: anchorY * halfHeight,
    scale: mobile
      ? Math.min(stage.scale, Math.max(0.35, halfWidth / 4.5))
      : stage.scale,
    spin: stage.spin,
  }
}

