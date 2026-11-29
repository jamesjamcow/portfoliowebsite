import type { Picture } from '../../components/Writeup'
import signInSmallAvif from '../../assets/daedalus/sign-in-small.avif'
import signInSmallWebp from '../../assets/daedalus/sign-in-small.webp'
import signInLargeAvif from '../../assets/daedalus/sign-in-large.avif'
import signInLargeWebp from '../../assets/daedalus/sign-in-large.webp'
import applyTracksSmallAvif from '../../assets/daedalus/apply-tracks-small.avif'
import applyTracksSmallWebp from '../../assets/daedalus/apply-tracks-small.webp'
import applyTracksLargeAvif from '../../assets/daedalus/apply-tracks-large.avif'
import applyTracksLargeWebp from '../../assets/daedalus/apply-tracks-large.webp'
import applyFormSmallAvif from '../../assets/daedalus/apply-form-small.avif'
import applyFormSmallWebp from '../../assets/daedalus/apply-form-small.webp'
import applyFormLargeAvif from '../../assets/daedalus/apply-form-large.avif'
import applyFormLargeWebp from '../../assets/daedalus/apply-form-large.webp'
import applyTeamSmallAvif from '../../assets/daedalus/apply-team-small.avif'
import applyTeamSmallWebp from '../../assets/daedalus/apply-team-small.webp'
import applyTeamLargeAvif from '../../assets/daedalus/apply-team-large.avif'
import applyTeamLargeWebp from '../../assets/daedalus/apply-team-large.webp'
import dashboardSmallAvif from '../../assets/daedalus/dashboard-small.avif'
import dashboardSmallWebp from '../../assets/daedalus/dashboard-small.webp'
import dashboardLargeAvif from '../../assets/daedalus/dashboard-large.avif'
import dashboardLargeWebp from '../../assets/daedalus/dashboard-large.webp'
import scheduleSmallAvif from '../../assets/daedalus/schedule-small.avif'
import scheduleSmallWebp from '../../assets/daedalus/schedule-small.webp'
import scheduleLargeAvif from '../../assets/daedalus/schedule-large.avif'
import scheduleLargeWebp from '../../assets/daedalus/schedule-large.webp'
import qrCodeSmallAvif from '../../assets/daedalus/qr-code-small.avif'
import qrCodeSmallWebp from '../../assets/daedalus/qr-code-small.webp'
import qrCodeLargeAvif from '../../assets/daedalus/qr-code-large.avif'
import qrCodeLargeWebp from '../../assets/daedalus/qr-code-large.webp'
import scannerSmallAvif from '../../assets/daedalus/scanner-small.avif'
import scannerSmallWebp from '../../assets/daedalus/scanner-small.webp'
import scannerLargeAvif from '../../assets/daedalus/scanner-large.avif'
import scannerLargeWebp from '../../assets/daedalus/scanner-large.webp'
import challengesSmallAvif from '../../assets/daedalus/challenges-small.avif'
import challengesSmallWebp from '../../assets/daedalus/challenges-small.webp'
import challengesLargeAvif from '../../assets/daedalus/challenges-large.avif'
import challengesLargeWebp from '../../assets/daedalus/challenges-large.webp'
import shopSmallAvif from '../../assets/daedalus/shop-small.avif'
import shopSmallWebp from '../../assets/daedalus/shop-small.webp'
import shopLargeAvif from '../../assets/daedalus/shop-large.avif'
import shopLargeWebp from '../../assets/daedalus/shop-large.webp'
import profileSmallAvif from '../../assets/daedalus/profile-small.avif'
import profileSmallWebp from '../../assets/daedalus/profile-small.webp'
import profileLargeAvif from '../../assets/daedalus/profile-large.avif'
import profileLargeWebp from '../../assets/daedalus/profile-large.webp'
import pointsManagerSmallAvif from '../../assets/daedalus/points-manager-small.avif'
import pointsManagerSmallWebp from '../../assets/daedalus/points-manager-small.webp'
import pointsManagerLargeAvif from '../../assets/daedalus/points-manager-large.avif'
import pointsManagerLargeWebp from '../../assets/daedalus/points-manager-large.webp'

/**
 * Screenshots for the Daedalus write-up, captured from a local build of main against a throwaway
 * Postgres seeded with made-up hackers (raw PNGs and a manifest of what was faked live outside
 * the repo, in ~/Documents/Daedalus/writeup-screenshots). No production data appears in them.
 */
export const MEDIA: Record<
  'signIn' | 'applyTracks' | 'applyForm' | 'applyTeam' | 'dashboard' | 'schedule' | 'qrCode' | 'scanner' | 'challenges' | 'shop' | 'profile' | 'pointsManager',
  Picture
> = {
  signIn: {
    avif: [signInSmallAvif, signInLargeAvif],
    webp: [signInSmallWebp, signInLargeWebp],
    width: 2000,
    height: 1250,
  },
  applyTracks: {
    avif: [applyTracksSmallAvif, applyTracksLargeAvif],
    webp: [applyTracksSmallWebp, applyTracksLargeWebp],
    width: 2000,
    height: 1250,
  },
  applyForm: {
    avif: [applyFormSmallAvif, applyFormLargeAvif],
    webp: [applyFormSmallWebp, applyFormLargeWebp],
    width: 2000,
    height: 1800,
  },
  applyTeam: {
    avif: [applyTeamSmallAvif, applyTeamLargeAvif],
    webp: [applyTeamSmallWebp, applyTeamLargeWebp],
    width: 2000,
    height: 1250,
  },
  dashboard: {
    avif: [dashboardSmallAvif, dashboardLargeAvif],
    webp: [dashboardSmallWebp, dashboardLargeWebp],
    width: 2000,
    height: 1250,
  },
  schedule: {
    avif: [scheduleSmallAvif, scheduleLargeAvif],
    webp: [scheduleSmallWebp, scheduleLargeWebp],
    width: 2000,
    height: 1250,
  },
  qrCode: {
    avif: [qrCodeSmallAvif, qrCodeLargeAvif],
    webp: [qrCodeSmallWebp, qrCodeLargeWebp],
    width: 2000,
    height: 1250,
  },
  scanner: {
    avif: [scannerSmallAvif, scannerLargeAvif],
    webp: [scannerSmallWebp, scannerLargeWebp],
    width: 2000,
    height: 1250,
  },
  challenges: {
    avif: [challengesSmallAvif, challengesLargeAvif],
    webp: [challengesSmallWebp, challengesLargeWebp],
    width: 2000,
    height: 1250,
  },
  shop: {
    avif: [shopSmallAvif, shopLargeAvif],
    webp: [shopSmallWebp, shopLargeWebp],
    width: 2000,
    height: 1250,
  },
  profile: {
    avif: [profileSmallAvif, profileLargeAvif],
    webp: [profileSmallWebp, profileLargeWebp],
    width: 2000,
    height: 1250,
  },
  pointsManager: {
    avif: [pointsManagerSmallAvif, pointsManagerLargeAvif],
    webp: [pointsManagerSmallWebp, pointsManagerLargeWebp],
    width: 2000,
    height: 1250,
  },
}
