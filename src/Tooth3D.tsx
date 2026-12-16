import { useEffect, useRef } from 'react'
import toothImage from './assets/tooth.webp'

/**
 * The hero tooth — exactly Vasee's approved final design.
 *
 * A large glossy white 3D molar (photorealistic render, polished
 * ceramic with specular highlights and soft sage shading, two
 * tapered roots) inside a thin, plain, tilted gold oval ring —
 * no beads, no ghost silhouette. Dragging turns the tooth in
 * perspective with inertia; left alone it sways gently and bobs.
 * The animation pauses off-screen, and visitors who ask for
 * reduced motion get a still tooth they can still drag.
 *
 * Minimal raw elements are used here on purpose: Astryx has no 3D
 * canvas component, so the scene wrapper, ring, image and shadow
 * are plain elements; everything else on the page is Astryx.
 */

const GOLD = '#c9a24b'
const BASE_Y = -8
const BASE_X = 3
const MAX_Y = 42

export function Tooth3D() {
  const wrapRef = useRef<HTMLDivElement | null>(null)
  const sceneRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const wrap = wrapRef.current
    const scene = sceneRef.current
    if (wrap === null || scene === null) {
      return
    }
    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    let rotY = BASE_Y
    let rotX = BASE_X
    let targetY = BASE_Y
    let targetX = BASE_X
    let velocityY = 0
    let dragging = false
    let lastX = 0
    let lastY = 0
    let visible = true
    let raf = 0
    const startedAt = performance.now()

    const clampY = (value: number) =>
      Math.max(-MAX_Y, Math.min(MAX_Y, value))

    const render = (now: number) => {
      if (!dragging) {
        // Inertia after a flick, easing back to a gentle idle sway
        // around the reference tilt.
        targetY = clampY(targetY + velocityY)
        velocityY *= 0.94
        if (!reduced && Math.abs(velocityY) < 0.05) {
          const t = (now - startedAt) / 1000
          targetY += (BASE_Y + Math.sin(t * 0.55) * 9 - targetY) * 0.02
          targetX += (BASE_X + Math.sin(t * 0.4) * 2 - targetX) * 0.02
        }
      }
      rotY += (targetY - rotY) * 0.12
      rotX += (targetX - rotX) * 0.12
      const bob = reduced ? 0 : Math.sin((now - startedAt) / 900) * 5
      scene.style.transform =
        `translateY(${bob}px) rotateX(${rotX}deg) rotateY(${rotY}deg)`
      if (visible) {
        raf = requestAnimationFrame(render)
      }
    }
    raf = requestAnimationFrame(render)

    const observer = new IntersectionObserver(
      (entries) => {
        const nowVisible = entries[0]?.isIntersecting ?? true
        if (nowVisible && !visible) {
          visible = true
          raf = requestAnimationFrame(render)
        } else if (!nowVisible) {
          visible = false
          cancelAnimationFrame(raf)
        }
      },
      { threshold: 0.05 },
    )
    observer.observe(wrap)

    const onPointerDown = (event: PointerEvent) => {
      dragging = true
      velocityY = 0
      lastX = event.clientX
      lastY = event.clientY
      wrap.setPointerCapture(event.pointerId)
      wrap.style.cursor = 'grabbing'
    }
    const onPointerMove = (event: PointerEvent) => {
      if (!dragging) {
        return
      }
      const dx = event.clientX - lastX
      const dy = event.clientY - lastY
      lastX = event.clientX
      lastY = event.clientY
      targetY = clampY(targetY + dx * 0.4)
      velocityY = dx * 0.4
      targetX = Math.max(-14, Math.min(16, targetX - dy * 0.22))
    }
    const endDrag = () => {
      dragging = false
      wrap.style.cursor = 'grab'
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') {
        targetY = clampY(targetY - 16)
        event.preventDefault()
      } else if (event.key === 'ArrowRight') {
        targetY = clampY(targetY + 16)
        event.preventDefault()
      }
    }

    wrap.addEventListener('pointerdown', onPointerDown)
    wrap.addEventListener('pointermove', onPointerMove)
    wrap.addEventListener('pointerup', endDrag)
    wrap.addEventListener('pointercancel', endDrag)
    wrap.addEventListener('keydown', onKeyDown)
    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
      wrap.removeEventListener('pointerdown', onPointerDown)
      wrap.removeEventListener('pointermove', onPointerMove)
      wrap.removeEventListener('pointerup', endDrag)
      wrap.removeEventListener('pointercancel', endDrag)
      wrap.removeEventListener('keydown', onKeyDown)
    }
  }, [])

  return (
    <div
      ref={wrapRef}
      role="img"
      aria-label="A glossy white 3D tooth inside a gold ring. Drag to turn it."
      tabIndex={0}
      style={{
        position: 'relative',
        width: '100%',
        maxWidth: '33rem',
        height: 'min(34.5rem, calc(100svh - 13.5rem))',
        minHeight: '21rem',
        marginInline: 'auto',
        perspective: '1200px',
        cursor: 'grab',
        touchAction: 'pan-y',
        userSelect: 'none',
        WebkitUserSelect: 'none',
        outline: 'none',
      }}
    >
      <div
        ref={sceneRef}
        style={{
          position: 'absolute',
          inset: 0,
          transformStyle: 'preserve-3d',
          willChange: 'transform',
        }}
      >
        {/* Thin plain gold oval ring behind the tooth, a distinct
            tall oval (height 1.35x its width, locked with
            aspect-ratio so it can never render as a circle whatever
            the stage size) tilted 10deg like the reference. No
            beads. The tooth sits inside it with breathing room on
            both sides. */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            left: '50%',
            top: '1.5%',
            height: '97%',
            aspectRatio: '20 / 27',
            borderRadius: '50%',
            border: `3px solid ${GOLD}`,
            boxShadow:
              'inset 0 0 0 1px rgba(255,255,255,0.7), inset 0 0 60px rgba(201,162,75,0.10), 0 18px 40px rgba(47,93,70,0.10)',
            transform:
              'translateX(-50%) translateZ(-70px) rotateZ(10deg)',
          }}
        />
        {/* Soft ground shadow under the roots. */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            left: '27%',
            bottom: '3%',
            width: '46%',
            height: '6%',
            borderRadius: '50%',
            background:
              'radial-gradient(ellipse at center, rgba(47,93,70,0.26), rgba(47,93,70,0) 70%)',
            transform: 'translateZ(-50px)',
          }}
        />
        {/* The glossy tooth render itself, slightly tilted. */}
        <img
          src={toothImage}
          alt=""
          aria-hidden="true"
          draggable={false}
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            height: '87%',
            width: 'auto',
            maxWidth: '72%',
            objectFit: 'contain',
            transform:
              'translate(-50%, -50%) translateZ(45px) rotateZ(6deg)',
            filter: 'drop-shadow(0 24px 28px rgba(47,93,70,0.18))',
            pointerEvents: 'none',
          }}
        />
      </div>
    </div>
  )
}
