import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from 'react'
import canoe800Avif from '../assets/photos/canoe-800.avif'
import canoe800Webp from '../assets/photos/canoe-800.webp'
import canoe1400Avif from '../assets/photos/canoe-1400.avif'
import canoe1400Webp from '../assets/photos/canoe-1400.webp'
import dinner800Avif from '../assets/photos/dinner-800.avif'
import dinner800Webp from '../assets/photos/dinner-800.webp'
import dinner1400Avif from '../assets/photos/dinner-1400.avif'
import dinner1400Webp from '../assets/photos/dinner-1400.webp'
import hackCanada800Avif from '../assets/photos/hack-canada-800.avif'
import hackCanada800Webp from '../assets/photos/hack-canada-800.webp'
import hackCanada1400Avif from '../assets/photos/hack-canada-1400.avif'
import hackCanada1400Webp from '../assets/photos/hack-canada-1400.webp'
import lake800Avif from '../assets/photos/lake-800.avif'
import lake800Webp from '../assets/photos/lake-800.webp'
import lake1400Avif from '../assets/photos/lake-1400.avif'
import lake1400Webp from '../assets/photos/lake-1400.webp'
import meadow800Avif from '../assets/photos/meadow-800.avif'
import meadow800Webp from '../assets/photos/meadow-800.webp'
import meadow1400Avif from '../assets/photos/meadow-1400.avif'
import meadow1400Webp from '../assets/photos/meadow-1400.webp'

type Community = {
  name: string
  role: string
  year: string
  description: string
  /** Card colour. Warm, mid-dark tones so the white title stays readable. */
  tone: string
  photo: { avif: [string, string]; webp: [string, string]; alt: string } // [800w, 1400w]
  /** Optional tilted badge on the card's lower right, shown while the card is active. */
  sticker?: { title: string; subtitle: string }
  links: { label: string; href: string; external?: boolean }[]
}

// Placeholder content (copy, links, photos) until the real communities are ready.
const COMMUNITIES: Community[] = [
  {
    name: 'Hack Canada',
    role: 'Founder',
    year: '2026',
    description:
      "One of Canada's largest hackathons. I founded it and ran it end to end: sponsors, venue, judging and a few hundred hackers.",
    tone: 'rgb(168 97 63)',
    photo: {
      avif: [hackCanada800Avif, hackCanada1400Avif],
      webp: [hackCanada800Webp, hackCanada1400Webp],
      alt: 'The Hack Canada team posing together',
    },
    sticker: { title: 'Founder', subtitle: 'Hack Canada 2026' },
    links: [
      { label: 'Read the writeup →', href: '#' },
      { label: 'hackcanada.org ↗', href: '#', external: true },
    ],
  },
  {
    name: 'HNA',
    role: 'Community',
    year: '2026',
    description: 'The most comprehensive list of hackathons across North America, kept up by the people who go to them.',
    tone: 'rgb(170 134 92)',
    photo: {
      avif: [dinner800Avif, dinner1400Avif],
      webp: [dinner800Webp, dinner1400Webp],
      alt: 'A big group of friends around a long table',
    },
    links: [{ label: 'Read the writeup →', href: '#' }],
  },
  {
    name: 'Community Three',
    role: 'Organizer',
    year: '2025',
    description: 'A placeholder for a third community. One or two sentences on what it is and what I did there.',
    tone: 'rgb(118 113 76)',
    photo: {
      avif: [lake800Avif, lake1400Avif],
      webp: [lake800Webp, lake1400Webp],
      alt: 'A calm lake below white rock cliffs',
    },
    links: [{ label: 'Read the writeup →', href: '#' }],
  },
  {
    name: 'Community Four',
    role: 'Member',
    year: '2025',
    description: 'A placeholder for a fourth community. One or two sentences on what it is and what I did there.',
    tone: 'rgb(150 104 92)',
    photo: {
      avif: [canoe800Avif, canoe1400Avif],
      webp: [canoe800Webp, canoe1400Webp],
      alt: 'Paddling a canoe down a still river',
    },
    links: [{ label: 'Read the writeup →', href: '#' }],
  },
  {
    name: 'Community Five',
    role: 'Member',
    year: '2024',
    description: 'A placeholder for a fifth community. One or two sentences on what it is and what I did there.',
    tone: 'rgb(110 82 64)',
    photo: {
      avif: [meadow800Avif, meadow1400Avif],
      webp: [meadow800Webp, meadow1400Webp],
      alt: 'A grassy wetland meadow ringed by pine trees',
    },
    links: [{ label: 'Read the writeup →', href: '#' }],
  },
]

const COUNT = COMMUNITIES.length
// Blank slabs after the last real card, so the stack keeps receding into the page.
const GHOSTS = 14

