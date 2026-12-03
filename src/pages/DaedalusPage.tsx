import { useEffect, type ReactNode } from 'react'
import {
  ArchitectureDiagram,
  CommitShare,
  DaylightSaving,
  JourneyDiagram,
  LaunchMonth,
  MigrationsDiagram,
  PhaseMatrix,
  SignInFit,
  TeamRules,
  TrackCompare,
  WeekendTimeline,
} from '../components/DaedalusDiagrams'
import { LockRace, PhaseExplorer, PhaseLadder, PointsSandbox } from '../components/DaedalusFigures'
import { PANEL, REPO, TAN } from '../components/DaedalusData'
import { Aside, Fig, MoreCode, Pr, ShotPair, Stats } from '../components/DaedalusKit'
import { C, Code, Figure, Section, SubHeading, TextLink, Toc, type TocEntry } from '../components/Writeup'
import { MEDIA } from './daedalus/media'

const TOC: TocEntry[] = [
  { id: 'team', label: 'Who built it' },
  { id: 'journey', label: 'A hacker’s season' },
  { id: 'built', label: 'How it’s put together' },
  { id: 'phases', label: 'One switchboard' },
  { id: 'weekend', label: 'Event weekend' },
  { id: 'points', label: 'Points' },
  { id: 'rebuild', label: 'Rebuilding for 2027' },
  { id: 'mine', label: 'My part' },
  { id: 'differently', label: 'What I’d do differently' },
]

const META: { label: string; value: ReactNode }[] = [
  { label: 'Timeline', value: 'Since October 2025, across two Hack Canada seasons' },
  { label: 'Role', value: 'Founder of Hack Canada; product lead for the portal, plus UI and branding PRs' },
  {
    label: 'Team',
    value: (
      <>
        <TextLink href="https://github.com/sohelshekhIn">Sohel Shekh</TextLink> (tech lead),{' '}
        <TextLink href="https://github.com/GuyOnWifi">Eason Huang</TextLink>,{' '}
        <TextLink href="https://github.com/naman-sonawane">Naman Sonawane</TextLink>, Rehatpreet Kaur,{' '}
        <TextLink href="https://github.com/faizm10">faizm10</TextLink>
      </>
    ),
  },
  {
    label: 'Stack',
    value: 'Next.js 15, React 19, TypeScript, Auth.js, Neon Postgres, Drizzle, AWS S3 and SES, Tailwind, Vercel',
  },
]

const MY_PRS: { n: number; merged: boolean; title: string; what: string }[] = [
  { n: 76, merged: true, title: 'Rebrand and sign in layout', what: 'New badge logo and favicon everywhere, beach artwork, and sign in that fits the window.' },
  { n: 74, merged: true, title: 'Track picker', what: 'New beaver art per card; hovering scales one card instead of resizing its neighbours.' },
  { n: 77, merged: true, title: 'Track copy', what: 'Each card states its tradeoff up front.' },
  { n: 81, merged: false, title: 'Application integrity', what: 'Revision numbers, row locks and 35 tests. Closed without merging.' },
]

const LESSONS: { title: string; body: ReactNode }[] = [
  {
    title: 'Measure before the event, not after',
    body: 'We know the peak was about 900 people at once, but nothing tells us how close the portal came to its limit. One load test of the check in path at twice the expected crowd would have told us.',
  },
  {
    title: 'Put the rules in the database',
    body: (
      <>
        The challenge route relies on a lock and a unique rule. Check ins rely on a duplicate check written in
        JavaScript, and the shop and the points cap read the hacker’s balance without locking it. A unique rule on{' '}
        <C>(userId, eventName)</C> and making changes to each hacker’s balance take turns (including the first
        one, before a balance row exists) would close both gaps, so the portal wouldn’t
        depend on volunteers never double scanning.
      </>
    ),
  },
  {
    title: 'Write the PR description',
    body: 'All 40 “Staging” PRs have an empty description, and the real changes are buried in squashed commit lists. Writing this page meant rebuilding event weekend from merge times and diffs, and the next team will have the same problem.',
  },
  {
    title: 'Test the paths that matter',
    body: 'Main has an assertion file for the application helpers and a development check of the phase order, but no test command and no CI beyond Vercel’s build. The 2027 season added much more timing sensitive code with teams, and tests that race team requests and accepts are where I’d start.',
  },
]

