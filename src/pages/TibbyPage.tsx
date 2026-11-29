import { useEffect, useState, type ReactNode } from 'react'
import addContactPoster from '../assets/tibby/add-contact-poster.webp'
import addContact from '../assets/tibby/add-contact.mp4'
import dashboardLargeAvif from '../assets/tibby/dashboard-large.avif'
import dashboardLargeWebp from '../assets/tibby/dashboard-large.webp'
import dashboardSmallAvif from '../assets/tibby/dashboard-small.avif'
import dashboardSmallWebp from '../assets/tibby/dashboard-small.webp'
import weatherPoster from '../assets/tibby/weather-poster.webp'
import weatherRun from '../assets/tibby/weather-run.mp4'
import Link from '../components/Link'
import { SpeedChart, TeachChart } from '../components/TibbyCharts'
import { ArchitectureDiagram, LadderDiagram } from '../components/TibbyDiagrams'
import {
  C,
  Diagram,
  Figure,
  Measurements,
  Section,
  SubHeading,
  TextLink,
  Toc,
  type TocEntry,
} from '../components/Writeup'

const REPO = 'https://github.com/jamesjamcow/Tibby'
const pr = (number: number) => `${REPO}/pull/${number}`

const TOC: TocEntry[] = [
  { id: 'background', label: 'Background' },
  { id: 'how-it-works', label: 'How it works' },
  { id: 'speed', label: 'Making it fast' },
  { id: 'teaching', label: 'Teaching by showing' },
  { id: 'real-phone', label: 'A real phone' },
  { id: 'trust', label: 'Trust' },
  { id: 'next', label: 'What’s next' },
]

const META: { label: string; value: ReactNode }[] = [
  { label: 'Timeline', value: 'One week, November 2026' },
  { label: 'Team', value: 'Hamza Khan, Wajeeh Alam, James H and me' },
  {
    label: 'Stack',
    value: 'Expo (React Native), TypeScript, Kotlin, Android accessibility, OpenAI Responses and Realtime, Twilio',
  },
  { label: 'Code', value: <TextLink href={REPO}>github.com/jamesjamcow/Tibby</TextLink> },
]

/**
 * A portrait phone recording, sized for a two-up row. Like Writeup's Clip, it loops muted and
 * shows the poster with controls instead of autoplaying when reduced motion is on.
 */
function PhoneClip({ src, poster, label }: { src: string; poster: string; label: string }) {
  const [autoPlay] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  return (
    <video
      src={src}
      poster={poster}
      width={540}
      height={1200}
      aria-label={label}
      autoPlay={autoPlay}
      controls={!autoPlay}
      muted
      loop
      playsInline
      preload="metadata"
      className="h-auto w-full rounded-[1.25rem] bg-neutral-900/5 shadow-[0_1px_2px_rgb(0_0_0/0.12),0_8px_24px_-12px_rgb(0_0_0/0.25)]"
    />
  )
}

/** A short paragraph that leads with a bold line, for lists of lessons. */
function Lesson({ title, children }: { title: string; children: ReactNode }) {
  return (
    <p>
      <span className="font-medium text-neutral-900">{title}</span> {children}
    </p>
  )
}