// How far a leaving card slides left, in card widths. A drag of this length moves the stack on
// by one card, so the leaving card stays under the cursor.
const LEAVE_SHIFT = 0.6
// Pointer travel, in px, before a press counts as a drag and not a click.
const DRAG_THRESHOLD = 5
// How far past the first or last card a drag can pull, in cards, and how hard it resists.
const OVERDRAG = 0.2
// On release, the drag's speed is carried on for this long to pick the card to settle on.
const FLICK_MS = 200
// Time constant of the glide to the settled card.
const EASE_MS = 110

// The stack turns further away when there's less room to the right of the active card.
const MIN_ANGLE = 44 // deg
const MAX_ANGLE = 70
// Share of that room the front stack card takes up; the cards behind it peek out of the rest.
const STACK_FILL = 0.68
// How many cards' right edges peek out before the stack reaches the window edge.
const SLIVERS = 6

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)

/** Up to 2 decimals, so the style strings stay short. */
const r2 = (n: number) => Math.round(n * 100) / 100

const srcSet = ([small, large]: [string, string]) => `${small} 800w, ${large} 1400w`
// The photo is 92% of a card, which is at most min(40rem, 42vw) wide in the stack.
const PHOTO_SIZES = '(min-width: 64rem) min(37rem, 39vw), 92vw'

/** The stack's measurements, in px and degrees, for the current card and window size. */
type Layout = { size: number; front: number; angle: number; stepX: number; stepZ: number }

/**
 * Fits the stack into the space between the active card and the window's right edge, which is
 * also where the slot's perspective vanishes (see .community-slot in index.css).
 */
function measure(slot: HTMLElement): Layout {
  const size = slot.offsetWidth
  const style = getComputedStyle(slot)
  const perspective = parseFloat(style.perspective) || size * 2.65
  const vanish = parseFloat(style.perspectiveOrigin) || size * 2
  const front = size * 1.05 // the front stack card's left edge, just past the slot
  const room = Math.max(vanish - front, size * 0.3)

  // On-screen width of the front stack card when it's turned `deg` away.
  const shown = (deg: number) => {
    const rad = (deg * Math.PI) / 180
    const scale = perspective / (perspective + size * Math.sin(rad))
    return room - (room - size * Math.cos(rad)) * scale
  }
  // `shown` shrinks as the angle grows, so bisect for the angle that fills STACK_FILL of the room.
  const want = room * STACK_FILL
  let lo = MIN_ANGLE
  let hi = MAX_ANGLE
  if (shown(lo) <= want) hi = lo
  else if (shown(hi) >= want) lo = hi
  for (let i = 0; i < 16 && hi - lo > 0.05; i++) {
    const mid = (lo + hi) / 2
    if (shown(mid) > want) lo = mid
    else hi = mid
  }
  const angle = (lo + hi) / 2

  const depth = size * Math.cos((angle * Math.PI) / 180)
  return { size, front, angle, stepX: Math.max(room - depth, size * 0.12) / SLIVERS, stepZ: size * 0.22 }
}

/**
 * Where a card sits for a given offset from the active card, `d` (card index minus stack
 * position). Every value is continuous in `d`, so dragging moves each card smoothly between
 * these poses:
 *   d <= -1      gone, off to the left
 *   -1 < d < 0   leaving: slides left and back, fading out
 *   d = 0        active: flat, in the slot
 *   0 < d < 1    arriving: swings flat out of the front of the stack
 *   d >= 1       in the stack: turned away to the right, each one further back and paler
 */
function pose(d: number, { size, front, angle, stepX, stepZ }: Layout) {
  if (d >= 1) {
    const k = d - 1
    return { x: front + k * stepX, z: -k * stepZ, angle, opacity: 1, veil: Math.min(0.6, k * 0.035) }
  }
  if (d >= 0) return { x: d * front, z: 0, angle: d * angle, opacity: 1, veil: 0 }
  const k = -d
  return {
    x: -k * size * LEAVE_SHIFT,
    z: -k * size * 0.3,
    angle: 0,
    opacity: Math.max(0, 1 - k * 1.25),
    veil: k * 0.3,
  }
}

function CommunityCard({ community }: { community: Community }) {
  const { name, tone, photo } = community
  return (
    <div className="community-card" style={{ '--tone': tone } as CSSProperties}>
      <picture>
        <source type="image/avif" srcSet={srcSet(photo.avif)} sizes={PHOTO_SIZES} />
        <source type="image/webp" srcSet={srcSet(photo.webp)} sizes={PHOTO_SIZES} />
        <img
          src={photo.webp[0]}
          alt={photo.alt}
          loading="lazy"
          decoding="async"
          draggable={false}
          className="community-card-photo"
        />
      </picture>
      <p className="community-card-title">{name}</p>
    </div>
  )
}

