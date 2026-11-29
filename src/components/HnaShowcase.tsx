import { MEDIA } from '../pages/hna/media'

const { catalog } = MEDIA

// Dark brown base. The bottom fade uses the same colour so the screenshot sinks into it.
const BASE = '#1f1611'

// The screenshot is 80% of the card wide, so it needs about 40% of the viewport on the wide
// projects page and 80% on phones.
const SIZES = '(min-width: 40rem) 40vw, 80vw'

const srcSet = ([small, large]: [string, string]) =>
  `${small} ${catalog.width / 2}w, ${large} ${catalog.width}w`

/**
 * HNA's project card art: the hna.dev hackathons page tilted back
 * and bleeding off the bottom of a dark brown card, lit from above by a light brown glow.
 *
 * Everything is sized in container units (cqw = 1% of the card's width), so the composition
 * scales as one piece when the projects page grows the cards from compact to large.
 */
function HnaShowcase() {
  return (
    <div
      role="img"
      aria-label="The hna.dev hackathons page tilted back against a dark brown backdrop"
      className="@container relative aspect-video overflow-hidden rounded-lg"
      style={{ backgroundColor: BASE }}
    >
      {/* Light: a wide light brown wash from the top, with a tighter white hotspot in its middle. */}
      <div className="absolute inset-0 bg-radial-[ellipse_85%_75%_at_50%_0%] from-[rgb(200_168_128/0.7)] via-[rgb(186_150_108/0.2)] via-45% to-transparent to-75%" />
      <div className="absolute inset-0 bg-radial-[ellipse_45%_28%_at_50%_0%] from-white/35 to-transparent" />
      {/* Film grain on the glow, under the screenshot so the page itself stays sharp (index.css). */}
      <div className="hna-glow-grain" />

      {/* The screenshot, tilted back from its top edge. */}
      <div className="absolute inset-x-0 top-[9cqw] perspective-[140cqw]" aria-hidden>
        <div className="mx-auto w-[80cqw] origin-top rotate-x-[18deg] overflow-hidden rounded-t-[1.4cqw] border border-b-0 border-white/15 shadow-[0_-1.5cqw_6cqw_rgb(200_168_128/0.25)]">
          <picture>
            <source type="image/avif" srcSet={srcSet(catalog.avif)} sizes={SIZES} />
            <source type="image/webp" srcSet={srcSet(catalog.webp)} sizes={SIZES} />
            <img
              src={catalog.webp[1]}
              alt=""
              width={catalog.width}
              height={catalog.height}
              loading="lazy"
              decoding="async"
              className="block w-full brightness-[0.92]"
            />
          </picture>
        </div>
      </div>

      {/* Fade the lower half of the screenshot into the base colour. */}
      <div
        className="absolute inset-x-0 bottom-0 h-3/5"
        style={{ backgroundImage: `linear-gradient(to top, ${BASE} 8%, rgb(31 22 17 / 0.75) 40%, transparent)` }}
      />
    </div>
  )
}

export default HnaShowcase