function TibbyPage() {
  useEffect(() => {
    const previous = document.title
    document.title = 'Tibby — James Cao'
    return () => {
      document.title = previous
    }
  }, [])

  return (
    <article className="pb-8">
      <Toc entries={TOC} />

      <header className="mt-11">
        <Link to="/projects" className="text-sm text-neutral-500 transition-colors hover:text-neutral-900">
          ← Projects
        </Link>
        <h1 className="mt-6 font-serif text-3xl font-medium text-neutral-900">Tibby</h1>
        <p className="mt-2 text-base text-neutral-500">A voice assistant that uses your Android phone for you.</p>

        <dl className="mt-8 grid gap-x-6 gap-y-3 border-y border-neutral-900/10 py-5 text-sm leading-6 sm:grid-cols-[7rem_minmax(0,1fr)]">
          {META.map(({ label, value }) => (
            <div key={label} className="contents">
              <dt className="text-neutral-400">{label}</dt>
              <dd className="-mt-3 text-neutral-700 sm:mt-0">{value}</dd>
            </div>
          ))}
        </dl>
      </header>

      <div className="mt-10 space-y-5 text-base leading-7">
        <p>
          Double-press the side button and say “reply to Sarah and tell her 3 works.” A cursor starts
          moving on the phone and does it the way you would: it opens Gmail, finds Sarah’s email, taps
          Reply, types, and asks before it sends. The whole time, Tibby tells you in your earbuds what
          it’s doing.
        </p>
        <p>
          ChatGPT’s voice mode on your phone can talk to you about your email. It can’t open Gmail and
          answer it. <strong className="font-medium text-neutral-900">Tibby is computer use for
          phones</strong>: it reads what’s on the screen and taps, types and swipes through the apps
          you already have. Most of the week went into making it fast enough that asking beats doing
          it yourself.
        </p>
      </div>

      <figure className="my-10">
        <div className="mx-auto grid max-w-[34rem] grid-cols-2 gap-4 sm:gap-6">
          <PhoneClip
            src={weatherRun}
            poster={weatherPoster}
            label="Real run: Tibby opens Chrome, taps through its first-run screens and searches for today's weather."
          />
          <PhoneClip
            src={addContact}
            poster={addContactPoster}
            label="Scripted run: the cursor glides through Google Contacts and saves a new contact."
          />
        </div>
        <figcaption className="mt-4 text-sm leading-6 text-neutral-500">
          Left, a real run on the Android emulator: asked “what’s the weather like today?”, Tibby
          (<C>gpt-6-luna</C>, with one escalation to <C>gpt-6.1-terra</C>; 4 model calls) opens
          Chrome, gets past first-run screens nobody scripted, and searches. The emulator has no
          weather app, so a search is the right call. Right, the cursor on its own: Hands driven by a
          script through the hub, no model, filling in a contact. Location blurred.
        </figcaption>
      </figure>

      <Section id="background" title="Background">
        <p>
          Tibby started as a four-person build with an unusual rule. Each of us owned one part of the
          app, and each part was mostly written by its own coding agent. One shared file,{' '}
          <C>CONTRACT.md</C>, defined every message the parts could send each other. Each agent built
          and tested its part alone, against fakes of the other three, then wrote down what it
          needed from a person in a <C>STATUS.md</C> and kept going. A small hook told an agent that
          stopped early to get back to work.
        </p>
        <p>
          The parts were stitched together on a Galaxy S21 at the end of the first day. Everything
          after that, 19 pull requests’ worth, was about what a real phone does to a demo: making it
          faster, making it honest about when it’s done, and teaching it new things.
        </p>
      </Section>

      <Section id="how-it-works" title="How it works">
        <p>
          Everything runs in one Expo app on the phone, with no laptop server. The internet is only
          for the models. The app has four parts that never call each other directly. Each opens its
          own WebSocket to a tiny hub on the phone, <C>ws://127.0.0.1:8765</C>, and sends JSON
          through it.
        </p>
        <ul className="list-disc space-y-2 pl-5 marker:text-neutral-400">
          <li>
            <span className="text-neutral-900">Hands</span> is the only native code: a Kotlin module
            with an Android accessibility service that reads the screen and acts on it, a cursor that
            glides to each target before it’s touched, and the hub itself.
          </li>
          <li>
            <span className="text-neutral-900">Mind</span> is the brain. It works out what a request
            means, splits it into sub-goals, and drives the phone one checked step at a time.
          </li>
          <li>
            <span className="text-neutral-900">Mouth</span> is Tibby’s voice, on OpenAI Realtime. It
            turns speech into requests and speaks the Mind’s lines, and never decides anything. Next
            to it sits the <span className="text-neutral-900">Caller</span>, which phones people for
            you and says up front that it’s an AI.
          </li>
          <li>
            <span className="text-neutral-900">Stage</span> is a live dashboard that watches the hub,
            plus the cursor art, the icon, and notes on how common apps label their buttons.
          </li>
        </ul>
        <Diagram
          label="Architecture: the Mind, the Mouth and the Caller are WebSocket clients of a hub inside Hands, on the phone. Hands holds the accessibility service, the cursor overlay and the notification listener. The Mind calls OpenAI's Responses API, the Mouth streams audio with OpenAI Realtime, the Caller places calls through GPT-Live and Twilio, and an optional laptop dashboard watches the hub."
          caption="One app, four parts, one hub. Separate sockets are what let four people build at the same time, each against stand-ins for the others."
        >
          <ArchitectureDiagram />
        </Diagram>
        <Figure
          wide
          image={{
            avif: [dashboardSmallAvif, dashboardLargeAvif],
            webp: [dashboardSmallWebp, dashboardLargeWebp],
            width: 2400,
            height: 1350,
          }}
          alt="Tibby's dashboard mid-task: the conversation on the left, the plan with steps one to three ticked and step three, open Sarah's email, active, a mock of the phone showing the Gmail inbox, and a log of taps and screen reads."
          caption="Stage’s dashboard replaying the scripted demo story: the conversation, the plan with a reason for every step, a mock of the phone, and how soon each tap lands after Tibby starts saying it."
        />
      </Section>

      <Section id="speed" title="Making it fast">
        <p>
          The first version was slow in the most honest way possible: one call to a frontier model per
          tap. Read the screen, ask Claude Opus what to tap, tap, repeat. Against a pretend phone with
          the real model, a step averaged <C>1.9 s</C> and the first “what does the user want” call{' '}
          <C>2.9 s</C>. Replying to one email took <C>9</C> actions and <C>30 s</C>, speech included. Watching a cursor
          think for two seconds before every tap isn’t a product.
        </p>
        <p>
          So we{' '}
          <TextLink href={pr(2)}>rebuilt the Mind</TextLink> around one idea:{' '}
          <strong className="font-medium text-neutral-900">try the cheapest route first, and only
          pay for a model call when code can’t do the job.</strong>
        </p>
        <Diagram
          label="The Mind's ladder: shortcut, then recipe, then the executor model, then escalation to a larger model with a screenshot. Shortcuts and recipes cost no model calls. Every sub-goal ends with a check in code."
          caption="Each rung runs only when the one before it can’t do the job."
        >
          <LadderDiagram />
        </Diagram>
        <ol className="list-decimal space-y-2 pl-5 marker:text-neutral-400">
          <li>
            <span className="text-neutral-900">Shortcuts.</span> Android already knows how to open a
            drafted email (<C>mailto:</C>), a text, an alarm or a map route. A request that matches
            one locally skips the model entirely.
          </li>
          <li>
            <span className="text-neutral-900">Recipes.</span> Every task that succeeds is saved as
            stable selectors (resource ids and labels, never coordinates) and replayed in code next
            time, with each step checked.
          </li>
          <li>
            <span className="text-neutral-900">The executor.</span> A small, fast model reads a
            compact text version of the screen and plans up to four actions per call, each with what
            it expects to happen. An unchanged screen goes over as a hash instead of being sent again.
          </li>
          <li>
            <span className="text-neutral-900">Escalation.</span> After two misses in a row, or on a
            screen the accessibility tree can’t read, a larger model gets a screenshot.
          </li>
        </ol>
        <p>
          The same rewrite let one request hold several tasks (“open Spotify, then text Alex I’m late,
          then call Mom”), which the first version couldn’t do at all, and added a spoken confirmation
          before anything that sends.
        </p>

        <SpeedChart />

        <Measurements
          caption="The same simulated runs as the chart, except the cursor glide, which was measured on the Android emulator."
          rows={[
            { label: 'First action, replying to Sarah', before: '6.3 s', after: '0.7 s' },
            { label: 'Model calls for that reply', before: '9', after: '4, or 1 when repeated' },
            { label: '“Email Hamza saying I’m late”', before: '~9 step calls', after: '0 calls, 1.8 s' },
            { label: '“Stop”, mid-task', before: '0.3 s', after: '0.15 s' },
            { label: 'Cursor glide, fast mode', before: '580–930 ms', after: '≈ 280 ms' },
          ]}
        />

        <SubHeading>On real models</SubHeading>
        <p>
          Those before-and-after numbers come from a simulation, so here’s what was measured with real
          model calls. The router decides where a request goes. We ran{' '}
          <TextLink href={pr(14)}>23 requests</TextLink> against <C>gpt-6-luna</C>, against app lists
          with and without a weather app, a food app and a recorder. It got <C>19/23</C> on the first
          prompt and <C>46/46</C> after the fix described below (two runs each), at a median of{' '}
          <C>2.6–3.0 s</C> per call depending on the run. A taught skill replayed on the emulator in{' '}
          <C>4.6–6.4 s</C> with no model calls at all, which is the next section.
        </p>
      </Section>

      <Section id="teaching" title="Teaching by showing">
        <p>
          Some things don’t have a shortcut. So you can{' '}
          <TextLink href={pr(4)}>teach Tibby</TextLink>: say you’re going to show it something, do it
          on the phone yourself, and say “done.” The accessibility service records your taps, typing
          and scrolls. Code compiles them into a skill with a check for each step. Then a single model
          call names the skill and works out which values were only examples, so “add a contact called
          Priya” works after you taught it with “Sam.”
        </p>
        <p>
          A lesson can be replayed in four ways, so we measured all four against eight ways an app can
          drift after the lesson:
        </p>

        <TeachChart />

        <p>
          Pixel replay is as fast as anything until the layout moves, and it can’t tell when it has
          failed. Asking the model every time always gets there, but slower. Hybrid runs the recorded
          script in code and hands off to the model only when the script can’t go on, so it got all
          eight at the script’s speed. That’s the one we built.
        </p>
        <p>
          On the Android emulator, with real injected touches in Google Contacts, a taught “add a
          contact” ran <C>5</C> times in a row in <C>4.6–6.4 s</C>, with <C>0</C> model calls, and each
          run was checked against the phone’s contacts database. Those runs also found a bug no
          simulation would: Contacts shows a “some menu items have moved” tip, and while it’s up Android
          hides the whole app from accessibility. Tibby now closes tips that are in the way, and never
          pins a check to one.
        </p>
      </Section>

      <Section id="real-phone" title="What a real phone does to a demo">
        <Lesson title="Room chatter cancelled everything.">
          On the first real-phone run, every scrap of speech the mic caught started a new decision,
          which cancelled the running task. Nothing got past “press home,” and narration queued up
          to play minutes late. Now it’s one command per press, and a stale line is dropped instead of
          spoken late.
        </Lesson>
        <Lesson title="Samsung stops the clock.">
          One UI freezes JavaScript timers for apps in the background, so the mic cap and the idle
          sleep fired <C>19–47 s</C> late. Every timer{' '}
          <TextLink href={pr(11)}>now runs off a native 250 ms tick</TextLink>. On the S21 the
          12-second mic cap now fires at <C>12.0–12.2 s</C>.
        </Lesson>
        <Lesson title="Tibby talked to itself.">
          The voice model’s automatic replies answered background noise, and its own echo (“Hey there!
          Nice to hear from you.”). It{' '}
          <TextLink href={pr(8)}>now replies only to transcripts with real words</TextLink>, one
          response at a time.
        </Lesson>
        <Lesson title="“Done” when it wasn’t.">
          The model would declare success on an unsaved form or a loading screen, and one typing action
          wiped a page of the user’s notes. Now{' '}
          <TextLink href={pr(13)}>“done” needs evidence on screen</TextLink>, and typing can’t erase
          text the user wrote.
        </Lesson>
        <Lesson title="The weather became a Google search.">
          The router never knew which apps were installed, so “what’s the weather like?” went to
          Chrome even though Samsung Weather was on the phone, with no icon in the app drawer, it turned
          out. The fix wasn’t a rule about weather. The router now sees the installed apps and is told
          to work out what you want to end up with: something you taught it, then an app made for the
          job, then a search. Code enforces the guarantees on top. That’s the <C>19/23</C> to{' '}
          <C>46/46</C> above.
        </Lesson>
      </Section>

      <Section id="trust" title="Trust">
        <p>An assistant that can tap Send needs brakes.</p>
        <ul className="list-disc space-y-2 pl-5 marker:text-neutral-400">
          <li>Anything you can’t take back (send, call, pay, delete, post) waits for a spoken yes.</li>
          <li>
            The Caller uses a stock voice, says it’s an AI calling on your behalf, and only dials
            numbers on an allowlist.
          </li>
          <li>
            From your address book,{' '}
            <TextLink href={pr(19)}>only the names you mention reach the model</TextLink>. Numbers and
            emails never do.
          </li>
          <li>
            <TextLink href={pr(6)}>Unlocking a PIN-locked phone by voice</TextLink> needs your phrase
            and your trusted earbuds. The PIN is encrypted with an Android Keystore key, the phrase is
            stored only as a salted hash, and Tibby tries once.
          </li>
          <li>Saying “stop” cuts Tibby off mid-sentence, hides the cursor and cancels the task.</li>
        </ul>
      </Section>

      <Section id="next" title="What’s next">
        <Lesson title="Real end-to-end numbers.">
          The ladder’s speedup above is simulated. The next benchmark is the full demo on the S21 with
          real models, including the time from the end of a request to Tibby’s first word, which
          hasn’t been measured on OpenAI Realtime yet.
        </Lesson>
        <Lesson title="Seeing what you see.">
          <TextLink href={pr(15)}>An open pull request</TextLink> gives the router all the text on
          your screen, plus one look at a screenshot when it needs one. In testing, “find this place”
          over a photo of ramen got to Maps results in about <C>6 s</C>.
        </Lesson>
        <Lesson title="No laptop.">
          Setup still needs a laptop to push API keys to the phone.{' '}
          <TextLink href={pr(18)}>Another open pull request</TextLink> moves it onto the phone.
        </Lesson>
        <p>
          Thanks to Hamza, Wajeeh and James for building Hands, Mouth and Stage, and for a week of
          watching a cursor slowly learn to use a phone.
        </p>
      </Section>
    </article>
  )
}

export default TibbyPage