function Sticker({ sticker, tone }: { sticker: NonNullable<Community['sticker']>; tone: string }) {
  return (
    <div className="community-sticker" style={{ color: tone }}>
      <p className="text-[1.05em] leading-tight font-medium tracking-wide uppercase">{sticker.title}</p>
      <p className="text-[0.7em] leading-tight tracking-[0.12em] uppercase">{sticker.subtitle}</p>
    </div>
  )
}

function Caption({ community }: { community: Community }) {
  return (
    <>
      <div className="flex items-baseline justify-between gap-4">
        <p className="text-base text-neutral-900">{community.name}</p>
        <p className="shrink-0 text-sm text-neutral-500">
          {community.role} · {community.year}
        </p>
      </div>
      <p className="mt-1.5 text-base leading-6">{community.description}</p>
      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-neutral-700">
        {community.links.map((link) => (
          <a
            key={link.label}
            href={link.href}
            {...(link.external ? { target: '_blank', rel: 'noreferrer' } : {})}
            className="underline decoration-neutral-300 underline-offset-4 transition-colors hover:decoration-neutral-500"
          >
            {link.label}
          </a>
        ))}
      </div>
    </>
  )
}

/**
 * Desktop: the active card sits flat in the middle of the window with its caption below, and
 * the rest recede in a 3D stack off to the right edge. Drag the cards left to bring the next
 * one forward and right to go back, or click a card in the stack to jump to it.
 *
 * Card poses are written straight to the DOM in an animation frame (no React render per
 * frame); React only re-renders when the active card, and so the caption, changes.
 */
