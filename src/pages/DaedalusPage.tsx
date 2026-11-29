import { useEffect, type ReactNode } from 'react'
import { JourneyDiagram, PhaseMatrix, WeekendLog } from '../components/DaedalusDiagrams'
import { C, Code, Diagram, Figure, Section, SubHeading, TextLink, Toc, type TocEntry } from '../components/Writeup'
import { MEDIA } from './daedalus/media'

const REPO = 'https://github.com/Hack-Canada/daedalus'
const pr = (number: number) => `${REPO}/pull/${number}`

const TOC: TocEntry[] = [
  { id: 'team', label: 'Who built it' },
  { id: 'journey', label: 'One account, start to finish' },
  { id: 'phases', label: 'Five phases' },
  { id: 'weekend', label: 'Event weekend' },
  { id: 'points', label: 'Points' },
  { id: 'rebuild', label: 'Rebuilding for 2027' },
  { id: 'mine', label: 'My part' },
  { id: 'differently', label: 'What I’d do differently' },
]

const META: { label: string; value: ReactNode }[] = [
  { label: 'Timeline', value: 'October 2025 – November 2026, two Hack Canada seasons' },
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

const PR_LINK_CLASS =
  'text-neutral-500 underline decoration-neutral-300 underline-offset-4 transition-colors hover:text-neutral-700'

/** A small "#57" style link to a pull request. */
function Pr({ n }: { n: number }) {
  return (
    <a href={pr(n)} target="_blank" rel="noreferrer" className={PR_LINK_CLASS}>
      #{n}
    </a>
  )
}

function DaedalusPage() {
  useEffect(() => {
    const previous = document.title
    document.title = 'Daedalus — James Cao'
    return () => {
      document.title = previous
    }
  }, [])

  return (
    <article className="text-base leading-7">
      <Toc entries={TOC} />

      <header className="mt-14">
        <h1 className="font-serif text-3xl font-medium text-neutral-900">Daedalus</h1>
        <p className="mt-2 text-neutral-500">
          <TextLink href="https://app.hackcanada.org">app.hackcanada.org</TextLink> ·{' '}
          <TextLink href={REPO}>GitHub</TextLink> · <TextLink href="https://hackcanada.org">Hack Canada</TextLink>
        </p>

        <dl className="mt-8 grid gap-x-6 gap-y-3 text-sm leading-6 sm:grid-cols-[7rem_1fr]">
          {META.map(({ label, value }) => (
            <div key={label} className="contents">
              <dt className="text-neutral-400">{label}</dt>
              <dd className="-mt-3 text-neutral-700 sm:mt-0">{value}</dd>
            </div>
          ))}
        </dl>
      </header>

      <Figure
        wide
        image={MEDIA.signIn}
        alt="The Hack Canada 2027 sign-in page: a beach illustration beside the sign-in form, under a round blue badge logo"
      />

      <div className="mt-10 space-y-5">
        <p>
          Daedalus is the hacker portal for Hack Canada. You use it to make an account, apply, find a team,
          RSVP and get the QR code we scan when you walk in. Once the event starts it also handles every
          meal and snack scan, challenge points, and a prize shop where you spend those points. During Hack
          Canada 2026 it peaked at about 900 people using it at once, and about 8,000 people have made
          accounts on it so far.
        </p>
        <p>
          I founded Hack Canada, so I was the person deciding what the portal had to do and when. Most of
          the code is not mine. Sohel Shekh, our VP of Backend, wrote about 230 of its 278 commits. This is
          how the portal works, what happened to it during the event, and which parts I worked on.
        </p>
      </div>

      <Section id="team" title="Who built it">
        <p>
          Sohel built and ran Daedalus. He opened 64 of its 80 pull requests and merged nearly every deploy.
          Everything went through a <C>staging</C> branch first, which is why 38 of those PRs are titled
          "Staging" and have no description.
        </p>
        <p>
          <TextLink href="https://github.com/GuyOnWifi">Eason Huang</TextLink> moved the app to Next 15 and
          React 19 <Pr n={1} />, patched the React Server Components vulnerability (CVE-2025-66478) in December{' '}
          <Pr n={6} />, and built the first versions of challenges <Pr n={11} /> and the shop <Pr n={40} />.
          Rehatpreet Kaur added Google and GitHub sign-in <Pr n={20} />.{' '}
          <TextLink href="https://github.com/naman-sonawane">Naman Sonawane</TextLink> built most of the
          2027 application and team screens and the new account emails <Pr n={65} /> <Pr n={67} />.
        </p>
        <p>
          My job was the product. I decided what each phase of the season showed, what the application
          asked, and what we cut. For the 2027 season I also wrote and merged the branding and application UI
          changes myself (<TextLink href="#mine">more on those below</TextLink>).
        </p>
      </Section>

      <Section id="journey" title="One account, start to finish">
        <p>
          Daedalus puts a hacker's whole season behind one login, and QR codes tie the two halves together.
          Your main code is a link to your public profile, and it's what volunteers scan at the door and at
          every meal. Challenges and the shop make their own: open a challenge or pick a prize and your
          screen shows a code with your user id and that challenge or item in it, for a volunteer to scan.
        </p>
        <Diagram
          label="A hacker's path: account, application, decision, RSVP and QR code before the event; then check-in, meals and snacks, challenges, profile visits and the shop during the weekend."
          caption="Solid arrows are the required path. Dashed ones are optional ways to earn and spend points. Check-in has to happen first: the scanner refuses a meal for someone who hasn't checked in."
        >
          <JourneyDiagram />
        </Diagram>
        <p>
          It's a Next.js App Router app on Vercel with 42 route handlers, backed by Neon Postgres through
          Drizzle. Auth.js handles sessions, résumés go to S3, and the emails (verification codes, password
          resets, QR codes, reminders) are React Email templates sent through SES. The scanner is a page in
          the same app that reads QR codes from the device's camera.
        </p>
        <Figure
          wide
          image={MEDIA.dashboard}
          alt="The hacker dashboard during the event, with cards for the schedule, QR code, Devpost and the hacker package"
          caption="The dashboard during the event, filled with sample data. Which cards show depends on the phase."
        />
        <Figure
          image={MEDIA.scanner}
          alt="The organizer scanner's first screen: a grid of events to scan for, such as check-in, meals, snacks, challenges and shop redemption"
          caption="Volunteers pick what they're scanning for first (sample organizer account). There are 16 scan events: check-in, six meals, five snack runs, two extras, challenges and the shop."
        />
      </Section>

      <Section id="phases" title="Five phases, one table">
        <p>
          The portal behaves differently across the season. Before applications open you can only look
          around, then you can apply, in the days before the event your QR code appears, and on the weekend
          the scanner turns on. All of that comes from one file, <C>config/phases.ts</C>, which lists five phases
          and 18 feature flags for each.
        </p>
        <Diagram
          label="A matrix of nine portal features against the five phases: pre-registration, applications open, pre-event, during event and post-event. Dots mark which features are on in each phase."
          caption="Half of the 18 flags, as they are on main. The two notes are the changes made while the event was running."
        >
          <PhaseMatrix />
        </Diagram>
        <p>
          Every page and route asks for the current phase, and the answer is resolved in a fixed order. The
          first match wins:
        </p>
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
        <p>
          In the 2026 season the dates and the feature table both lived in code, so changing what the
          portal did meant changing a line and deploying. You'll see two of those deploys in the weekend log
          below. For 2027, Sohel moved the dates and the manual override into an <C>eventConfig</C> row{' '}
          <Pr n={64} />. It's read through Next's <C>unstable_cache</C> with a 30 second revalidate and a{' '}
          <C>event-phase</C> tag, so a whole page of phase checks costs one cached query, and if the
          database read fails the portal falls back to the dates in code.
        </p>
        <p>
          The dates have a bug of their own. Every one is written with a fixed <C>-05:00</C> offset, and
          daylight saving started at 2 am on the last day of the event. So the end time, written as 4 pm, was
          5 pm local time, and the portal switched to post-event an hour later than the file says.
        </p>
      </Section>

      <Section id="weekend" title="Event weekend">
        <p>
          Applications opened on February 5 at 2:21 pm. The commit was titled "APPS ARE LIVE". The month
          after that was a run of small launches, each its own deploy. The schedule went live on March 1,
          then took three hotfixes in four minutes that night. QR codes went live on March 3, with a button to
          email yourself a copy, and profiles went live on March 5.
        </p>
        <Figure
          wide
          image={MEDIA.schedule}
          alt="The event schedule: a timeline of workshops, meals and ceremonies across the weekend"
          caption="The schedule (sample data). It moved from a static file into the database in January, and as of March 2 anyone with the link can open it."
        />
        <p>
          Hack Canada 2026 ran from Friday, March 6 at 4 pm to Sunday, March 8 at 4 pm. The biggest PR of event
          week merged four hours before doors opened, and production kept changing through the weekend:
        </p>
        <figure className="my-8">
          <WeekendLog prHref={pr} />
          <figcaption className="mt-3 text-sm leading-6 text-neutral-500">
            What reached production between noon Friday and the end of the event, from the merge times on
            main (Eastern). The brown line marks the event itself.
          </figcaption>
        </figure>
        <p>
          The peak that weekend was about 900 people on the portal at once. Nothing in the repo measures
          load, and there was no load test beforehand, which is the first thing I'd change (see the end).
        </p>
        <Figure
          image={MEDIA.qrCode}
          wide
          alt="A hacker's QR code page: the code with the Hack Canada badge in its centre, and Download and Send to Email buttons"
          caption="What everyone held up at the door. It's the same code for check-in and every meal."
        />
      </Section>

      <Section id="points" title="Points nobody can spend twice">
        <p>
          The points system is the part of Daedalus with real concurrency. A volunteer scans your challenge
          code once you've finished it, and some challenges only pay out to the first few people, so two volunteers
          scanning two hackers at the same moment can't both take the last spot. The route takes a lock on
          the challenge row before it counts anything:
        </p>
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
        <p>
          Every change to a balance also writes a row to <C>pointsTransactions</C>, so the ledger can always
          explain a balance. That's what made the Saturday points manager <Pr n={62} /> safe to ship in the
          middle of the event: an organizer's correction is just another ledger row, capped at ±500, with an
          optional reason.
        </p>
        <p>
          The two constants in that excerpt are from 11:52 pm on Friday <Pr n={61} />. Until then each
          challenge paid whatever its own <C>points</C> column said. After that every challenge paid 5, and
          a challenge scan only paid out while your balance was under 250. The cap checks your current
          balance, not what you've earned in total, so spending points in the shop made room to earn more.
          Organizer adjustments skip the cap entirely.
        </p>
        <Figure
          wide
          image={MEDIA.challenges}
          alt="The challenges page: a grid of challenge cards with point values and descriptions"
          caption="Challenges, with sample data. Each card can show the QR code a volunteer scans once you're done."
        />
        <p>
          The shop works the same way from the other side. You pick a prize and show its code, an organizer
          scans it, and the route locks the item row so stock can't go below zero, checks your balance, then
          writes a negative ledger row. Profiles paid out too: 1 point for every four other hackers' profiles you
          visited, where you'd find their skills and the "conversation starters" they'd filled in.
        </p>
        <Figure
          wide
          image={MEDIA.profile}
          alt="A hacker profile with a bio, an Ask me about prompt, challenge points, skills and interests"
          caption="A profile, for a made-up hacker. The Ask me about line is the conversation starter from the March 5 launch."
        />
        <Figure
          image={MEDIA.shop}
          alt="The shop page: prizes with their point prices and remaining stock"
          caption="The shop, with sample items and a sample balance. It came out of the navigation on Saturday afternoon."
        />
        <Figure
          image={MEDIA.pointsManager}
          alt="The organizer points manager with a hacker selected, a points field, a reason and Give Points and Take Back Points buttons"
          caption="The points manager from Saturday morning, with a sample hacker. Every adjustment becomes a ledger row, along with the reason if the organizer gives one."
        />
      </Section>

      <Section id="rebuild" title="Rebuilding for 2027">
        <p>
          Hack Canada 2027 applications opened on October 14, 2026, on a portal that had been mostly
          rebuilt over the two weeks before. The setup PR <Pr n={64} /> touched 161 files.
        </p>

        <SubHeading>Migrations you can review</SubHeading>
        <p>
          Until then the schema was applied with <C>drizzle-kit push</C>, which changes the live database to
          match the code and leaves no record of what it did. The first commit of the rebuild replaced it with
          generated SQL migrations checked into the repo, so that "schema changes are reviewed SQL instead of
          untracked drops." The next one <Pr n={66} /> used that to delete columns we no longer collected:
          pronouns, phone number, gender, race, major and graduation year. Fewer columns meant less personal
          data to protect.
        </p>

        <SubHeading>Three ways to apply</SubHeading>
        <p>
          The single application became three tracks. Quick Apps asks for your basics and links, Normal Apps
          adds two short answers, and Team Apps has everyone answer a few questions individually and then
          write one shared answer together.
        </p>
        <Figure
          wide
          image={MEDIA.applyTracks}
          alt="The application picker: three cards for Quick, Normal and Team apps, each with a beaver illustration"
          caption="The track picker. Each card says what you give up and what you get: Quick is the most competitive, Team gives you the best chance."
        />
        <p>
          Teams bring the concurrency back. People join through an invite link or by asking to join a public
          team, a team holds at most four people, and you can only be on one. Joining locks your user row and
          then the team's row, always in that order, so two people can't both take a team's last seat and one
          person can't join two teams at once:
        </p>
        <Code file="daedalus/lib/db/queries/team.ts" lang="ts">{`
return await db.transaction(async (tx) => {
  await tx.execute(sql\`select "id" from "user" where "id" = \${userId} for update\`);

  const [member] = await tx.select(/* ... */).from(teamMembers).where(eq(teamMembers.userId, userId));
  if (member) return { success: false, message: "Leave your current team first." };

  // ...find the team by invite token or id, check it's public

  await tx.execute(sql\`select "id" from "team" where "id" = \${team.id} for update\`);
  const [countRow] = await tx
    .select({ count: sql<number>\`cast(count(*) as int)\` })
    .from(teamMembers)
    .where(eq(teamMembers.teamId, team.id));
  if (Number(countRow?.count ?? 0) >= MAX_TEAM_SIZE) {
    return { success: false, message: "This team is full." };
  }
  // ...
});
`}</Code>
        <p>
          Join requests have a partial unique index on <C>(teamId, userId) WHERE status = 'pending'</C>, so
          you can ask again after a decline but never have two requests open for the same team. You can have
          five pending requests at most, and once a team declines you there's a 24 hour cooldown before you
          can ask it again.
        </p>
        <Figure
          wide
          image={MEDIA.applyTeam}
          alt="A team application page showing members, pending join requests and the shared team answers"
          caption="A team's page, with made-up members. Only the owner can accept or decline join requests, and the team can lock its shared answers."
        />
      </Section>

      <Section id="mine" title="My part">
        <p>
          My code in the repo is from launch week of the 2027 season. Four PRs merged on October 14, the day
          applications opened.
        </p>
        <p>
          The biggest one <Pr n={76} /> rebranded the portal: a new round badge logo and favicon everywhere
          the old beaver face appeared (navigation, profiles, QR codes, share images), and beach artwork on
          the sign-in and sign-up pages. It also fixed a layout bug. Sign-in reserved the height of the
          longer sign-up form, so it measured 936 px tall in an 862 px window and scrolled. Both pages now
          fit the viewport. I checked sign-up at sizes from 1512 × 806 down to 320 × 568.
        </p>
        <p>
          <Pr n={74} /> reworked the track picker. It has new beaver illustrations for each card, and
          hovering a card used to resize its neighbours. Now only the hovered card scales up, to 1.1, while
          the others keep their widths. The four team beavers also drift together when you hover their card.{' '}
          <Pr n={77} /> rewrote the card descriptions so each one states its trade-off up front ("the most
          competitive", "a better chance", "the best chance"). I think that copy change mattered more than
          the art, because it's what decides which track people pick.
        </p>
        <Figure
          image={MEDIA.applyForm}
          alt="The Normal Apps application form, partway filled in, with the two short-answer prompts"
          caption="The Normal track form. The project prompt now asks for links where you have them."
        />
        <p>
          After launch I opened one more PR <Pr n={81} />, about application integrity. A late autosave could
          overwrite answers that had already been submitted. Replacing a résumé could delete the file a saved
          draft still pointed to. Team answers were last-write-wins, and the custom auth endpoints didn't
          check where requests came from. The PR added revision numbers, row locks and 35 tests that race
          real Postgres requests. We closed it without merging in November, and those fixes aren't in
          production.
        </p>
      </Section>

      <Section id="differently" title="What I’d do differently">
        <ul className="list-disc space-y-3 pl-5">
          <li>
            <span className="text-neutral-900">Measure before the event, not after.</span> We know the peak
            was about 900 people at once, but nothing tells us how close the portal came to its limit. One
            load test of the check-in path at twice the expected crowd would have told us.
          </li>
          <li>
            <span className="text-neutral-900">Put the rules in the database.</span> The challenge route
            relies on a lock and a unique constraint. Check-ins rely on a check in JavaScript, and the shop
            and the points cap read the hacker's balance without locking it. A unique constraint on{' '}
            <C>(userId, eventName)</C> and a row lock on <C>userBalance</C> would close both gaps, and the
            portal wouldn't depend on volunteers not double-scanning.
          </li>
          <li>
            <span className="text-neutral-900">Write the PR description.</span> Half the PRs say only
            "Staging", and the real changes are buried in squashed commit lists. Writing this page meant
            rebuilding event weekend from merge timestamps and diffs, so the next team will have the same
            problem.
          </li>
          <li>
            <span className="text-neutral-900">Test the paths that matter.</span> There are no tests on main
            and no CI beyond Vercel's build. The 2027 season added much more concurrency with teams, and
            that's where the next bug will be.
          </li>
        </ul>
        <p>
          Thanks to Sohel for building and carrying the portal through two seasons, to Eason, Naman,
          Rehatpreet and Faiz for their parts of it, and to every volunteer who scanned QR codes all weekend.
        </p>
      </Section>
    </article>
  )
}

export default DaedalusPage
