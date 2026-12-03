/**
 * Shared constants and data for the Daedalus write-up, kept out of the component files so fast
 * refresh keeps working there.
 */

export const REPO = 'https://github.com/Hack-Canada/daedalus'
export const prHref = (n: number) => `${REPO}/pull/${n}`

/** Shared colours for this write-up: the site's tan wash and a deeper brown for emphasis. */
export const TAN = 'rgb(196 162 122)'
export const BROWN = 'rgb(150 110 72)'

/** The card every figure on this page sits in. */
export const PANEL = 'min-w-0 rounded-xl border border-neutral-900/10 bg-white/60 p-4 sm:p-5'

export const PHASES = [
  { id: 'pre-registration', name: 'Preregistration', short: 'Before', when: 'until Feb 5' },
  { id: 'registration-open', name: 'Applications open', short: 'Apps open', when: 'Feb 5 to 28' },
  { id: 'pre-event', name: 'Pre event', short: 'Pre event', when: 'Mar 1 to 6' },
  { id: 'during-event', name: 'During event', short: 'Event', when: 'Mar 6 to 8' },
  { id: 'post-event', name: 'Post event', short: 'After', when: 'from Mar 8' },
] as const

// Copied from config/phases.ts on main: 10 of its 18 switches, in plain words, one value per
// phase above. `changed` marks the ones flipped for "During event" while the event was running.
export const FEATURES: { label: string; on: boolean[]; changed?: string }[] = [
  { label: 'Make an account', on: [false, true, true, true, false], changed: 'Fri 4:49 pm' },
  { label: 'Save and submit an application', on: [false, true, false, false, false] },
  { label: 'RSVP', on: [false, true, true, true, false], changed: 'Fri 5:23 pm' },
  { label: 'See your application status', on: [true, true, true, true, false], changed: 'Fri 5:23 pm' },
  { label: 'Edit your profile', on: [false, true, true, true, false] },
  { label: 'Show your QR code', on: [false, false, true, true, false] },
  { label: 'Hacker package', on: [false, false, true, true, false] },
  { label: 'Volunteers scan QR codes', on: [false, false, false, true, false] },
  { label: 'Countdown', on: [true, true, true, false, false] },
  { label: 'Projects and wrap up', on: [false, false, false, false, true] },
]
