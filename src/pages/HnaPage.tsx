import { useEffect } from 'react'
import {
  CatalogFiles,
  CodeAlphabet,
  CommitChart,
  CutList,
  DemoClip,
  FeedHealth,
  PipelineStages,
  ProofLadder,
  QuoteCheck,
  RunFunnel,
  SameEventQuiz,
  ShowCode,
  SizeCompare,
  SpeedupChart,
  StatRow,
  SystemOverview,
  Takeaway,
  WaitBreakdown,
} from '../components/HnaCharts'
import {
  ArchitectureExplorer,
  ChannelLifecycle,
  IngestionFlow,
  NameMatch,
  ParallelAgents,
  RateLimitTimeline,
  TriggerTrap,
} from '../components/HnaDiagrams'
import { C, Code, Figure, Section, SubHeading, TextLink, Toc, type TocEntry } from '../components/Writeup'
import { LANDING_DEMO, MEDIA } from './hna/media'

const REPO = 'https://github.com/Hackathons-North-America/haethon'
const CRAWLER = 'https://github.com/Hackathons-North-America/hackathonCrawler'
const pr = (number: number) => `${REPO}/pull/${number}`

const TOC: TocEntry[] = [
  { id: 'why', label: 'Why' },
  { id: 'history', label: 'Build, stall, cut' },
  { id: 'architecture', label: 'How a page loads' },
  { id: 'ingestion', label: 'Where events come from' },
  { id: 'dedupe', label: 'One event, five listings' },
  { id: 'ai', label: 'Filling gaps with AI' },
  { id: 'search', label: 'Making it instant' },
  { id: 'covers', label: 'Covers' },
  { id: 'discord', label: 'Discord runs itself' },
  { id: 'trust', label: 'Proving you were there' },
  { id: 'agents', label: 'Building with agents' },
  { id: 'differently', label: 'What I’d do differently' },
]

const META: { label: string; value: string }[] = [
  { label: 'Timeline', value: 'July – December 2026' },
  { label: 'Role', value: 'Solo: product, design, engineering, ops' },
  {
    label: 'Stack',
    value:
      'Next.js 16, React 19, TypeScript, Neon Postgres, Drizzle, Clerk, Vercel, UploadThing, Discord API, Python',
  },
]

const PR_LINK_CLASS =
  'text-neutral-500 underline decoration-neutral-300 underline-offset-4 transition-colors hover:text-neutral-700'

/** A small "#27" style link to a pull request. */
function Pr({ n }: { n: number }) {
  return (
    <a href={pr(n)} target="_blank" rel="noreferrer" className={PR_LINK_CLASS}>
      #{n}
    </a>
  )
}

