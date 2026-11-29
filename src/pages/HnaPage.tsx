import { useEffect } from 'react'
import { ArchitectureDiagram, CatalogFiles, IngestionDiagram } from '../components/HnaDiagrams'
import {
  C,
  Clip,
  Code,
  Diagram,
  Figure,
  Measurements,
  Section,
  SubHeading,
  TextLink,
  Toc,
  type TocEntry,
} from '../components/Writeup'
import { LANDING_DEMO, MEDIA } from './hna/media'

const REPO = 'https://github.com/Hackathons-North-America/haethon'
const pr = (number: number) => `${REPO}/pull/${number}`

const TOC: TocEntry[] = [
  { id: 'why', label: 'Why' },
  { id: 'july', label: 'July: build everything' },
  { id: 'november', label: 'November: cut' },
  { id: 'architecture', label: 'Architecture' },
  { id: 'ingestion', label: 'Getting events in' },
  { id: 'search', label: 'Instant search' },
  { id: 'covers', label: 'Covers' },
  { id: 'discord', label: 'Discord' },
  { id: 'trust', label: 'Proving you were there' },
  { id: 'agents', label: 'Building with agents' },
  { id: 'differently', label: 'What I’d do differently' },
]

const META: { label: string; value: string }[] = [
  { label: 'Timeline', value: 'July – November 2026' },
  { label: 'Role', value: 'Solo: product, design, engineering, ops' },
  {
    label: 'Stack',
    value:
      'Next.js 16, React 19, TypeScript, Neon Postgres, Drizzle, Clerk, Vercel, UploadThing, Discord API, Python',
  },
]

const PR_LINK_CLASS =
  'text-neutral-500 underline decoration-neutral-300 underline-offset-4 transition-colors hover:text-neutral-700'

