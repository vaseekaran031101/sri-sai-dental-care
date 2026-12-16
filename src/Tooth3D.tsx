import { useEffect, useRef } from 'react'

/**
 * The hero tooth — a real, draggable 3D molar built with CSS 3D.
 *
 * Sixteen copies of the tooth silhouette are stacked in depth
 * (translateZ), shaded from soft sage at the back to glossy pearl
 * white at the front, inside a thin gold oval ring with small gold
 * beads — matching Vasee's approved final design. Dragging turns
 * the tooth with inertia; when left alone it sways gently. The
 * animation pauses off-screen, and visitors who ask for reduced
 * motion get a still tooth they can still drag.
 *
 * Minimal raw elements are used here on purpose: Astryx has no 3D
 * canvas component, so the scene wrapper, ring, beads and shadow
 * are plain elements; everything else on the page is Astryx.
 */

const TOOTH_PATH =
  'M100 20 C78 9 43 15 31 41 C21 63 27 89 35 113 C41 133 45 161 51 191 ' +
  'C55 213 63 229 75 229 C87 229 89 209 93 191 C95 179 105 179 107 191 ' +
  'C111 209 113 229 125 229 C137 229 145 213 149 191 C155 161 159 133 ' +
  '165 113 C173 89 179 63 169 41 C157 15 122 9 100 20 Z'

const LAYERS = 16
const GOLD = '#c9a24b'

function layerFill(index: number): string {
  // Back layers are soft sage-grey; the front is near-white pearl.
  const t = index / (LAYERS - 1)
  const lightness = 76 + t * 21
  const saturation = 16 - t * 9
  return `hsl(125 ${saturation}% ${lightness}%)`
}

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

    let rotY = -14
    let rotX = 4
    let targetY = -14
    let targetX = 4
    let velocityY = 0
    let dragging = false
    let lastX = 0
    let lastY = 0
    let visible = true
    let raf = 0
    const startedAt = performance.now()

    const render = (now: number) => {
      if (!dragging) {
        // Inertia after a flick, easing back to a gentle idle sway.
        targetY += velocityY
        velocityY *= 0.94
        if (!reduced && Math.abs(velocityY) < 0.05) {
          const t = (now - startedAt) / 1000
          targetY += (-14 + Math.sin(t * 0.55) * 13 - targetY) * 0.02
          targetX += (4 + Math.sin(t * 0.4) * 2.5 - targetX) * 0.02
        }
      }
      rotY += (targetY - rotY) * 0.12
      rotX += (targetX - rotX) * 0.12
      const bob = reduced ? 0 : Math.sin((now - startedAt) / 900) * 6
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
      targetY += dx * 0.45
      velocityY = dx * 0.45
      targetX = Math.max(-16, Math.min(18, targetX - dy * 0.25))
    }
    const endDrag = () => {
      dragging = false
      wrap.style.cursor = 'grab'
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') {
        targetY -= 18
        event.preventDefault()
      } else if (event.key === 'ArrowRight') {
        targetY += 18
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
        maxWidth: '30rem',
        marginInline: 'auto',
        aspectRatio: '4 / 5',
        perspective: '1100px',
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
        {/* Thin gold oval ring, behind the tooth, gently tilted. */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            left: '9%',
            top: '3%',
            width: '82%',
            height: '94%',
            borderRadius: '50%',
            border: `3px solid ${GOLD}`,
            boxShadow:
              'inset 0 0 0 1px rgba(255,255,255,0.65), 0 18px 40px rgba(47,93,70,0.14)',
            transform: 'translateZ(-80px) rotateZ(-8deg)',
          }}
        />
        {/* Soft ground shadow. */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            left: '24%',
            bottom: '4%',
            width: '52%',
            height: '7%',
            borderRadius: '50%',
            background:
              'radial-gradient(ellipse at center, rgba(47,93,70,0.28), rgba(47,93,70,0) 70%)',
            transform: 'translateZ(-60px)',
          }}
        />
        {/* The tooth: stacked silhouette layers give it real depth. */}
        {Array.from({ length: LAYERS }, (_, index) => {
          const isFront = index === LAYERS - 1
          return (
            <svg
              key={index}
              aria-hidden="true"
              viewBox="0 0 200 240"
              style={{
                position: 'absolute',
                left: '17%',
                top: '11%',
                width: '66%',
                height: '78%',
                transform: `translateZ(${-34 + index * 4.5}px)`,
                filter: isFront
                  ? 'drop-shadow(0 22px 26px rgba(47,93,70,0.20))'
                  : undefined,
              }}
            >
              {isFront ? (
                <defs>
                  <linearGradient id="sai-tooth-face" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="55%" stopColor="#f4f8f3" />
                    <stop offset="100%" stopColor="#dde9dc" />
                  </linearGradient>
                  <radialGradient id="sai-tooth-shine" cx="0.35" cy="0.22" r="0.55">
                    <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
                    <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                  </radialGradient>
                </defs>
              ) : null}
              <path
                d={TOOTH_PATH}
                fill={isFront ? 'url(#sai-tooth-face)' : layerFill(index)}
              />
              {isFront ? (
                <>
                  <ellipse cx="78" cy="62" rx="46" ry="58" fill="url(#sai-tooth-shine)" />
                  <path
                    d="M100 20 C78 9 43 15 31 41 C21 63 27 89 35 113"
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="3"
                    strokeLinecap="round"
                    opacity="0.8"
                  />
                </>
              ) : null}
            </svg>
          )
        })}
        {/* Small gold beads floating around the ring, as approved. */}
        {[
          { left: '30%', top: '20%', size: 9, z: 60 },
          { left: '76%', top: '15%', size: 7, z: 40 },
          { left: '88%', top: '58%', size: 10, z: 70 },
          { left: '26%', top: '76%', size: 8, z: 55 },
        ].map((bead) => (
          <div
            key={`${bead.left}-${bead.top}`}
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: bead.left,
              top: bead.top,
              width: bead.size,
              height: bead.size,
              borderRadius: '50%',
              background:
                'radial-gradient(circle at 32% 30%, #f3ddab, #c9a24b 58%, #97742e)',
              boxShadow: '0 4px 10px rgba(151,116,46,0.35)',
              transform: `translateZ(${bead.z}px)`,
            }}
          />
        ))}
      </div>
    </div>
  )
}
