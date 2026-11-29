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

/**
 * A horizontally scrolling row of photos. The first photo lines up with the left edge of
 * the content column and the row runs off the right edge of the window.
 *
 * The scroller itself is full-bleed (negative margins out to the viewport edges) and pads
 * its start back in to the column edge, so scrolled photos slide off the window's left edge
 * instead of being cut off at the column. The page root clips the horizontal overflow
 * (`overflow-x-clip` in App), since 100vw includes the vertical scrollbar.
 */
function PhotoRow() {
  return (
    <div
      role="region"
      aria-label="Photos"
      tabIndex={0}
      className="mx-[calc(50%-50vw)] flex gap-3 overflow-x-auto px-[calc(50vw-50%)] [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neutral-400 [&::-webkit-scrollbar]:hidden"
    >
      {PHOTOS.map((photo, i) => (
        // `w-full` resolves against the scroller's content box, which (after the padding
        // above) is exactly the column width, so each photo matches the old carousel.
        <picture key={photo.alt} className="aspect-video w-full shrink-0">
          <source type="image/avif" srcSet={srcSet(photo.avif)} sizes={SIZES} />
          <source type="image/webp" srcSet={srcSet(photo.webp)} sizes={SIZES} />
          <img
            src={photo.webp[1]}
            alt={photo.alt}
            width={photo.width}
            height={photo.height}
            // The first two are on screen at load; the rest load as they're scrolled near.
            loading={i < 2 ? 'eager' : 'lazy'}
            fetchPriority={i === 0 ? 'high' : 'auto'}
            decoding="async"
            draggable={false}
            className="size-full rounded-lg bg-neutral-200 object-cover"
          />
        </picture>
      ))}
    </div>
  )
}

export default PhotoRow