function DaedalusPage() {
  useEffect(() => {
    const previous = document.title
    document.title = 'Daedalus James Cao'
    return () => {
      document.title = previous
    }
  }, [])

  return (
    <article className="text-base leading-7">
      <Toc entries={TOC} />

      <header className="mt-14">
        <p className="text-xs font-medium tracking-wider text-neutral-500 uppercase">Hack Canada’s hacker portal</p>
        <h1 className="mt-2 font-serif text-3xl font-medium text-neutral-900">Daedalus</h1>
        <p className="mt-2 text-neutral-500">
          <TextLink href="https://app.hackcanada.org">app.hackcanada.org</TextLink> ·{' '}
          <TextLink href={REPO}>GitHub</TextLink> · <TextLink href="https://hackcanada.org">Hack Canada</TextLink>
        </p>

        <dl className="mt-8 grid gap-x-6 gap-y-3 text-sm leading-6 sm:grid-cols-[7rem_1fr]">
          {META.map(({ label, value }) => (
            <div key={label} className="contents">
              <dt className="text-neutral-500">{label}</dt>
              <dd className="-mt-3 text-neutral-700 sm:mt-0">{value}</dd>
            </div>
          ))}
        </dl>
      </header>

      <Figure
        wide
        image={MEDIA.signIn}
        alt="The Hack Canada 2027 sign in page: a beach illustration beside the sign in form, under a round blue badge logo"
      />

      <div className="mt-10 space-y-5">
        <p>
          Daedalus is the website every Hack Canada hacker lives in, from the day they make an account to the
          moment they spend their last prize point. You apply on it, find a team, RSVP and get the QR code we scan
          when you walk in. Once the event starts it also handles every meal and snack scan, challenge points, and
          a prize shop where you spend those points.
        </p>
      </div>

      <Stats
        items={[
          { value: '~900', label: 'people on it at once, at the Hack Canada 2026 peak' },
          { value: '~8,000', label: 'accounts made so far' },
          { value: '16', label: 'kinds of scan, from check in to the shop' },
          { value: '5', label: 'phases the portal moves through each season' },
        ]}
      />

      <p>
        This page walks through how it works, what happened to it during the event, and which parts I worked on.
        The short version of my role: I decided what the portal had to do and when. Most of the code is not mine.
      </p>

      <Section id="team" title="Who built it">
        <Fig
          caption={
            <>
              Commits on every branch of the repo as of December 2, 2026. “Five others” is Rehatpreet Kaur, Naman
              Sonawane, faizm10, one more contributor and one Copilot commit.
            </>
          }
        >
          <CommitShare />
        </Fig>
        <p>
          Sohel Shekh, our VP of Backend, built and ran Daedalus. He opened 74 of its 88 pull requests and merged
          nearly every deploy. Most changes went through a <C>staging</C> branch first, which is why 40 of those PRs
          are titled “Staging” and have no description.
        </p>
        <p>
          <TextLink href="https://github.com/GuyOnWifi">Eason Huang</TextLink> moved the app to Next 15 and React
          19 <Pr n={1} />, patched the React Server Components vulnerability (CVE-2025-66478) in December{' '}
          <Pr n={6} />, and built the first versions of challenges <Pr n={11} /> and the shop <Pr n={40} />.
          Rehatpreet Kaur added Google and GitHub sign in <Pr n={20} />.{' '}
          <TextLink href="https://github.com/naman-sonawane">Naman Sonawane</TextLink> polished the 2027
          application flow and redesigned the team pages and account emails <Pr n={65} /> <Pr n={67} />.
        </p>
        <p>
          My job was the product: what each phase of the season showed, what the application asked, and what we
          cut. For the 2027 season I also wrote and merged the branding and application UI changes myself (
          <TextLink href="#mine">more on those below</TextLink>).
        </p>
      </Section>

      <Section id="journey" title="A hacker’s season, start to finish">
        <p>
          Daedalus puts a hacker’s whole season behind one login. Before the event it’s a form and a waiting room.
          On the weekend it’s your ticket.
        </p>
        <Fig
          wide
          caption="Solid boxes are the main path. Dashed ones are optional ways to earn and spend points. Meals, snacks and the two extra scans need the door check in first: the scanner refuses a meal for someone who hasn’t checked in. Challenges, profiles and the shop don’t."
        >
          <JourneyDiagram />
        </Fig>
        <p>
          The ticket is a QR code. It links to your public profile, and it’s what volunteers scan at the door and
          at every meal. Challenges and the shop make their own codes: open a challenge or pick a prize and your
          screen shows a code with your user id and that challenge or item inside it, for a volunteer to scan.
        </p>
        <ShotPair
          items={[
            {
              image: MEDIA.dashboard,
              alt: 'The hacker dashboard during the event, with cards for the schedule, QR code, Devpost and the hacker package',
              label: 'Hacker dashboard',
            },
            {
              image: MEDIA.scanner,
              alt: "The organizer scanner's first screen: a grid of events to scan for, such as check in, meals, snacks, challenges and shop redemption",
              label: 'Volunteer scanner',
            },
          ]}
          caption="Both with sample data. Which dashboard cards show depends on the phase. Volunteers pick what they’re scanning for first: check in, six meals, five snack runs, two extras, challenges or the shop."
        />
      </Section>

      <Section id="built" title="How it’s put together">
        <p>
          Under the hood it’s one Next.js app on Vercel. The same app serves the pages hackers see, its 42 API
          routes, and the scanner page volunteers open on their phones. Everything that needs remembering, from
          accounts to scans to points, lives in one Postgres database on Neon.
        </p>
        <Fig wide>
          <ArchitectureDiagram />
        </Fig>
        <p>
          The emails are React Email templates sent through SES. Because a volunteer’s scan and a hacker’s
          dashboard read the same rows, there’s nothing to keep in sync between them.
        </p>
      </Section>

      <Section id="phases" title="One switchboard for the whole season">
        <p>
          The portal behaves differently across the season. Before applications open you can only look around.
          Then sign ups and applications open. Applications close before the event, the countdown disappears when
          doors open, and a projects card appears once it ends. All of that comes from one file, <C>config/phases.ts</C>: five
          phases, and a table of 18 settings for each one.
        </p>
        <Aside>
          It works like a theatre’s cue sheet. Nobody flips lights one by one during the show; the crew moves to
          the next cue, and the sheet says what’s on.
        </Aside>
        <Fig caption="Every on and off setting the code actually reads, as it is on main, with the 2026 dates. Pick a phase to see what it turns on. The table defines more, such as ones for QR codes and the scanner, but nothing in the repo reads them.">
          <PhaseExplorer />
        </Fig>
        <MoreCode summary="Show all five phases as one table">
          <PhaseMatrix />
        </MoreCode>

        <SubHeading>Who decides which phase it is</SubHeading>
        <p>
          Since the 2027 rebuild, every page asks for the current phase and gets its answer from a short list
          checked from the top. The first valid thing that’s set wins, and the calendar dates only count when
          nothing above them is set. That lets the team force a phase on a deploy, or preview one on a laptop,
          without touching the dates. In 2026 the list was shorter: only the deploy setting could override the
          dates.
        </p>
        <Fig caption="The order resolvePhase checks, top to bottom. Switch the overrides to see which one decides. The example phases are made up. On a developer’s laptop the preview defaults to applications open.">
          <PhaseLadder />
        </Fig>
        <MoreCode summary="Read the code (comments added): resolvePhase in config/phases.ts">
          <Code file="daedalus/config/phases.ts" lang="ts">{`
export function resolvePhase(input: {
  now: Date;
  dates: PhaseDates;
  cookiePhase?: string | null; // dev only: preview any phase from the browser
  envPhase?: string | null;    // FORCE_HACKATHON_PHASE on a deploy
  dbPhase?: string | null;     // manual override in the eventConfig row
}): HackathonPhase {
  if (input.cookiePhase && isHackathonPhase(input.cookiePhase)) {
    return input.cookiePhase;
  }

  if (input.envPhase && isHackathonPhase(input.envPhase)) {
    return input.envPhase;
  }

  if (input.dbPhase && isHackathonPhase(input.dbPhase)) {
    return input.dbPhase;
  }

  return phaseFromDates(input.now, input.dates);
}
`}</Code>
        </MoreCode>
        <p>
          In the 2026 season the dates and the switch table both lived in code, so changing what the portal did
          meant editing a line and deploying. You’ll see two of those deploys in the weekend log below. For 2027,
          Sohel moved the dates and the manual override into an <C>eventConfig</C> row in the database{' '}
          <Pr n={64} />. The portal reads it through a cache that refreshes at most every 30 seconds, so a page full
          of phase checks costs one cached query. If the database read fails, it falls back to the dates in code.
        </p>

        <SubHeading>An hour late</SubHeading>
        <p>
          The dates have a bug of their own. Each one is written with a fixed winter time offset, and daylight
          saving started at 2 am on the last day of the event.
        </p>
        <Fig caption="The event’s end time, as written in config/phases.ts. A fixed offset can’t follow the clocks when they change; a named time zone would have.">
          <DaylightSaving />
        </Fig>
      </Section>

      <Section id="weekend" title="Event weekend">
        <p>
          Applications opened on February 5. Over the next month, features reached the live site one merge at a
          time:
        </p>
        <Fig>
          <LaunchMonth />
        </Fig>
        <Figure
          wide
          image={MEDIA.schedule}
          alt="The event schedule: a timeline of workshops, meals and ceremonies across the weekend"
          caption="The schedule (sample data). It moved from a static file into the database in January, and since March 2 anyone with the link can open it."
        />
        <p>
          Hack Canada 2026 ran from Friday, March 6 at 4 pm to Sunday, March 8 at 4 pm. A PR adding the shop, points
          history and profile rewards merged four hours before doors opened, and production kept changing
          through the weekend:
        </p>
        <Fig
          wide
          caption="The six changes to main between noon Friday and the end of the event, placed by commit time (Eastern). The tan bar is the event; dashed lines are midnight. Four of the six changes landed before midnight on Friday."
        >
          <WeekendTimeline />
        </Fig>
        <p>
          The peak that weekend was about 900 people on the portal at once. Nothing in the repo measures load, and
          there was no load test beforehand, which is the first thing I’d change (
          <TextLink href="#differently">see the end</TextLink>).
        </p>
        <Figure
          image={MEDIA.qrCode}
          wide
          alt="A hacker's QR code page: the code with the Hack Canada badge in its centre, and Download and Send to Email buttons"
          caption="What everyone held up at the door. It’s the same code for check in and every meal."
        />
      </Section>

      <Section id="points" title="Earning and spending points">
        <p>
          Points are where timing matters most in Daedalus. Some challenges only pay out to the first few people
          who finish them, and volunteers scan at the same time all over the venue. If two volunteers scan two
          hackers for a challenge’s last spot at the same instant, only one should get it.
        </p>
        <Aside>
          The fix is a lock, which works like the one key to a café’s washroom. Whoever holds it goes in; everyone
          else waits by the counter until it comes back.
        </Aside>
        <Fig caption="A challenge that pays its first five finishers, with four already done. The real route locks the challenge’s row before it counts; the version without the lock shows what that line prevents.">
          <LockRace />
        </Fig>
        <p>
          A second guard sits in the database itself: a unique rule on <C>(userId, challengeId)</C> means the same
          hacker can never be paid twice for the same challenge, even if a volunteer scans them twice. What
          neither guard covers is the hacker’s balance itself, which is read without a lock (more on that{' '}
          <TextLink href="#differently">at the end</TextLink>).
        </p>
        <MoreCode summary="Read the code: the challenge route’s transaction">
          <Code file="daedalus/app/api/challenges/submit/route.ts" lang="ts">{`
return await db.transaction(async (tx) => {
  // 'for update' locks the row so other transactions waiting to
  // submit for this challenge will wait
  const [challenge] = await tx
    .select()
    .from(challenges)
    .where(eq(challenges.id, challengeId))
    .for("update");

  // ...already submitted? (a unique (userId, challengeId) constraint
  // backs this up), then count submissions against maxCompletions

  const remainingRoom = MAX_TOTAL_POINTS - currentPoints;
  const pointsToAward = Math.min(POINTS_PER_CHALLENGE, remainingRoom);

  await tx.insert(challengesSubmitted).values({ userId, challengeId });
  await tx
    .insert(userBalance)
    .values({ userId, points: pointsToAward })
    .onConflictDoUpdate({
      target: userBalance.userId,
      set: { points: sql\`\${userBalance.points} + \${pointsToAward}\` },
    });
  await tx.insert(pointsTransactions).values({ userId, points: pointsToAward, /* ... */ });
});
`}</Code>
        </MoreCode>

        <SubHeading>A ledger, not just a number</SubHeading>
        <p>
          Every change to a balance also writes a row to a ledger table, <C>pointsTransactions</C>, so any balance
          can be explained row by row, like a bank statement. That’s what made the Saturday points manager{' '}
          <Pr n={62} /> safe to ship in the middle of the event: an organizer’s correction is just one more row, up
          to 500 points either way, with an optional reason.
        </p>
        <p>
          At 11:52 pm on Friday, <Pr n={61} /> changed the rules. Until then each challenge paid whatever its own
          points column said. After it, every challenge paid up to 5, and only while your balance was under 250. The cap
          looks at your current balance, not what you’ve earned in total, so spending points in the shop makes room
          to earn more. Try it:
        </p>
        <Fig caption="A made up hacker run through the real rules from the challenge, profile visit, shop and points routes. The 50 point prize price is an example. Two paths skip the cap: profile visits and organizer adjustments.">
          <PointsSandbox />
        </Fig>
        <p>
          Profiles paid out too: 1 point for every four different hackers’ profiles you visited, where you’d find their
          skills and the conversation starters they’d filled in. The shop works like challenges from the other
          side. You pick a prize and show its code, an organizer scans it, and the route locks the item’s row so
          stock can’t go below zero, checks your balance, then writes a negative ledger row.
        </p>
        <Figure
          wide
          image={MEDIA.challenges}
          alt="The challenges page: a grid of challenge cards with point values and descriptions"
          caption="Challenges, with sample data. Each card can show the QR code a volunteer scans once you’re done."
        />
        <ShotPair
          items={[
            {
              image: MEDIA.profile,
              alt: 'A hacker profile with a bio, an Ask me about prompt, challenge points, skills and interests',
              label: 'Profile',
            },
            {
              image: MEDIA.shop,
              alt: 'The shop page: prizes with their point prices and remaining stock',
              label: 'Shop',
            },
          ]}
          caption="A profile for a made up hacker (the Ask me about line is the conversation starter from the March 5 launch), and the shop with sample items and a sample balance. The shop came out of the navigation on Saturday afternoon."
        />
        <Figure
          image={MEDIA.pointsManager}
          alt="The organizer points manager with a hacker selected, a points field, a reason and Give Points and Take Back Points buttons"
          caption="The points manager from Saturday morning, with a sample hacker. Every adjustment becomes a ledger row, along with the reason if the organizer gives one."
        />
      </Section>

      <Section id="rebuild" title="Rebuilding for 2027">
        <p>
          Hack Canada 2027 applications opened on October 14, 2026, on a portal that had been mostly rebuilt in
          the week before. The setup PR <Pr n={64} /> touched 161 files.
        </p>

        <SubHeading>Database changes you can review</SubHeading>
        <p>
          Until then the schema was applied with <C>drizzle-kit push</C>, which reshapes the live database to match
          the code and leaves no record of what it did. The first commit of the rebuild switched to generated SQL
          migrations checked into the repo, so that “schema changes are reviewed SQL instead of untracked drops.”
          The day after the setup PR merged, <Pr n={66} /> used that to delete columns we no longer collected. Fewer columns meant less
          personal data to protect.
        </p>
        <Fig caption="First the old way, then the nine migration files on main today, then the personal data columns dropped in #66.">
          <MigrationsDiagram />
        </Fig>

        <SubHeading>Three ways to apply</SubHeading>
        <p>
          The single application became three tracks. Each one asks for a bit more than the last, and its card
          says what you get for it.
        </p>
        <Fig caption="What each track asks for, with the line from its card. A team application needs 2 to 4 people.">
          <TrackCompare />
        </Fig>
        <Figure
          wide
          image={MEDIA.applyTracks}
          alt="The application picker: three cards for Quick, Normal and Team apps, each with a beaver illustration"
          caption="The track picker as hackers see it."
        />

        <SubHeading>Teams without double booking</SubHeading>
        <p>
          Teams bring the timing problem back. Whether you follow an invite link or find a public team, you send a
          request and the team’s owner accepts or declines it. Accepting locks the team’s row, counts its members
          again, and only then adds you, so even two accepts at the same instant can’t push a team past four. A
          separate rule in the database says a person can be in only one team, so if two owners accept the same
          person at once, the second one fails.
        </p>
        <Fig>
          <TeamRules />
        </Fig>
        <p>
          Join requests have a partial unique index on <C>(teamId, userId) WHERE status = 'pending'</C>. In plain
          terms, you can ask again after a decline, but you can never have two requests open for the same team.
        </p>
        <Figure
          wide
          image={MEDIA.applyTeam}
          alt="A team application page showing members, pending join requests and the shared team answers"
          caption="A team’s page, with made up members. Only the owner can accept or decline join requests, and the team can lock its shared answers."
        />
      </Section>

      <Section id="mine" title="My part">
        <p>
          My code in the repo is from launch week of the 2027 season. The first three PRs below merged on October
          14, the day applications opened. The fourth came after.
        </p>
        <ul className="grid gap-2 sm:grid-cols-2">
          {MY_PRS.map((item) => (
            <li key={item.n} className={PANEL}>
              <div className="flex items-baseline justify-between gap-3">
                <span className="font-medium text-neutral-900">{item.title}</span>
                <Pr n={item.n} />
              </div>
              <p className="mt-1 text-sm leading-6 text-neutral-600">{item.what}</p>
              <p
                className="mt-2 inline-block rounded-full px-2 py-px text-[11px] font-medium tracking-wide uppercase"
                style={
                  item.merged
                    ? { background: 'rgb(196 162 122 / 0.3)', color: 'rgb(110 80 50)' }
                    : { background: 'rgb(0 0 0 / 0.06)', color: 'rgb(115 115 115)' }
                }
              >
                {item.merged ? 'Merged Oct 14' : 'Closed, not merged'}
              </p>
            </li>
          ))}
        </ul>
        <p>
          The biggest one <Pr n={76} /> rebranded the portal: a new round badge logo and favicon everywhere the
          old beaver face appeared (navigation, profiles, QR codes, share images), and beach artwork on the sign in
          and sign up pages. It also fixed a layout bug. Sign in reserved the height of the longer sign up form, so
          it was taller than the window and scrolled.
        </p>
        <Fig caption="Sign in measured against an 862 px tall window, before and after #76. I checked sign up at sizes from 1512 × 806 down to 320 × 568.">
          <SignInFit />
        </Fig>
        <p>
          <Pr n={74} /> reworked the track picker. It has new beaver illustrations for each card, and hovering a
          card used to resize its neighbours. Now only the hovered card scales up, to 1.1, while the others keep
          their widths. The four team beavers also drift together when you hover their card. <Pr n={77} /> rewrote
          the card descriptions so each one states its tradeoff up front (“the most competitive”, “a better
          chance”, “the best chance”). I think that copy change mattered more than the art, because it’s what
          decides which track people pick.
        </p>
        <Figure
          image={MEDIA.applyForm}
          narrow
          alt="The Normal Apps application form, partway filled in, with the two short answer prompts"
          caption="The Normal track form. The project prompt now asks for links where you have them."
        />
        <p>
          After launch I opened one more PR <Pr n={81} />, about application integrity. A late autosave could
          overwrite answers that had already been submitted. Replacing a résumé could delete the file a saved draft
          still pointed to. Team answers were last write wins, and the custom auth endpoints didn’t check where
          requests came from. The PR added revision numbers, row locks and 35 tests, including ones that race
          real Postgres requests. We closed it without merging in November, so those fixes aren’t in production.
        </p>
      </Section>

      <Section id="differently" title="What I’d do differently">
        <ol className="grid gap-2 sm:grid-cols-2">
          {LESSONS.map((lesson, i) => (
            <li key={lesson.title} className={PANEL}>
              <p className="flex items-baseline gap-2">
                <span className="font-serif text-lg font-medium tabular-nums" style={{ color: TAN }}>
                  {i + 1}
                </span>
                <span className="font-medium text-neutral-900">{lesson.title}</span>
              </p>
              <p className="mt-1.5 text-sm leading-6 text-neutral-600">{lesson.body}</p>
            </li>
          ))}
        </ol>
        <p>
          Thanks to Sohel for building and carrying the portal through two seasons, to Eason, Naman, Rehatpreet and
          Faiz for their parts of it, and to every volunteer who scanned QR codes all weekend.
        </p>
      </Section>
    </article>
  )
}

export default DaedalusPage