/** A small "(#27)" style link to a pull request. */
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
    document.title = 'HNA — James Cao'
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
        alt="The hna.dev landing page: a typewriter headline over a hand-drawn toolbox full of hackathon gear"
      />

      <div className="mt-10 space-y-5">
        <p>
          HNA is the largest database of hackathons in North America, and the community around it has
          grown past 6,000 members. Every listing is pulled from five public sources, merged, checked and
          published to a site where hackers can search all of them at once, track what they've applied to,
          and prove which ones they actually went to. Each event also gets its own Discord channel, which
          the site creates, archives and recycles by itself.
        </p>
        <p>
          I built all of it: the website (it's called Haethon in the repo), the scraper that feeds it, and
          the Discord automation that keeps the community running. This is how it works, and the things I
          got wrong on the way.
        </p>
      </div>

      <Section id="why" title="Why">
        <p>
          Finding hackathons is weirdly hard. MLH lists its member events, Devpost lists the ones that run
          on Devpost, Luma has the rest scattered across city pages, and high school events live on Hack
          Club. The best tool most people had was a spreadsheet they kept up themselves.
        </p>
        <p>
          I wanted one place that had everything, stayed current without me touching it, and was useful
          after you found an event too: deadlines, whether they reimburse travel, who else from the
          community is going, and somewhere to talk about it.
        </p>
      </Section>

      <Section id="july" title="July: build everything">
        <p>
          The first commit landed on July 1. By July 19 there were 98 more. In those three weeks the app
          got a browse flow, Clerk accounts, an admin JSON importer, attendance verification, Discord
          channel sync, reminder emails and a weekly digest, a draggable application board, rate limiting
          stored in Postgres, and an image proxy that refuses to fetch private IP addresses.
        </p>
        <p>
          <TextLink href="https://github.com/nirek13">Nirek Shetty</TextLink> jumped in for a stretch
          and built a new landing page and Face Off, an Elo-ranked game where you picked the better of two
          hackathons. I later turned it into higher-or-lower. It was fun. It was also not why anyone came.
        </p>
        <p>
          The best moment of the summer was{' '}
          <TextLink href={`${REPO}/issues/4`}>issue #4</TextLink>, from someone I'd never met, asking for a
          way to import their Devpost history: "love what you guys are doing! this is the exact tool that
          i've been looking for / built a crude version for myself xd". The Devpost import shipped a week
          later. Then the commits stop: from August 8 to November 20 there are none.
        </p>
      </Section>

      <Section id="november" title="November: cut">
        <p>
          When I came back, the first PR <Pr n={5} /> deleted 9,403 lines: Face Off, the Elo rankings,
          reminders and every email the site sent. Six tables, two enums and two cron jobs went with them,
          and the catalog went from Elo order to soonest start first.
        </p>
        <p>
          The deletion almost broke everything else. A database trigger created a Face Off rating row
          whenever a hackathon was inserted, so dropping the ratings table on its own would have made every
          new hackathon insert fail. Postgres doesn't track what a PL/pgSQL function body depends on, so
          nothing would have warned me. The migration drops the trigger and both functions first.
        </p>
        <p>
          More cuts followed over the next two days. The application pipeline went from five stages to
          three <Pr n={7} />, which took two migrations because Postgres can't remove a single value from an
          enum: convert the column to text, fold the old rows, recreate the type. Friends went <Pr n={8} />,
          and the landing page went <Pr n={9} /> so I could rebuild it from scratch. Each of these was a
          feature someone might want. None of them was the reason people used the site.
        </p>
        <p>
          The rebuilt landing page ends with a working copy of the catalog driven by a scripted cursor{' '}
          <Pr n={51} />. Its motion had to be done in JavaScript, because a global transition rule in the app
          kept overriding the CSS transforms.
        </p>
        <Clip
          wide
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

      <Section id="architecture" title="Architecture">
        <p>
          The site is a Next.js 16 app on Vercel, backed by Neon Postgres through Drizzle. Most of its
          shape comes from one rule I settled on halfway through: a signed-out visitor browsing hackathons
          should never run a server function.
        </p>
        <Diagram
          label="Architecture: the browser reads static pages and catalog files from Vercel's CDN; votes, tracking, scraper imports and signed Discord interactions go through route handlers behind Clerk's proxy, which read and write Neon Postgres, store covers in UploadThing and queue Discord channel jobs for a worker that calls the Discord API."
          caption="Solid arrows are requests; dashed ones are cache rebuilds. The CDN path on top is what almost every visitor uses."
        >
          <ArchitectureDiagram />
        </Diagram>
        <p>
          <C>/hackathons</C> is fully static and rebuilt at most every ten minutes. Its layout never calls{' '}
          <C>auth()</C>, because reading the session would make every request dynamic. Anything personal
          (your votes, which events you're tracking) loads in the browser after the page paints. Clerk's
          proxy skips the static routes on purpose too, since every request that passes through it is a
          billed function call.
        </p>
        <p>
          There are no server actions. Every write goes through one of 48 route handlers, which hand slow
          work like image checks, thumbnails and Discord calls to <C>after()</C> so the response doesn't
          wait for them. The app's own user id and username are copied into Clerk's session metadata, so
          the hot paths know who you are without querying the database. That took an auth check from 27.5
          ms to 2 ms.
        </p>
      </Section>

      <Section id="ingestion" title="Getting every hackathon in">
        <p>
          "Largest database" is only true if the data shows up by itself. That's the job of{' '}
          <TextLink href="https://github.com/Hackathons-North-America/hackathonCrawler">
            hackathonCrawler
          </TextLink>
          , a Python scraper that runs every morning on GitHub Actions. It reads Luma, MLH, Hack Club,
          Devpost and Cerebral Valley, turns every listing into the website's import format, and sends only
          the events that are new or have changed.
        </p>
        <Diagram
          label="Ingestion: five feeds are normalized, deduplicated and enriched by the Python crawler, then sent to the website's import route, which publishes trusted events with a Discord channel, queues likely duplicates for review, and sends unusable records to a fix queue."
          caption="The crawler's memory (what the site has accepted, AI spend, past run counts) lives on a state branch of its own repo, since every Actions runner starts from a clean checkout."
        >
          <IngestionDiagram />
        </Diagram>

        <SubHeading>One event, five listings</SubHeading>
        <p>
          The hard part is deduplication. The same event shows up on MLH, Luma and Devpost under slightly
          different names ("Festiverse 2026: … ($300K+ in Prizes)"), with start dates a day apart because
          Devpost lists the submission window and Hack Club lists the event day. The scraper builds
          candidate keys for each listing (feed ids, website and date, name and date and city), joins
          anything that shares a key with union-find, then compares nearby pairs by name tokens and
          distance. The best record in each group wins and the others fill its gaps.
        </p>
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
        <p>
          A few rules came from real mistakes. "Agents Hackathon London" shouldn't swallow "Agents
          Hackathon", so a subset match needs three shared words. Two listings 100 km apart are different
          events, but a venue in Mountain House listed as Dublin, CA is the same one. An online round and
          an in-person edition with the same name are different events.
        </p>

        <SubHeading>Filling the gaps with AI, carefully</SubHeading>
        <p>
          Listings are often missing the things hackers actually care about: the application deadline and
          the prize pool. The scraper reads up to five pages of the event's own website and asks a model
          to fill them in, but the model has to return the quote it used. The scraper checks that the quote
          is really on the page and parses the date out of the quote itself before trusting it. Prize
          totals are added up from quoted amounts, with hardware priced at US list price (five PS5s come out
          to $3,250). The whole thing runs on a $5 a month budget.
        </p>
        <p>
          Every run also writes a health report and compares itself with the last seven runs. If a feed
          returns less than half its usual count, or the share of events with a deadline (or any other field) drops 15 points,
          the workflow fails, GitHub emails me, and the run shows red.
        </p>

        <SubHeading>On the website side</SubHeading>
        <p>
          The scraper posts 25 events at a time to a route protected by a bearer secret. Only events from
          feeds I trust (MLH, Luma, Cerebral Valley) publish on their own. As the PR <Pr n={23} /> put it,
          "auto-approval answers whether the event is real, not whether it is already in the catalog", so
          anything that looks like an existing event still goes to a person. Re-imports are matched by
          feed id and only apply fields the feed actually changed, so my manual edits survive the next
          morning's scrape:
        </p>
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
        <p>
          The first real scrape had 232 events and took 134 seconds to import. Batching 25 per request and
          deferring the image checks until after the response <Pr n={28} /> brought it to 11.
        </p>
        <Figure
          wide
          image={MEDIA.adminImport}
          alt="An admin import review card comparing an incoming event with a likely duplicate already in the catalog"
          caption="A likely duplicate (sample data) waiting for a decision. The same card can be answered here or in Discord."
        />
      </Section>

      <Section id="search" title="Making search instant">
        <p>
          In late November I wanted the site to feel instant, so I split the problem four ways and ran four
          agents in parallel <Pr n={27} />, each on its own branch: search, navigation, site-wide
          efficiency, and imports and the database. Each one had to write a report with measured before and
          after numbers from production builds, and I merged and re-measured everything at the end.
        </p>
        <p>The reports were more useful than the fixes. Two findings changed how I thought about the app:</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            The SQL was never slow. A search query took under a millisecond. What cost 100+ ms was two or
            three sequential round trips to Neon per search, each cached separately.
          </li>
          <li>
            Clicking from the homepage to the catalog took 763 ms, but the cards were in the page at 96 ms.
            The rest was a 0.7 second entrance animation that hid them, playing on every visit.
          </li>
        </ul>
        <Measurements
          rows={[
            { label: 'Homepage click → cards visible', before: '763 ms', after: '81 ms' },
            { label: 'Search for Canada + keyword', before: '110.6 ms', after: '1.5 ms' },
            { label: 'Cast a vote', before: '344 ms', after: '69 ms' },
            { label: 'Import one review card', before: '1,557 ms', after: '175 ms' },
            { label: 'Import 20 auto-approved events', before: '56.1 s', after: '0.22 s' },
          ]}
          caption={
            <>
              Medians from production builds, from <TextLink href={`${REPO}/tree/main/docs/perf`}>docs/perf</TextLink>.
              Votes and imports went from 5 and 17 database round trips to 1 and 2.
            </>
          }
        />
        <p>
          My favourite rejected idea came from the database agent. Keeping vote counts as columns on the{' '}
          <C>hackathons</C> table seemed obvious, but loading 261,000 test votes left that table at 198 MB,
          even after a <C>VACUUM</C>, because every vote rewrote a wide row with seven indexes. Totals moved
          to a side table kept up by a trigger, and the catalog table stayed at 136 kB.
        </p>

        <SubHeading>Then the server stopped answering searches at all</SubHeading>
        <p>
          The next step <Pr n={31} /> was to ship the whole catalog to the browser as a static file and run
          the same pure filter function there. I checked it against the API on 114 combinations of filters,
          sorts and offsets over the 310 real listings, and every one matched. A signed-out search now makes
          zero requests.
        </p>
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
        <p>
          One file turned out to be too big for people who never search, so it became four <Pr n={38} />,
          split by how often each part changes. On slow 3G the first search now draws in 81 ms instead of
          224.
        </p>
        <CatalogFiles />
        <Figure
          image={MEDIA.catalogFilters}
          alt="The catalog with a filter open, narrowing the results"
          caption="Every filter, sort and page of results is computed in the browser."
        />
        <p>
          The last pass <Pr n={45} /> was about money rather than speed: rebuilding the catalog every
          minute kept the database awake, so it now rebuilds every ten minutes (or right away after an
          edit) and Neon gets to suspend when nobody's writing. I also closed one PR without merging it{' '}
          <Pr n={33} />. Lazy-loading the search dropdowns saved 1.3 KB and made no measurable difference,
          and the variant that did help the first paint made the first tap take 7 seconds.
        </p>
      </Section>

      <Section id="covers" title="Covers">
        <p>
          Organizers upload cover images anywhere from 9 KB to 15 MB, and the catalog was showing the
          originals. Generating 640 and 1280 px WebP thumbnails after each upload <Pr n={32} /> cut the
          covers on a first desktop visit from 7.8 MB to 609 KB, and the largest paint from 6.3 seconds to
          0.58. Writing the thumbnail uses a compare-and-set, so an image replaced mid-generation doesn't get
          the old one's thumbnail. Along the way I found imports had been silently dropping every cover over
          4 MB <Pr n={35} />.
        </p>
        <p>
          Storage costs money too, so covers of past events get deleted 30 days after they end. The dry run
          listed 64 hackathons, "including Hack The North, Hack The Hill and Hack Atlantic", which is
          exactly the wrong list. That's where the "HNA approved" flag came from <Pr n={41} />: events I
          vouch for keep their covers forever and inherit approval for next year's edition.
        </p>
        <Figure
          wide
          image={MEDIA.sidePanel}
          alt="A hackathon's details open in a side panel over the catalog grid"
          caption="Clicking a card opens its details in a side panel over the grid. Opening the same link directly gives you the full page."
        />
      </Section>

      <Section id="discord" title="Discord runs itself">
        <p>
          The community lives on Discord, and every hackathon gets a channel. Upcoming events sit in Canada
          and US categories sorted by start date. When an event ends, its channel moves to an archive like{' '}
          <C>past-hackathons-h2-2026</C>, and when the next edition of a recurring event is imported, the old
          channel comes back, gets renamed, and gets a fresh pinned intro. There's no bot process running
          anywhere. It's all REST calls from serverless functions.
        </p>
        <p>
          Some channels were made by hand before the sync existed, and the sync kept making a second one
          next to them <Pr n={13} />. Names are now normalized before matching, so <C>hackthenorth</C>,{' '}
          <C>hack-the-north-🍁</C> and <C>sep-12-hack-the-north</C> all match Hack the North 2026. Matching
          is still exact after that, with no fuzzy guessing, because a wrong match renames someone else's
          channel.
        </p>
        <p>
          Moderation moved into Discord as well <Pr n={39} />. A private review channel shows one waiting
          event at a time with Approve, Reject and Merge buttons. Each button press arrives as a request
          signed with Ed25519 and goes through the same review code as the website, so deciding in either
          place settles both. Anyone in the server can suggest an event with <C>/add-hackathon</C>, which
          walks them through the website's form in a few Discord pop-ups.
        </p>
        <Figure
          image={MEDIA.discordReview}
          alt="A Discord review card for a submitted hackathon with Approve, Reject and Merge buttons"
          caption="One card at a time, with how many more are waiting. The message is rendered by the app's own review-card code; the event and submitter are sample data."
        />
        <p>
          The trickiest bug was rate limits. Discord allows two renames of a channel per ten minutes, and
          its client library sleeps for as long as Discord asks. Inside a function that gets killed after 60
          seconds, that meant dying halfway through a job:
        </p>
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
        <p>
          Channel jobs live in a Postgres table <Pr n={42} />. A transaction-level advisory lock makes sure
          only one worker runs across every deployment, jobs abandoned for 90 seconds get picked up again,
          and Vercel Queue wakes the worker at the time Discord says to retry.
        </p>
      </Section>

      <Section id="trust" title="Proving you were there">
        <p>
          A hacker profile is only worth something if people can't just claim every event. So there are
          three levels of proof.
        </p>
        <p>
          The strongest is an organizer check-in code: nine characters from an alphabet with no lookalike
          letters, valid from the event's start until 30 days after it ends. Wrong guesses are rate limited,
          and the error is the same whether the code is wrong or the event has no code at all, so you can't
          probe for which events use them.
        </p>
        <Figure
          image={MEDIA.organizerCheckin}
          alt="The organizer console's check-in tab showing a large check-in code for attendees"
          caption="The organizer console, with sample data. Attendees enter the code from their own profile."
        />
        <p>
          Next is your Devpost history. Devpost has no API, so the site asks you to put a code in your
          Devpost bio and then reads the page:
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
        <p>
          Everything else is self-reported, but checked. You can't claim two in-person events on the same
          day, or more than 5 in-person and 12 total in 30 days. An admin queue flags patterns like a burst
          of back-filled claims in your first week. Profiles show whether each event is verified or
          self-reported.
        </p>
        <Figure
          image={MEDIA.profile}
          alt="A hacker profile with stats and a table of attended events, each marked verified, self-reported or winner"
          caption="A hacker profile, filled with a made-up hacker for the screenshot. Verified, self-reported and winning events are marked separately."
        />
        <p>
          My favourite bug lived here <Pr n={47} />. A Devpost import failed with{' '}
          <C>invalid input value for enum attendance_source: "system_verified"</C>. Both production databases
          recorded the migration that adds that value as applied, and neither had it. I applied the SQL by
          hand and made import retries idempotent, because the crash had left half an import behind and a
          retry would have duplicated it.
        </p>
      </Section>

      <Section id="agents" title="Building with agents">
        <p>
          Almost every PR since November was written with Claude Code, usually in a separate worktree per
          task, and some, like <Pr n={45} />, went through rounds of review by GPT before I merged them. That's
          how one person shipped over 40 PRs in nine days, and how the test suite grew from 225 to 614 unit tests and 134 integration tests
          running against a real PostGIS database in Docker.
        </p>
        <p>
          What changed was where my time went. I spent less of it writing code and more deciding what to
          build, what to delete, and whether the numbers in a report were real. The performance PR worked
          because each agent had to prove its change with a measurement, and the one that couldn't got
          closed.
        </p>
      </Section>

      <Section id="differently" title="What I’d do differently">
        <ul className="list-disc space-y-3 pl-5">
          <li>
            <span className="text-neutral-900">Keep CI.</span> I deleted the GitHub Actions workflow after its
            deploy job failed four pushes in a row <Pr n={14} />, and from then on every PR says "run locally".
            Migrations aren't applied on deploy either, and with nothing checking them, production drifted from
            what the migration history claimed. That's how the enum bug got in.
          </li>
          <li>
            <span className="text-neutral-900">Use PostGIS or drop it.</span> Locations have a geography column
            with a spatial index that nothing queries. "Near me" ended up as a haversine check in the browser,
            which is fast enough at this size.
          </li>
          <li>
            <span className="text-neutral-900">Cut sooner.</span> Face Off and the email system lived for four
            months before I deleted them, and they made every change around them slower.
          </li>
        </ul>
        <p>
          Thanks to Nirek for the summer help, to everyone who filed issues and suggested events, and to the
          6,000+ people in the Discord who use the thing.
        </p>
      </Section>
    </article>
  )
}

export default HnaPage
