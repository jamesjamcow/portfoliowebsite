import { useState } from 'react'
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

type Slide = {
  alt: string
  avif: [string, string] // [800w, 1400w]
  webp: [string, string] // [800w, 1400w]
}

const SLIDES: Slide[] = [
  {
    alt: 'A calm lake below white rock cliffs, framed by pine branches',
    avif: [lake800Avif, lake1400Avif],
    webp: [lake800Webp, lake1400Webp],
  },
  {
    alt: 'A grassy wetland meadow ringed by pine trees under a cloudy sky',
    avif: [meadow800Avif, meadow1400Avif],
    webp: [meadow800Webp, meadow1400Webp],
  },
  {
    alt: 'The Hack Canada team posing together in an office at night',
    avif: [hackCanada800Avif, hackCanada1400Avif],
    webp: [hackCanada800Webp, hackCanada1400Webp],
  },
  {
    alt: 'A big group of friends around a long table at a restaurant',
    avif: [dinner800Avif, dinner1400Avif],
    webp: [dinner800Webp, dinner1400Webp],
  },
  {
    alt: 'Paddling a canoe down a still river that reflects the clouds',
    avif: [canoe800Avif, canoe1400Avif],
    webp: [canoe800Webp, canoe1400Webp],
  },
  {
    alt: 'Drinking from a camp mug by a lake at dusk, with the moon rising',
    avif: [sunset800Avif, sunset1400Avif],
    webp: [sunset800Webp, sunset1400Webp],
  },
]

// The carousel spans the 46rem content column minus its 1rem side padding.
const SIZES = '(min-width: 46rem) 44rem, calc(100vw - 2rem)'

const srcSet = ([small, large]: [string, string]) => `${small} 800w, ${large} 1400w`

function PhotoCarousel() {
  const count = SLIDES.length
  const [index, setIndex] = useState(0)
  // Only mount images for the current slide and its neighbours (plus any already shown),
  // so the first visit downloads 3 photos instead of all 6.
  const [mounted, setMounted] = useState(() => neighbours(0, count))

  const show = (next: number) => {
    setIndex(next)
    setMounted((prev) => new Set([...prev, ...neighbours(next, count)]))
  }
  const go = (delta: number) => show((index + delta + count) % count)

  return (
    <div className="relative aspect-video overflow-hidden rounded-lg bg-neutral-200">
      {SLIDES.map((slide, i) => (
        <div
          key={slide.alt}
          aria-hidden={i !== index}
          className={`absolute inset-0 transition-opacity duration-500 ${
            i === index ? 'opacity-100' : 'opacity-0'
          }`}
        >
          {mounted.has(i) && (
            <picture>
              <source type="image/avif" srcSet={srcSet(slide.avif)} sizes={SIZES} />
              <source type="image/webp" srcSet={srcSet(slide.webp)} sizes={SIZES} />
              <img
                src={slide.webp[1]}
                alt={slide.alt}
                decoding="async"
                fetchPriority={i === 0 ? 'high' : 'low'}
                draggable={false}
                className="size-full object-cover"
              />
            </picture>
          )}
        </div>
      ))}

      {/* Soft bottom shade so the white controls stay legible on bright photos. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/35 to-transparent"
      />

      <div className="absolute inset-x-0 bottom-4 flex items-center justify-center gap-3 text-white">
        <button
          type="button"
          aria-label="Previous photo"
          onClick={() => go(-1)}
          className="cursor-pointer px-1 opacity-80 transition-opacity hover:opacity-100"
        >
          <Arrow direction="left" />
        </button>
        <div className="flex items-center gap-1.5">
          {SLIDES.map((slide, i) => (
            <button
              key={slide.alt}
              type="button"
              aria-label={`Show photo ${i + 1} of ${count}`}
              aria-current={i === index}
              onClick={() => show(i)}
              className={`size-1.5 cursor-pointer rounded-full transition-colors ${
                i === index ? 'bg-white' : 'bg-white/50 hover:bg-white/75'
              }`}
            />
          ))}
        </div>
        <button
          type="button"
          aria-label="Next photo"
          onClick={() => go(1)}
          className="cursor-pointer px-1 opacity-80 transition-opacity hover:opacity-100"
        >
          <Arrow direction="right" />
        </button>
      </div>
    </div>
  )
}

function neighbours(i: number, count: number) {
  return new Set([(i - 1 + count) % count, i, (i + 1) % count])
}

function Arrow({ direction }: { direction: 'left' | 'right' }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={direction === 'left' ? 'rotate-180' : undefined}
    >
      <path d="M2 8h12M9 3l5 5-5 5" />
    </svg>
  )
}

export default PhotoCarousel
