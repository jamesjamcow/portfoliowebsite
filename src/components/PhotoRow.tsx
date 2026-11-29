import { useEffect, useLayoutEffect, useRef, type CSSProperties } from 'react'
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
import sunset800Avif from '../assets/photos/sunset-800.avif'
import sunset800Webp from '../assets/photos/sunset-800.webp'
import sunset1400Avif from '../assets/photos/sunset-1400.avif'
import sunset1400Webp from '../assets/photos/sunset-1400.webp'

type Photo = {
  alt: string
  avif: [string, string] // [800w, 1400w]
  webp: [string, string] // [800w, 1400w]
  // Intrinsic size of the 1400w file, so the browser reserves each tile's width before it loads.
  width: number
  height: number
}

const PHOTOS: Photo[] = [
  {
    alt: 'A calm lake below white rock cliffs, framed by pine branches',
    avif: [lake800Avif, lake1400Avif],
    webp: [lake800Webp, lake1400Webp],
    width: 1400,
    height: 1050,
  },
  {
    alt: 'A grassy wetland meadow ringed by pine trees under a cloudy sky',
    avif: [meadow800Avif, meadow1400Avif],
    webp: [meadow800Webp, meadow1400Webp],
    width: 1400,
    height: 1050,
  },
  {
    alt: 'The Hack Canada team posing together in an office at night',
    avif: [hackCanada800Avif, hackCanada1400Avif],
    webp: [hackCanada800Webp, hackCanada1400Webp],
    width: 1400,
    height: 1050,
  },
  {
    alt: 'A big group of friends around a long table at a restaurant',
    avif: [dinner800Avif, dinner1400Avif],
    webp: [dinner800Webp, dinner1400Webp],
    width: 1400,
    height: 1113,
  },
  {
    alt: 'Paddling a canoe down a still river that reflects the clouds',
    avif: [canoe800Avif, canoe1400Avif],
    webp: [canoe800Webp, canoe1400Webp],
    width: 1400,
    height: 1050,
  },
  {
    alt: 'Drinking from a camp mug by a lake at dusk, with the moon rising',
    avif: [sunset800Avif, sunset1400Avif],
    webp: [sunset800Webp, sunset1400Webp],
    width: 1400,
    height: 1051,
  },
]

// Each photo is the same size the carousel was: the 46rem content column minus its 1rem side padding.
const SIZES = '(min-width: 46rem) 44rem, calc(100vw - 2rem)'

const srcSet = ([small, large]: [string, string]) => `${small} 800w, ${large} 1400w`

// The row is rendered three times over (clone, real, clone) so there is always a photo on
// both sides of the active one. Whenever scrolling settles in a clone copy, the scroller
// jumps instantly by one whole copy back into the middle, which looks identical, so the
// loop never runs out in either direction.
const COPIES = 3
const COUNT = PHOTOS.length
const SLIDES = Array.from({ length: COPIES }, (_, copy) =>
  PHOTOS.map((photo, i) => ({ photo, copy, index: copy * COUNT + i })),
).flat()
const isReal = (copy: number) => copy === 1

/** scrollLeft that centres slide `index`, which lines it up with the centred content column. */
function slideScrollLeft(scroller: HTMLElement, index: number) {
  const slide = scroller.children[index] as HTMLElement
  return slide.offsetLeft + slide.offsetWidth / 2 - scroller.clientWidth / 2
}

function nearestSlide(scroller: HTMLElement) {
  let best = 0
  let bestDistance = Infinity
  for (let i = 0; i < SLIDES.length; i++) {
    const distance = Math.abs(slideScrollLeft(scroller, i) - scroller.scrollLeft)
    if (distance < bestDistance) {
      best = i
      bestDistance = distance
    }
  }
  return best
}

function ArrowButton({ direction, onClick }: { direction: -1 | 1; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={direction < 0 ? 'Previous photo' : 'Next photo'}
      className="grid size-8 place-items-center rounded-full border border-neutral-300 bg-white/50 text-neutral-600 transition-colors hover:border-neutral-400 hover:text-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-400"
    >
      <svg viewBox="0 0 16 16" fill="none" aria-hidden className="size-4">
        <path
          d={direction < 0 ? 'M13 8H3m4-4L3 8l4 4' : 'M3 8h10M9 4l4 4-4 4'}
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  )
}

/**
 * Progressive blur to the right of the photo port: a stack of backdrop-blur layers, each
 * switched on a little further from the port than the last. Their blurs compound, so the
 * row is sharp at the port edge and reaches roughly 12px of blur at the window edge.
 */
const BLUR_STEPS = [0.5, 1, 2, 3, 5, 10] // px