function HnaPage() {
  useEffect(() => {
    const previous = document.title
    document.title = 'HNA James Cao'
    return () => {
      document.title = previous
    }
  }, [])

  return (
    <article className="text-base leading-7">
      <Toc entries={TOC} />

      <header className="mt-14">
        <h1 className="font-serif text-3xl font-medium text-neutral-900">Hackathons North America</h1>
        <p className="mt-2 text-neutral-500">
          <TextLink href="https://hna.dev">hna.dev</TextLink> · <TextLink href={REPO}>GitHub</TextLink> ·{' '}
          <TextLink href="https://discord.gg/JHYC8ThcnX">Discord</TextLink>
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
        image={MEDIA.landing}
        alt="The hna.dev landing page: a typewriter headline over a hand drawn toolbox full of hackathon gear"
      />

      <div className="mt-10 space-y-5">
        <p>
          HNA is the largest database of hackathons in North America, and the community around it has grown
          past 6,000 members. Think of it as a departures board for hackathons. Once a day a crawler
          collects listings from five public sites and merges the repeats. The website shows all of them in one
          search, tracks what you've applied to, and lets you prove which ones you actually went to. Upcoming events
          in Canada or the US that I mark as HNA approved also get their own Discord channel, which the site opens,
          archives and reuses by itself.
        </p>
        <p>
          I built all of it: the website (called Haethon in the repo), the crawler that feeds it, and the
          Discord automation. This page explains how each part works, why it's built the way it is, and the
          things I got wrong on the way.
        </p>
      </div>

      <StatRow
        stats={[
          { value: '5', label: 'public sites read every morning' },
          { value: '307', label: 'events found on the December 2 run' },
          { value: '6,000+', label: 'members in the Discord' },
          { value: '44', label: 'pull requests merged into the website in nine days' },
        ]}
      />

      <SystemOverview />

      <Section id="why" title="Why">
        <p>
          Finding hackathons is weirdly hard. MLH lists its member events, Devpost lists the ones that run on
          Devpost, Luma has the rest scattered across city pages, and high school events live on Hack Club.
          The best tool most people had was a spreadsheet they kept up themselves.
        </p>
        <p>
          I wanted one place that had everything, stayed current without me touching it, and was useful after
          you found an event too: deadlines, whether they reimburse travel, who else from the community is
          going, and somewhere to talk about it.
        </p>
      </Section>

      <Section id="history" title="Build, stall, cut">
        <p>
          The first commit landed on July 1, and July alone had 98. In those weeks the app got a browse flow,
          Clerk accounts, an admin JSON importer, attendance verification, Discord channel sync, reminder emails
          and a weekly digest, a draggable application board, rate limiting stored in Postgres, and an image
          proxy that refuses to fetch private IP addresses. Then the commits stop.
        </p>
        <CommitChart />
        <p>
          <TextLink href="https://github.com/nirek13">Nirek Shetty</TextLink> jumped in for a stretch and built a
          new landing page and Face Off, an Elo ranked game where you picked the better of two hackathons. I
          later turned it into higher or lower. It was fun. It was also not why anyone came.
        </p>
        <p>
          The best moment of the summer was <TextLink href={`${REPO}/issues/4`}>issue #4</TextLink>, from
          someone I'd never met, asking for a way to import their Devpost history: "love what you guys are
          doing! this is the exact tool that i've been looking for / built a crude version for myself xd". The
          Devpost import shipped a week later.
        </p>

        <SubHeading>Coming back to delete things</SubHeading>
        <p>
          When I came back on November 21, the first pull request <Pr n={5} /> was a deletion, and more cuts
          followed over the next two days. Each of these was a feature someone might want. None of them was
          the reason people used the site.
        </p>
        <CutList prLink={pr} />
        <p>
          The first cut almost broke everything else. A database trigger quietly created a Face Off rating row
          whenever a hackathon was inserted. Dropping the ratings table on its own would have left that trigger
          pointing at nothing:
        </p>
        <TriggerTrap />
        <p>
          The migration drops the trigger and both of its functions first, then the tables. The catalog's
          default order changed from Elo rating to soonest start.
        </p>
        <p>
          The application tracker lost a stage too <Pr n={7} />. That took two migrations, because Postgres can't
          remove a single value from an enum type: the column had to become plain text, the old rows were folded
          into the remaining stages, and the type was rebuilt without the value.
        </p>
        <PipelineStages />
        <p>
          The landing page went <Pr n={9} /> so I could rebuild it from scratch. The new one ends with a working
          copy of the catalog driven by a scripted cursor <Pr n={51} />. Its motion is done in JavaScript, because
          a global transition rule in the app kept overriding the CSS transforms.
        </p>
        <DemoClip
          src={LANDING_DEMO.src}
          poster={LANDING_DEMO.poster}
          width={LANDING_DEMO.width}
          height={LANDING_DEMO.height}
          label="The landing page demo: a cursor clicks the Canada tab, the grid swaps to Canadian hackathons, and the cursor upvotes one"
          caption="The landing page demo. It runs on a frozen set of sample cards, so it needs no database (and the vote counts are made up)."
        />
        <Figure
          wide
          image={MEDIA.catalog}
          alt="The hackathons catalog: region tabs, a search and filter bar, and a grid of upcoming hackathon cards"
          caption="What was left: the catalog, here on the Canada tab with live data. Each card shows its source, dates, and where you are with it: interested, applied or attending."
        />
      </Section>

      <Section id="architecture" title="How a page loads">
        <p>
          The site is a Next.js 16 app on Vercel, backed by Neon Postgres through Drizzle. Most of its shape comes
          from one rule I settled on halfway through: on the normal path, someone browsing or searching the catalog
          without signing in should never run a server function. Every function call is billed, and any call that
          touches the database wakes it up (Neon suspends after five idle minutes, and only bills for compute while
          it's awake).
        </p>
        <Takeaway>Normally, browsing and searching the catalog only reads cached files.</Takeaway>
        <ArchitectureExplorer />
        <p>
          <C>/hackathons</C> is fully static and rebuilt at most every ten minutes. Its layout never calls{' '}
          <C>auth()</C>, because reading the session makes a page dynamic, and a dynamic page runs a function on
          every request. Anything personal (your votes, which events you're tracking) loads in the browser after
          the page paints. Clerk's proxy skips the static routes on purpose too, since every request that passes
          through it is a billed function call.
        </p>
        <p>
          There are no server actions. Every write goes through one of 51 route handlers, which hand slow work
          like image checks, thumbnails and Discord calls to <C>after()</C>, so the reply doesn't wait for it. The
          app's own user id is stored in Clerk's session token, so the busy paths know who you are without asking
          the database. Reading it from there took an auth check from 27.5 ms to 2 ms.
        </p>
        <Figure
          wide
          image={MEDIA.sidePanel}
          alt="A hackathon's details open in a side panel over the catalog grid"
          caption="Clicking a card opens its details in a side panel over the grid. The panel is the exception to the rule: the server draws it, because it shows live vote totals and your own status. Opening the same link directly serves a prebuilt page instead."
        />

      </Section>

      <Section id="ingestion" title="Where events come from">
        <p>
          "Largest database" is only true if the data shows up by itself. That's the job of{' '}
          <TextLink href={CRAWLER}>hackathonCrawler</TextLink>, a Python program that runs once a day on GitHub
          Actions. It works like a newsroom's wire desk: read every source, throw out the repeats, check the facts,
          and only pass on what's new.
        </p>
        <IngestionFlow />
        <p>Most of each run is noticing that nothing changed. Here's one real morning:</p>
        <RunFunnel />

        <SubHeading>On the website side</SubHeading>
        <p>
          Only events from feeds I trust (MLH, Luma and Cerebral Valley) publish on their own, and even then only
          if they don't look like an event already in the catalog. The reasoning in <Pr n={23} />: a trusted feed
          tells you an event is real, not that it's new. A near certain repeat (a match score of 0.95 or more) is
          merged into the existing event automatically. A weaker match goes to a person, on the website or in
          Discord.
        </p>
        <p>
          When an event comes back the next morning, the site matches it by its feed id and applies only the
          fields the feed actually changed. A field the feed stops sending never clears what the site shows, so my
          hand fixes survive the next scrape.
        </p>
        <ShowCode label="Show the code that decides what changed">
          <Code file="haethon/lib/hackathons/external-ids.ts" lang="ts">{`
/**
 * Feed fields whose incoming value differs from the value last imported under
 * the same feed id. A field the feed no longer sends is not a change: the feed
 * dropping a value never clears what the website shows, and the boolean flags
 * in ONLY_TURNS_ON only ever change to true.
 */
export function feedChanges(previous: Record<string, unknown>, incoming: Record<string, unknown>): FeedField[] {
  return FEED_FIELDS.filter((field) => {
    const next = incoming[field];

    if (next === undefined || next === null) {
      return false;
    }

    if (ONLY_TURNS_ON.includes(field) && next !== true) {
      return false;
    }

    return JSON.stringify(comparable(previous[field])) !== JSON.stringify(comparable(next));
  });
}
`}</Code>
        </ShowCode>
        <p>
          In a local benchmark with all 232 events from one real scrape, importing used to take 134 seconds.
          Sending them 25 per request and moving the image checks until after the reply <Pr n={28} /> brought it to
          11.
        </p>
        <Figure
          wide
          image={MEDIA.adminImport}
          alt="An admin import review card comparing an incoming event with a likely duplicate already in the catalog"
          caption="A likely repeat (sample data) waiting for a decision. The same card can be answered here or in Discord."
        />
      </Section>

      <Section id="dedupe" title="One event, five listings">
        <p>
          The hardest part of the crawler is deciding when two listings are the same event. The same hackathon
          shows up on MLH, Luma and Devpost under slightly different names, with start dates a day apart because
          Devpost lists the submission window and Hack Club lists the event day. (The crawler drops online events
          before this step.)
        </p>
        <p>
          The crawler works in two passes. First it links listings that share something exact: a feed id, the same
          website on the same date, or the same name, date and city. Then it compares every pair of listings that
          start within a day of each other on three things: name, date and place. Try a few:
        </p>
        <SameEventQuiz />
        <p>
          Links chain together. If A matches B and B matches C, all three become one group even if A and C look
          nothing alike, the way two people who share a friend end up in the same friend group. The algorithm for
          that is called union find. Within each group, the record with the most filled in fields wins, with a small
          bonus for more reliable feeds, and the others fill in its blanks.
        </p>
        <ShowCode label="Show the pairwise pass">
          <Code file="hackathonCrawler/scraper/dedupe.py" lang="python">{`
# Different feeds disagree by a day (Devpost lists the submission window, Hack
# Club the event day; timezones). Within one feed a day apart is a different
# event ("Hack Night Day 1", "Hack Night Day 2"), so the tolerance only applies
# across feeds.
START_DAY_TOLERANCE = timedelta(days=1)

for position, left in enumerate(dated):
    for right in dated[position + 1 :]:
        gap = items[right].startDate - items[left].startDate
        if gap > START_DAY_TOLERANCE:
            break
        if gap and feed(items[left]) == feed(items[right]):
            continue
        if same_name(items[left].name, items[right].name) and same_place(items[left], items[right]):
            union(left, right)
`}</Code>
        </ShowCode>
        <p>
          Several of these rules came from real mistakes. The three word minimum keeps "Agents Hackathon" from
          matching "Agents Hackathon London Edition". The 100 km allowance exists because a venue in Mountain House
          was also listed as Dublin, CA.
        </p>
      </Section>

      <Section id="ai" title="Filling gaps with AI, carefully">
        <p>
          Listings often leave out the two things hackers care about most: the application deadline and the prize
          pool. For events missing them, the crawler reads up to five pages linked from the listing, sends their
          text to a model, and asks. The crawler chooses which pages to fetch; the model only gets their visible
          text and has no way to browse. All it can do is answer, and every answer has to come with an exact quote
          that the crawler then checks.
        </p>
        <QuoteCheck />
        <p>
          Prize totals are added up from quoted amounts the same way. Hardware is priced from a fixed list of US
          prices, so a quote promising five PS5s counts as $3,250 ($650 each), and the model never guesses a price.
        </p>
        <p>
          On the December 2 run the crawler made 38 new AI requests (and reused 265 answers from earlier runs),
          filled 11 deadlines and 16 prize totals, and threw away 18 answers that failed checks like these. The budget is
          capped at $5 a month; all of November used about 12 cents. Deadlines are still rare even so: after that
          run, only 7% of US and Canada events had one.
        </p>

        <SubHeading>Noticing when a feed breaks</SubHeading>
        <p>
          Scrapers break quietly. A site changes its layout, and the feed just returns fewer events with no error.
          So every run writes a health report and compares itself with the seven runs before it. If a feed returns
          under half its usual count, or the share of events with some field (like a deadline) drops 15 points,
          the run fails, GitHub emails me, and the run shows red.
        </p>
        <FeedHealth />
      </Section>

      <Section id="search" title="Making it instant">
        <p>
          In late November I wanted the site to feel instant, so I split the problem four ways and ran four agents
          in parallel <Pr n={27} />, each on its own branch. Each one had to write a report with measured before
          and after numbers from production builds.
        </p>
        <ParallelAgents />
        <p>
          The reports were more useful than the fixes, because two findings changed how I thought about the app.
          The database was never the slow part: a search query took under a millisecond, and the time went to two
          or three trips back and forth to it, one after another. And the most common click, from the homepage
          to the catalog, was mostly waiting for an animation:
        </p>
        <WaitBreakdown />
        <SpeedupChart />
        <p>
          My favourite rejected idea came from the database agent. Keeping vote counts as columns on the{' '}
          <C>hackathons</C> table seemed obvious. But every vote rewrote a whole wide row with seven indexes on it,
          and loading 261,000 test votes left the table at 198 MB, even after a <C>VACUUM</C>. Totals moved to a
          side table that a trigger keeps up to date.
        </p>
        <SizeCompare
          title="The hackathons table after 261,000 test votes"
          caption="Drawn as areas, so the smallest one is still visible. The side table holding the totals ended at 13 MB."
          items={[
            { label: 'votes as columns', value: '198 MB', area: 198_000, color: '#d9a066' },
            { label: 'votes in a side table', value: '136 KB', area: 136, color: '#9a4f1c' },
          ]}
        />

        <SubHeading>Search moved into the browser</SubHeading>
        <p>
          The next step <Pr n={31} /> was to ship the whole catalog to the browser as a static file and run the
          same filter function there. I checked the browser's answers against the server's on 114
          combinations (19 sets of filters, 2 sorts, 3 page offsets) over the 310 real listings, and every one
          matched. Once the catalog has loaded, a signed out search is answered inside the tab, without waiting on a
          server.
        </p>
        <ShowCode label="Show the catalog route">
          <Code file="haethon/app/api/hackathons/catalog/route.ts" lang="ts">{`
/* The public catalog as one static JSON file: every listed hackathon,
   unfiltered, without its description (…/descriptions) or vote totals
   (…/votes). /hackathons downloads it after it paints and then answers every
   search, sort and infinite-scroll page in the browser
   (lib/hackathons/catalog-client.ts), so none of them waits on the network. */
export const dynamic = "force-static";
export const revalidate = 600;

export function GET() {
  return respondWithCatalogFile("catalog-snapshot-file", catalogFileBody, { version: null, entries: null });
}
`}</Code>
        </ShowCode>
        <p>
          One file turned out to be too big for people who never search, so it became four <Pr n={38} />, split by
          how often each part changes and how soon it's needed. On a slow 3G connection, the cards of the first search
          now draw in 81 ms instead of 224. The tradeoff is that their blurbs fill in later, at about 1.6 seconds.
        </p>
        <CatalogFiles />
        <Figure
          image={MEDIA.catalogFilters}
          alt="The catalog with a filter open, narrowing the results"
          caption="Once the catalog has loaded, every filter, sort and page of results is worked out in the browser."
        />
        <p>
          The last pass <Pr n={45} /> was about money rather than speed. An open catalog tab checks for changes
          every minute, and rebuilding the vote and version files that often kept the database from ever going to
          sleep. They now refresh at most every ten minutes, so the CDN answers nine checks out of ten. An edit
          marks the version file stale: the next check can still get the old copy and start the rebuild, and a later
          check picks up the change, so edits show within a minute or two.
        </p>
        <p>
          I also closed one PR without merging it <Pr n={33} />. Loading the search dropdowns lazily saved 1.3 KB and
          made no measurable difference, and the variant that did help the first paint made the first tap take 7
          seconds.
        </p>
      </Section>

      <Section id="covers" title="Covers">
        <p>
          Organizers upload cover images anywhere from 9 KB to 2 MB, and the catalog was showing the originals.
          Making 640 and 1280 px wide WebP thumbnails after each upload <Pr n={32} /> cut the covers on a first
          desktop visit from 7.8 MB to 609 KB, and the time until the biggest thing on screen appeared from 6.3
          seconds to 0.58.
        </p>
        <SizeCompare
          title="Cover images downloaded on a first desktop visit"
          caption="From PR #32. Drawn as areas."
          items={[
            { label: 'originals', value: '7.8 MB', area: 7818, color: '#d9a066' },
            { label: 'thumbnails', value: '609 KB', area: 609, color: '#9a4f1c' },
          ]}
        />
        <p>
          Saving a thumbnail only succeeds if the cover is still the one it was made from, so an image replaced
          halfway through never ends up with the old one's thumbnail. Along the way I found imports had been
          silently dropping every cover over 4 MB <Pr n={35} />; they now keep and shrink covers up to 15 MB.
        </p>
        <p>
          Storage costs money too, so covers of past events get deleted 30 days after they end. The dry run listed
          64 hackathons, "including Hack The North, Hack The Hill and Hack Atlantic", which is exactly the wrong
          list. That's where the "HNA approved" flag came from <Pr n={41} />: events I vouch for keep their covers.
          A later change <Pr n={44} /> made approval carry over to next year's edition of the same event, and made
          it the thing that decides whether an event gets a Discord channel.
        </p>
      </Section>

      <Section id="discord" title="Discord runs itself">
        <p>
          The community lives on Discord. Publishing an event and giving it a channel are separate decisions: an
          event in Canada or the US that I mark as HNA approved gets one. The site then manages that channel for its
          whole life, with no one moving things by hand:
        </p>
        <ChannelLifecycle />
        <p>
          Some channels were made by hand before the sync existed, and the sync kept making a second one next to
          them <Pr n={13} />. Names are now reduced to a simple key before matching, and later changes taught that
          key about unpadded dates <Pr n={58} /> and edition numbers <Pr n={59} />. Matching is still exact after
          that, with no fuzzy guessing, because a wrong match renames someone else's channel.
        </p>
        <NameMatch />
        <p>
          Moderation moved into Discord as well <Pr n={39} />. A private review channel shows waiting events with
          Approve, Reject and Merge buttons, one at a time since <Pr n={43} />. Each button press arrives as a
          request signed with Ed25519, and goes through the same review code as the website, so deciding in either
          place settles both. Anyone in the server can suggest an event with <C>/add-hackathon</C>, which walks them
          through the website's form in a few Discord popups.
        </p>
        <Figure
          image={MEDIA.discordReview}
          alt="A Discord review card for a submitted hackathon with Approve, Reject and Merge buttons"
          caption="One card at a time, with how many more are waiting. The message is drawn by the app's own review card code; the event and submitter are sample data."
        />
        <p>
          Reminders work the same way, without a bot that stays connected <Pr n={52} />. Each channel's pinned intro
          asks you to react for a reminder when applications open, a day before, or a week before. The reactions are
          the subscription list: a daily job reads them and sends the messages.
        </p>

        <SubHeading>The ten minute nap</SubHeading>
        <p>
          The trickiest bug was rate limits. Discord allows two renames of a channel per ten minutes, and its client
          library politely sleeps for as long as Discord asks. Inside a function that gets stopped after 60 seconds,
          that meant dying halfway through a job.
        </p>
        <RateLimitTimeline />
        <p>
          Now any wait over 5 seconds throws an error instead, and the job is tried again later. Channel jobs live in
          a Postgres table <Pr n={27} />. A worker claims a job inside a database transaction that holds a lock, and
          the job stays marked as running while it works, so a second worker can't start alongside it on any
          deployment. A job that has been running for 90 seconds counts as abandoned and is picked up again. Vercel
          Queue wakes the worker at the moment Discord said to retry <Pr n={42} />.
        </p>
        <ShowCode label="Show the rate limit guard">
          <Code file="haethon/lib/discord/rest.ts" lang="ts">{`
/* Every Discord call here runs inside a serverless function that is stopped
   after 60 seconds, so a ten-minute sleep killed the function with the job half
   done, and the queue behind it waited for the next drain. A request that would
   wait longer than this throws a RateLimitError instead, and its job is tried
   again on a later drain. */
export const MAX_RATE_LIMIT_WAIT_MS = 5_000;

export function shouldRejectRateLimit(data: Pick<RateLimitData, "retryAfter" | "sublimitTimeout">) {
  return Math.max(data.retryAfter, data.sublimitTimeout) > MAX_RATE_LIMIT_WAIT_MS;
}
`}</Code>
        </ShowCode>
      </Section>

      <Section id="trust" title="Proving you were there">
        <p>
          A hacker profile is only worth something if people can't just claim every event. So there are three
          levels of proof, and each one is built to stop a specific kind of cheating.
        </p>
        <ProofLadder />
        <p>
          The check in code is the strongest because only someone in the room can see it. It's nine characters from
          an alphabet with the lookalikes taken out. A wrong code gets the same error as an event that has no code
          at all, so you can't probe for which events use them.
        </p>
        <CodeAlphabet />
        <Figure
          image={MEDIA.organizerCheckin}
          alt="The organizer console's check in tab showing a large check in code for attendees"
          caption="The organizer console, with sample data. Attendees enter the code from their own profile."
        />
        <p>
          To import your Devpost history, the site reads your public Devpost profile page. The code has to be in
          your bio specifically:
        </p>
        <Code file="haethon/lib/devpost/import-service.ts" lang="ts">{`
const parsed = parseDevpostProfile(await fetchDevpostHtml(devpostProfileUrl(handle)));

// Only the bio paragraph counts. Matching anywhere in the page would let a
// teammate's display name (which appears on shared project cards) smuggle a
// code onto someone else's profile.
if (!parsed.bio?.toLowerCase().includes(profile.devpostVerificationCode.toLowerCase())) {
  throw new DevpostImportError(/* … */, 422);
}
`}</Code>
        <Figure
          image={MEDIA.profile}
          alt="A hacker profile with stats and a table of attended events, each marked verified, self reported or winner"
          caption="A hacker profile, filled with a made up hacker for the screenshot. Verified, self reported and winning events are marked separately."
        />
        <p>
          My favourite bug lived here <Pr n={47} />. A Devpost import failed with{' '}
          <C>invalid input value for enum attendance_source: "system_verified"</C>. Both production databases
          recorded the migration that adds that value as applied, and neither had it. I applied the missing value by hand
          and made import retries safe to repeat, because the crash had left half an import behind and a retry would
          have duplicated it.
        </p>
      </Section>

      <Section id="agents" title="Building with agents">
        <p>
          Almost every PR since November was written with Claude Code, usually in a separate worktree per task, and
          some, like <Pr n={45} />, went through rounds of review by GPT before I merged them. That's how one person
          merged 44 PRs into Haethon's main branch between November 21 and 29, and how the unit tests grew from
          225 to 645, alongside integration tests that run against a real PostGIS database in Docker.
        </p>
        <p>
          What changed was where my time went. I spent less of it writing code and more deciding what to build,
          what to delete, and whether the numbers in a report were real. The speed pass worked because each agent
          had to prove its change with a measurement, and the one change that couldn't got closed.
        </p>
      </Section>

      <Section id="differently" title="What I’d do differently">
        <ul className="list-disc space-y-3 pl-5">
          <li>
            <span className="text-neutral-900">Keep CI.</span> I took the GitHub Actions workflow out of the repo
            after its deploy job failed four pushes in a row <Pr n={14} />, and from then on every PR says "run
            locally". Migrations aren't applied on deploy either, and with nothing checking them, production drifted
            from what the migration history claimed. That's how the enum bug got in.
          </li>
          <li>
            <span className="text-neutral-900">Use PostGIS or drop it.</span> Locations have a geography column with
            a spatial index that nothing queries. "Near me" ended up as a distance check in the browser, which is
            fast enough at this size.
          </li>
          <li>
            <span className="text-neutral-900">Cut sooner.</span> Face Off and the email system lived for four
            months before I deleted them, and they made every change around them slower.
          </li>
        </ul>
        <p>
          Thanks to Nirek for the summer help, to everyone who filed issues and suggested events, and to the 6,000+
          people in the Discord who use the thing.
        </p>
      </Section>
    </article>
  )
}

export default HnaPage
