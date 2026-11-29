import { MEDIA } from '../pages/daedalus/media'
import type { Picture } from './Writeup'

// The portal's own near-black navy. The bottom fade uses the same colour so the screens sink into it.
const BASE = '#080c16'

// Each screen is about 70% of the card wide: ~35% of the viewport on the wide projects page,
// ~70% on phones.
const SIZES = '(min-width: 40rem) 35vw, 70vw'

const srcSet = (image: Picture, [small, large]: [string, string]) =>
  `${small} ${image.width / 2}w, ${large} ${image.width}w`

// Back to front. `left`/`top` are in cqw (1% of the card's width); `z` pushes the back screens away.
const SCREENS = [
// Each step shows the screen behind's page heading ("Hey there, Alex!", "Challenges") like a tab.
  { image: MEDIA.dashboard, left: 4, top: 4, z: -10 },
  { image: MEDIA.challenges, left: 15, top: 13, z: -5 },
  { image: MEDIA.shop, left: 26, top: 22, z: 0 },
]

/**
 * Daedalus's project card art: three portal screens (dashboard, challenges, prize shop) fanned
 * in a diagonal cascade, turned slightly away in 3D on a dark navy card lit by the portal's blue.
 *
 * Everything is sized in container units, so the composition scales as one piece when the
 * projects page grows the cards from compact to large (same approach as HnaShowcase).
 */
function DaedalusShowcase() {
  return (
    <div
      role="img"
      aria-label="Three Hack Canada portal screens fanned out: the hacker dashboard, the challenges board and the prize shop"
      className="@container relative aspect-video overflow-hidden rounded-lg"
      style={{ backgroundColor: BASE }}
    >
      {/* Light: a wide blue wash from the top left, with a tighter pale hotspot inside it. */}
      <div className="absolute inset-0 bg-radial-[ellipse_75%_70%_at_18%_0%] from-[rgb(26_140_255/0.55)] via-[rgb(26_110_220/0.16)] via-45% to-transparent to-75%" />
      <div className="absolute inset-0 bg-radial-[ellipse_38%_26%_at_22%_0%] from-[rgb(190_225_255/0.3)] to-transparent" />

      {/* The screens, turned away to the left and tipped back. */}
      <div className="absolute inset-0 perspective-[120cqw] perspective-origin-[30%_0%]" aria-hidden>
        <div className="absolute inset-0 transform-3d rotate-y-[9deg] rotate-x-[12deg] -rotate-z-[2deg]">
          {SCREENS.map(({ image, left, top, z }, index) => (
            <div
              key={index}
              className="absolute w-[68cqw] overflow-hidden rounded-[1.1cqw] border border-white/15 shadow-[0_2cqw_5cqw_rgb(0_0_0/0.6),0_0_4cqw_rgb(26_140_255/0.12)]"
              style={{ left: `${left}cqw`, top: `${top}cqw`, transform: `translateZ(${z}cqw)` }}
            >
              <picture>
                <source type="image/avif" srcSet={srcSet(image, image.avif)} sizes={SIZES} />
                <source type="image/webp" srcSet={srcSet(image, image.webp)} sizes={SIZES} />
                <img
                  src={image.webp[1]}
                  alt=""
                  width={image.width}
                  height={image.height}
                  loading="lazy"
                  decoding="async"
                  className="block w-full"
                />
              </picture>
            </div>
          ))}
        </div>
      </div>

      {/* Sink the bottom of the cascade into the base colour. */}
      <div
        className="absolute inset-x-0 bottom-0 h-2/5"
        style={{ backgroundImage: `linear-gradient(to top, ${BASE} 6%, rgb(8 12 22 / 0.6) 40%, transparent)` }}
      />
    </div>
  )
}

export default DaedalusShowcase