function EdgeBlur() {
  return (
    <div aria-hidden className="photo-port-edge">
      {BLUR_STEPS.map((blur, i) => (
        <div
          key={blur}
          style={
            {
              '--blur': `${blur}px`,
              '--from': `${(i / BLUR_STEPS.length) * 100}%`,
              '--to': `${((i + 1) / BLUR_STEPS.length) * 100}%`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}

/**
 * An endlessly looping, horizontally scrolling row of photos. The active photo lines up
 * with the content column and the photos after it run off the right edge of the window. The arrow
 * buttons below slide it one photo at a time; trackpad, swipe and keyboard scrolling also
 * work and snap to a photo.
 *
 * The scroller is full-bleed (negative margins out to the viewport edges) and pads its
 * content box back in to the column, so `w-full` on each photo is the column width. Because
 * the scroller and the column share a centre, centre-snapping lines a photo up with the
 * column. The page root clips the horizontal overflow (`overflow-x-clip` in App), since
 * 100vw includes the vertical scrollbar.
 *
 * Only a "port" is shown (`.photo-port` in index.css): nothing left of the column, sharp
 * photos up to 1.15 photo widths from the column's left edge, then a blur and fade out to
 * the right edge of the window. The outer `@container` is the column, so `cqw` units in the
 * CSS measure photo widths. The port wrapper uses the same full-bleed margin/padding pair as
 * the scroller, so the scroller's percentages still resolve against the column. Its
 * vertical padding leaves room for the scroller's focus outline, which the mask would
 * otherwise clip.
 */
function PhotoRow() {
  const scrollerRef = useRef<HTMLDivElement>(null)
  // The slide we are scrolling to, so rapid clicks queue up instead of fighting the animation.
  const targetRef = useRef(COUNT)

  // Start on the first real photo, before paint so the clones never flash.
  useLayoutEffect(() => {
    const scroller = scrollerRef.current
    if (scroller) scroller.scrollLeft = slideScrollLeft(scroller, COUNT)
  }, [])

  // When scrolling stops on a clone, jump to the same photo in the real copy.
  useEffect(() => {
    const scroller = scrollerRef.current
    if (!scroller) return

    const settle = () => {
      let index = nearestSlide(scroller)
      if (index < COUNT) index += COUNT
      else if (index >= 2 * COUNT) index -= COUNT
      else {
        targetRef.current = index
        return
      }
      targetRef.current = index
      scroller.scrollTo({ left: slideScrollLeft(scroller, index), behavior: 'instant' })
    }

    if ('onscrollend' in window) {
      scroller.addEventListener('scrollend', settle)
      return () => scroller.removeEventListener('scrollend', settle)
    }

    // Older Safari has no `scrollend`; treat a short pause in scroll events as the end.
    let timer: ReturnType<typeof setTimeout> | undefined
    const onScroll = () => {
      clearTimeout(timer)
      timer = setTimeout(settle, 150)
    }
    scroller.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      clearTimeout(timer)
      scroller.removeEventListener('scroll', onScroll)
    }
  }, [])

  const go = (direction: -1 | 1) => {
    const scroller = scrollerRef.current
    if (!scroller) return
    const next = Math.min(Math.max(targetRef.current + direction, 0), SLIDES.length - 1)
    targetRef.current = next
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    scroller.scrollTo({
      left: slideScrollLeft(scroller, next),
      behavior: reduceMotion ? 'instant' : 'smooth',
    })
  }

  return (
    <div className="@container">
      <div className="photo-port relative -my-1.5 mx-[calc(50%-50vw)] px-[calc(50vw-50%)] py-1.5">
        <div
          ref={scrollerRef}
          role="region"
          aria-label="Photos"
          tabIndex={0}
          className="relative mx-[calc(50%-50vw)] flex snap-x snap-mandatory gap-3 overflow-x-auto px-[calc(50vw-50%)] [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neutral-400 [&::-webkit-scrollbar]:hidden"
        >
          {SLIDES.map(({ photo, copy, index }) => {
            // On screen at load: the first real photo, the one after it, and the clone peeking
            // in on the left. Clones share URLs with the real photos, so they come from cache.
            const visibleAtLoad = index >= COUNT - 1 && index <= COUNT + 1
            return (
              <picture
                key={`${copy}-${photo.alt}`}
                aria-hidden={isReal(copy) ? undefined : true}
                className="aspect-video w-full shrink-0 snap-center"
              >
                <source type="image/avif" srcSet={srcSet(photo.avif)} sizes={SIZES} />
                <source type="image/webp" srcSet={srcSet(photo.webp)} sizes={SIZES} />
                <img
                  src={photo.webp[1]}
                  alt={isReal(copy) ? photo.alt : ''}
                  width={photo.width}
                  height={photo.height}
                  loading={visibleAtLoad ? 'eager' : 'lazy'}
                  fetchPriority={index === COUNT ? 'high' : 'auto'}
                  decoding="async"
                  draggable={false}
                  className="size-full rounded-lg bg-neutral-200 object-cover"
                />
              </picture>
            )
          })}
        </div>
        <EdgeBlur />
      </div>

      <div className="mt-4 flex gap-2">
        <ArrowButton direction={-1} onClick={() => go(-1)} />
        <ArrowButton direction={1} onClick={() => go(1)} />
      </div>
    </div>
  )
}

export default PhotoRow
