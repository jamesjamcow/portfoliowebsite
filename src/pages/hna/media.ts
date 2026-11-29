import type { Picture } from '../../components/Writeup'
import adminImportLargeAvif from '../../assets/hna/admin-import-large.avif'
import adminImportLargeWebp from '../../assets/hna/admin-import-large.webp'
import adminImportSmallAvif from '../../assets/hna/admin-import-small.avif'
import adminImportSmallWebp from '../../assets/hna/admin-import-small.webp'
import catalogFiltersLargeAvif from '../../assets/hna/catalog-filters-large.avif'
import catalogFiltersLargeWebp from '../../assets/hna/catalog-filters-large.webp'
import catalogFiltersSmallAvif from '../../assets/hna/catalog-filters-small.avif'
import catalogFiltersSmallWebp from '../../assets/hna/catalog-filters-small.webp'
import catalogLargeAvif from '../../assets/hna/catalog-large.avif'
import catalogLargeWebp from '../../assets/hna/catalog-large.webp'
import catalogSmallAvif from '../../assets/hna/catalog-small.avif'
import catalogSmallWebp from '../../assets/hna/catalog-small.webp'
import discordReviewLargeAvif from '../../assets/hna/discord-review-large.avif'
import discordReviewLargeWebp from '../../assets/hna/discord-review-large.webp'
import discordReviewSmallAvif from '../../assets/hna/discord-review-small.avif'
import discordReviewSmallWebp from '../../assets/hna/discord-review-small.webp'
import landingDemoMp4 from '../../assets/hna/landing-demo.mp4'
import landingDemoPoster from '../../assets/hna/landing-demo-poster.webp'
import landingLargeAvif from '../../assets/hna/landing-large.avif'
import landingLargeWebp from '../../assets/hna/landing-large.webp'
import landingSmallAvif from '../../assets/hna/landing-small.avif'
import landingSmallWebp from '../../assets/hna/landing-small.webp'
import organizerCheckinLargeAvif from '../../assets/hna/organizer-checkin-large.avif'
import organizerCheckinLargeWebp from '../../assets/hna/organizer-checkin-large.webp'
import organizerCheckinSmallAvif from '../../assets/hna/organizer-checkin-small.avif'
import organizerCheckinSmallWebp from '../../assets/hna/organizer-checkin-small.webp'
import profileLargeAvif from '../../assets/hna/profile-large.avif'
import profileLargeWebp from '../../assets/hna/profile-large.webp'
import profileSmallAvif from '../../assets/hna/profile-small.avif'
import profileSmallWebp from '../../assets/hna/profile-small.webp'
import sidePanelLargeAvif from '../../assets/hna/side-panel-large.avif'
import sidePanelLargeWebp from '../../assets/hna/side-panel-large.webp'
import sidePanelSmallAvif from '../../assets/hna/side-panel-small.avif'
import sidePanelSmallWebp from '../../assets/hna/side-panel-small.webp'

/**
 * Screenshots for the HNA write-up, captured from a local Haethon build (raw PNGs and a
 * manifest of what's real vs fixture data live outside the repo, in ~/Documents/HNA).
 */
export const MEDIA: Record<
  | 'landing'
  | 'catalog'
  | 'catalogFilters'
  | 'sidePanel'
  | 'adminImport'
  | 'discordReview'
  | 'organizerCheckin'
  | 'profile',
  Picture
> = {
  landing: { avif: [landingSmallAvif, landingLargeAvif], webp: [landingSmallWebp, landingLargeWebp], width: 2000, height: 1250 },
  catalog: { avif: [catalogSmallAvif, catalogLargeAvif], webp: [catalogSmallWebp, catalogLargeWebp], width: 2000, height: 1305 },
  catalogFilters: {
    avif: [catalogFiltersSmallAvif, catalogFiltersLargeAvif],
    webp: [catalogFiltersSmallWebp, catalogFiltersLargeWebp],
    width: 2000,
    height: 1250,
  },
  sidePanel: { avif: [sidePanelSmallAvif, sidePanelLargeAvif], webp: [sidePanelSmallWebp, sidePanelLargeWebp], width: 2000, height: 1250 },
  adminImport: {
    avif: [adminImportSmallAvif, adminImportLargeAvif],
    webp: [adminImportSmallWebp, adminImportLargeWebp],
    width: 2000,
    height: 1326,
  },
  discordReview: {
    avif: [discordReviewSmallAvif, discordReviewLargeAvif],
    webp: [discordReviewSmallWebp, discordReviewLargeWebp],
    width: 1680,
    height: 1172,
  },
  organizerCheckin: {
    avif: [organizerCheckinSmallAvif, organizerCheckinLargeAvif],
    webp: [organizerCheckinSmallWebp, organizerCheckinLargeWebp],
    width: 2000,
    height: 1250,
  },
  profile: { avif: [profileSmallAvif, profileLargeAvif], webp: [profileSmallWebp, profileLargeWebp], width: 1840, height: 2000 },
}

/** The landing page's scripted catalog demo, recorded at 1440×900 and cropped to its content. */
export const LANDING_DEMO = { src: landingDemoMp4, poster: landingDemoPoster, width: 1380, height: 660 }