function DragStack() {
  const slotRef = useRef<HTMLDivElement>(null)
  const captionRef = useRef<HTMLDivElement>(null)
  const cardRefs = useRef<(HTMLDivElement | null)[]>([])
  const [active, setActive] = useState(0)

  useEffect(() => {
    const slot = slotRef.current
    const caption = captionRef.current
    if (!slot || !caption) return

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let layout = measure(slot)
    let target = 0 // the card the stack is settling on, or the dragged position
    let current = 0 // the position that's drawn
    let activeIndex = 0
    let frame = 0
    let frameTime = 0
    let drag: {
      pointer: number
      /** Index of the real card under the press, for a click that never becomes a drag. */
      pressed: number | null
      moved: boolean
      startX: number
      startPosition: number
      lastX: number
      lastTime: number
      /** Cards per ms, smoothed. */
      velocity: number
    } | null = null

    const render = (position: number) => {
      cardRefs.current.forEach((card, i) => {
        if (!card) return
        const d = i - position
        const hidden = d <= -1 || d > GHOSTS + 3
        card.style.visibility = hidden ? 'hidden' : ''
        if (hidden) return
        const { x, z, angle, opacity, veil } = pose(d, layout)
        card.style.transform = `translate3d(${r2(x)}px, 0, ${r2(z)}px) rotateY(${r2(angle)}deg)`
        card.style.opacity = String(r2(opacity))
        card.style.zIndex = String(d < 0 ? 0 : 1000 - Math.round(d * 10))
        card.style.setProperty('--veil', String(r2(veil)))
        card.style.setProperty('--sticker', String(r2(clamp(1 - Math.abs(d) * 3, 0, 1))))
      })

      // The caption fades out as a card leaves and back in, with the new text, as the next settles.
      const nearest = clamp(Math.round(position), 0, COUNT - 1)
      const settled = 1 - clamp(Math.abs(position - nearest) * 2.5, 0, 1)
      caption.style.opacity = String(r2(settled))
      caption.style.transform = `translateY(${r2((1 - settled) * 6)}px)`
      if (nearest !== activeIndex) {
        activeIndex = nearest
        setActive(nearest)
      }
    }

    // Ease the drawn position towards the target. While dragging the two are equal, so this
    // just draws once per frame.
    const tick = (time: number) => {
      const dt = clamp(time - frameTime, 0, 64)
      frameTime = time
      current += (target - current) * (1 - Math.exp(-dt / EASE_MS))
      if (Math.abs(target - current) < 0.0005) current = target
      render(current)
      frame = current === target ? 0 : requestAnimationFrame(tick)
    }

    const schedule = () => {
      if (frame) return
      frameTime = performance.now()
      frame = requestAnimationFrame(tick)
    }

    const goTo = (index: number) => {
      target = clamp(index, 0, COUNT - 1)
      if (reduceMotion.matches) current = target
      schedule()
    }

    const onPointerDown = (event: PointerEvent) => {
      if (drag || (event.pointerType === 'mouse' && event.button !== 0)) return
      const card = (event.target as Element).closest<HTMLElement>('[data-index]')
      drag = {
        pointer: event.pointerId,
        pressed: card ? Number(card.dataset.index) : null,
        moved: false,
        startX: event.clientX,
        startPosition: current,
        lastX: event.clientX,
        lastTime: event.timeStamp,
        velocity: 0,
      }
      // Keeps the drag going when the pointer leaves the cards.
      slot.setPointerCapture(event.pointerId)
    }

    const onPointerMove = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.pointer) return
      if (!drag.moved) {
        if (Math.abs(event.clientX - drag.startX) < DRAG_THRESHOLD) return
        // Start from here, so the cards don't jump by the threshold, or by however far a glide
        // that was still running has moved since the press.
        drag.moved = true
        drag.startX = drag.lastX = event.clientX
        drag.startPosition = current
        drag.lastTime = event.timeStamp
        slot.classList.add('is-dragging')
      }

      const perCard = layout.size * LEAVE_SHIFT
      const dt = event.timeStamp - drag.lastTime
      if (dt > 0) {
        const velocity = (drag.lastX - event.clientX) / perCard / dt
        drag.velocity += (velocity - drag.velocity) * 0.5
        drag.lastX = event.clientX
        drag.lastTime = event.timeStamp
      }

      // Dragging left moves forward. Past either end the stack follows only a little.
      const position = drag.startPosition + (drag.startX - event.clientX) / perCard
      const over = position - clamp(position, 0, COUNT - 1)
      current = target = clamp(position, 0, COUNT - 1) + clamp(over * 0.25, -OVERDRAG, OVERDRAG)
      schedule()
    }

    const onPointerEnd = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.pointer) return
      const { moved, pressed, velocity, lastTime } = drag
      const released = event.type === 'pointerup'
      drag = null
      slot.classList.remove('is-dragging')

      if (!moved) {
        // A click: bring the clicked card forward.
        if (released && pressed !== null) goTo(pressed)
        return
      }
      // Settle on the nearest card, or one further on if the drag was still moving on release.
      const nearest = Math.round(current)
      const flick = released && event.timeStamp - lastTime < 100 ? velocity * FLICK_MS : 0
      goTo(clamp(Math.round(current + flick), nearest - 1, nearest + 1))
    }

    const relayout = () => {
      layout = measure(slot)
      render(current)
    }
    const resize = new ResizeObserver(relayout)
    resize.observe(slot)

    render(current)
    slot.addEventListener('pointerdown', onPointerDown)
    slot.addEventListener('pointermove', onPointerMove)
    slot.addEventListener('pointerup', onPointerEnd)
    slot.addEventListener('pointercancel', onPointerEnd)
    // The window's width moves the vanishing point even when the card stays the same size.
    window.addEventListener('resize', relayout)
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      slot.removeEventListener('pointerdown', onPointerDown)
      slot.removeEventListener('pointermove', onPointerMove)
      slot.removeEventListener('pointerup', onPointerEnd)
      slot.removeEventListener('pointercancel', onPointerEnd)
      window.removeEventListener('resize', relayout)
    }
  }, [])

  return (
    <>
      {/* Full-bleed so the stack can run to the window edge, where it fades out. */}
      <div className="community-port mx-[calc(50%-50vw)]">
        <div ref={slotRef} aria-hidden className="community-slot mx-auto">
          {COMMUNITIES.map((community, i) => (
            <div
              key={community.name}
              ref={(el) => {
                cardRefs.current[i] = el
              }}
              data-index={i}
              data-active={i === active ? '' : undefined}
              className="community-pose"
            >
              <CommunityCard community={community} />
              {community.sticker && <Sticker sticker={community.sticker} tone={community.tone} />}
            </div>
          ))}
          {Array.from({ length: GHOSTS }, (_, g) => (
            <div
              key={`ghost-${g}`}
              ref={(el) => {
                cardRefs.current[COUNT + g] = el
              }}
              className="community-pose"
            >
              <div className="community-card community-card-ghost" />
            </div>
          ))}
        </div>
      </div>

      <div ref={captionRef} aria-live="polite" className="community-caption mx-auto mt-6">
        <Caption community={COMMUNITIES[active]} />
      </div>
    </>
  )
}

/** Narrow screens: no stack or dragging, just each card and its caption in turn. */
function CardList() {
  return (
    <ul className="space-y-12">
      {COMMUNITIES.map((community) => (
        <li key={community.name}>
          <div className="relative aspect-square" style={{ '--sticker': 1 } as CSSProperties}>
            <CommunityCard community={community} />
            {community.sticker && <Sticker sticker={community.sticker} tone={community.tone} />}
          </div>
          <div className="mt-4">
            <Caption community={community} />
          </div>
        </li>
      ))}
    </ul>
  )
}

const WIDE_QUERY = '(min-width: 64rem)'

function subscribeWide(onChange: () => void) {
  const query = window.matchMedia(WIDE_QUERY)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

function CommunityStack() {
  const wide = useSyncExternalStore(subscribeWide, () => window.matchMedia(WIDE_QUERY).matches)
  return wide ? <DragStack /> : <CardList />
}

export default CommunityStack
