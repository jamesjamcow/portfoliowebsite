import { useEffect, useRef, useState, type ReactNode } from 'react'
import addContactPoster from '../assets/tibby/add-contact-poster.webp'
import addContact from '../assets/tibby/add-contact.mp4'
import dashboardLargeAvif from '../assets/tibby/dashboard-large.avif'
import dashboardLargeWebp from '../assets/tibby/dashboard-large.webp'
import dashboardSmallAvif from '../assets/tibby/dashboard-small.avif'
import dashboardSmallWebp from '../assets/tibby/dashboard-small.webp'
import weatherPoster from '../assets/tibby/weather-poster.webp'
import weatherRun from '../assets/tibby/weather-run.mp4'
import Link from '../components/Link'
import { RouterChart, SpeedChart, TeachChart, TimerChart } from '../components/TibbyCharts'
import { AtAGlance, BuildSetup, ContactsPrivacy, ScreenReading, TeachSteps } from '../components/TibbyDiagrams'
import { LadderExplorer, RequestWalkthrough } from '../components/TibbyInteractive'
import { C, Figure, Section, SubHeading, TextLink, Toc, type TocEntry } from '../components/Writeup'

const REPO = 'https://github.com/jamesjamcow/Tibby'
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'
const pr = (number: number) => `${REPO}/pull/${number}`

const TOC: TocEntry[] = [
  { id: 'how-we-built-it', label: 'How we built it' },
  { id: 'one-request', label: 'One request' },
  { id: 'speed', label: 'Making it fast' },
  { id: 'teaching', label: 'Teaching by showing' },
  { id: 'real-phone', label: 'A real phone' },
  { id: 'trust', label: 'Keeping it safe' },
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
 * A portrait phone recording, sized for a two up row. It loops muted with its controls showing,
 * so it can always be paused, and shows the poster instead of autoplaying under reduced motion.
 */
function PhoneClip({ src, poster, label }: { src: string; poster: string; label: string }) {
  const [autoPlay] = useState(() => !window.matchMedia(REDUCED_MOTION).matches)
  const video = useRef<HTMLVideoElement>(null)

  // Turning reduced motion on while the page is open pauses a clip that's already playing.
  useEffect(() => {
    const query = window.matchMedia(REDUCED_MOTION)
    const onChange = () => {
      if (query.matches) video.current?.pause()
    }
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  return (
    <video
      ref={video}
      src={src}
      poster={poster}
      width={540}
      height={1200}
      aria-label={label}
      autoPlay={autoPlay}
      controls
      muted
      loop
      playsInline
      preload="metadata"
      className="h-auto w-full rounded-[1.25rem] bg-neutral-900/5 shadow-[0_1px_2px_rgb(0_0_0/0.12),0_8px_24px_-12px_rgb(0_0_0/0.25)]"
    />
  )
}

/** A sentence set apart from the prose: the one idea a section turns on. */
function KeyIdea({ children }: { children: ReactNode }) {
  return (
    <p className="border-l-2 border-[rgb(154_79_28/0.55)] py-0.5 pl-4 font-serif text-lg leading-7 text-neutral-900">
      {children}
    </p>
  )
}

/** One thing the real phone taught us: what went wrong, and what changed. */
function Finding({
  title,
  problem,
  fix,
  children,
}: {
  title: string
  problem: ReactNode
  fix: ReactNode
  children?: ReactNode
}) {
  return (
    <div className="rounded-xl border border-neutral-900/10 bg-white/60 px-4 py-4 sm:px-5">
      <h3 className="font-medium text-neutral-900">{title}</h3>
      <dl className="mt-2 space-y-2 text-[15px] leading-6.5">
        <div>
          <dt className="text-xs tracking-wide text-neutral-500 uppercase">What happened</dt>
          <dd>{problem}</dd>
        </div>
        <div>
          <dt className="text-xs tracking-wide text-neutral-500 uppercase">What changed</dt>
          <dd>{fix}</dd>
        </div>
      </dl>
      {children}
    </div>
  )
}

const GUARDRAILS: { title: string; body: ReactNode }[] = [
  {
    title: 'A spoken yes',
    body: 'By default, a step Tibby recognizes as one you can’t take back (send, call, pay, delete, post) waits for you to say yes, checked against your own words.',
  },
  {
    title: 'An honest caller',
    body: 'The Caller uses a stock voice, opens by saying it’s an AI calling for you, and only dials numbers on an allowlist.',
  },
  {
    title: 'Names, not numbers',
    body: (
      <>
        From your address book,{' '}
        <TextLink href={pr(19)}>only the names you mention reach the router</TextLink>, marked with
        whether each has a number or email, never the numbers or emails themselves.
      </>
    ),
  },
  {
    title: 'Unlocking with care',
    body: (
      <>
        <TextLink href={pr(6)}>Unlocking a PIN locked phone by voice</TextLink> needs your phrase and
        your trusted earbuds. The PIN is encrypted with an Android Keystore key, the phrase is kept
        only as a salted hash, and Tibby tries once.
      </>
    ),
  },
  {
    title: 'Stop means stop',
    body: 'Saying “stop” cuts Tibby off midsentence, hides the cursor and cancels the task.',
  },
]

function TibbyPage() {
  useEffect(() => {
    const previous = document.title
    document.title = 'Tibby James Cao'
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
          Double press the side button and say “reply to Sarah and tell her 3 works.” A cursor starts
          moving on the phone and does it the way you would: it opens Gmail, finds Sarah’s email, taps
          Reply, types, and asks before it sends. The whole time, Tibby tells you in your earbuds what
          it’s doing.
        </p>
        <p>
          ChatGPT’s voice mode on your phone can talk to you about your email. Tibby works the phone
          itself. <strong className="font-medium text-neutral-900">It’s computer use for phones</strong>:
          it reads what’s on the screen and taps, types and swipes through the apps you already have.
          Most of the week went into making it fast enough that asking beats doing it yourself.
        </p>
      </div>

      <figure className="my-10">
        <div className="mx-auto grid max-w-[34rem] grid-cols-2 gap-4 sm:gap-6">
          <PhoneClip
            src={weatherRun}
            poster={weatherPoster}
            label="Real run: Tibby opens Chrome, taps through its first run screens and searches for today's weather."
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
          Chrome, gets past first run screens nobody scripted, and searches. The emulator has no
          weather app, so a search is the right call. Right, the cursor on its own: Hands driven by a
          script through the hub, no model, filling in a contact. Location blurred.
        </figcaption>
      </figure>

      <AtAGlance />

      <Section id="how-we-built-it" title="How we built it">
        <p>
          Tibby started as a four person build with an unusual rule. Each of us owned one part of the
          app, and each part was mostly written by its own coding agent. Think of four contractors
          building four rooms of one house at the same time, each against cardboard walls where the
          other rooms will go.
        </p>
        <p>
          The floor plan was one shared file, <C>CONTRACT.md</C>, which spelled out every message the
          parts could send each other. Each agent built and tested its part alone against fakes of the
          other three, wrote down what it needed from a person in a <C>STATUS.md</C>, and kept going.
          A small hook told an agent that stopped early to get back to work.
        </p>
        <BuildSetup />
        <p>
          The parts were stitched together on a Galaxy S21 at the end of the first day. Everything
          after that, 19 pull requests’ worth, was about what a real phone does to a demo: making it
          faster, making it honest about when it’s done, and teaching it new things.
        </p>
      </Section>

      <Section id="one-request" title="One request, start to finish">
        <p>
          Three of the parts ship together in one app on the phone, with no server of our own; the
          fourth, Stage, is a dashboard on a laptop. They never call each other directly. Each one
          connects to a tiny message hub on the phone and sends it short JSON messages, the way people
          in different rooms might pass notes through one mailbox. That indirection is what let four
          people build at the same time.
        </p>
        <ul className="space-y-1.5 pl-0">
          {[
            ['Hands', 'reads the screen, taps and types, and draws the cursor. It’s the only native Android code, and it runs the hub.'],
            ['Mind', 'works out what you want and drives the phone one checked step at a time.'],
            ['Mouth', 'is the voice in your earbuds. Next to it sits the Caller, which phones people for you.'],
            ['Stage', 'is a live dashboard on a laptop that watches the hub over USB.'],
          ].map(([name, what]) => (
            <li key={name} className="flex gap-3">
              <span className="w-14 shrink-0 font-medium text-neutral-900">{name}</span>
              <span>{what}</span>
            </li>
          ))}
        </ul>
        <p>Here is the request from the top of the page, one message at a time.</p>

        <RequestWalkthrough />

        <SubHeading>How Tibby reads a screen</SubHeading>
        <p>
          Tibby doesn’t look at the screen the way you do. For screen readers, the tools blind
          people use to hear their phone, Android keeps a running list of the buttons and labels each
          app exposes. Hands reads that list through an accessibility service, the same permission a
          screen reader asks for.
        </p>
        <p>
          Text is a much better fit than pixels. A list of labels is small, so the model reads it
          quickly and cheaply, and “tap the button that says Reply” never misses by a few pixels.
          A screenshot only comes out when the list isn’t enough, like a web page that doesn’t
          describe itself.
        </p>

        <ScreenReading />

        <Figure
          wide
          image={{
            avif: [dashboardSmallAvif, dashboardLargeAvif],
            webp: [dashboardSmallWebp, dashboardLargeWebp],
            width: 2400,
            height: 1350,
          }}
          alt="Tibby's dashboard midtask: the conversation on the left, the plan with steps one and two ticked and step three, open Sarah's email, active, a mock of the phone showing the Gmail inbox, and a log of taps and screen reads."
          caption="Stage’s dashboard replaying the first version’s scripted demo story, before the rebuild below, when Tibby still walked to Gmail through the home screens: the conversation, the plan with a reason for every step, a mock of the phone, and how soon each tap lands after Tibby starts saying it."
        />
      </Section>

      <Section id="speed" title="Making it fast">
        <p>
          The first version was slow in the most honest way possible: one call to a frontier model
          per tap. Read the screen, ask Claude Opus what to tap, tap, repeat. Against a pretend phone
          with the real model, each step averaged <C>1.9&nbsp;s</C> and the first “what does the user
          want” call <C>2.9&nbsp;s</C>. Replying to one email took <C>9</C> actions and{' '}
          <C>30&nbsp;s</C>, speech included (<C>25.8&nbsp;s</C> in the simulated rerun charted below).
          Watching a cursor think for two seconds before every tap isn’t a product.
        </p>
        <p>
          So we <TextLink href={pr(2)}>rebuilt the Mind</TextLink> around one idea:
        </p>
        <KeyIdea>Try the cheapest route first, and only pay for a model call when code can’t do the job.</KeyIdea>
        <p>
          It works like finding your way somewhere. If you know the way, you just go. If not,
          someone sketches the route, and at each turn you check your own notes from last time before
          asking for help, and you ask the expert last. A request goes down the ladder below only as
          far as it has to. Pick one to see which rungs it uses.
        </p>

        <LadderExplorer />

        <p>
          The rebuild also moved the Mind from Claude Opus to OpenAI’s small <C>gpt-6-luna</C> for
          planning and picking taps, and keeps the larger <C>gpt-6.1-terra</C> for the screenshot
          rung (and, by default, for naming taught skills). Luna was listed at $0.10 per million
          input tokens and Terra at $1, so while driving the phone the expensive model only comes in
          when the cheap one has missed twice in a row or can’t read the screen.
        </p>

        <SpeedChart />

        <p>
          Two smaller numbers from the same rebuild: in the simulation, saying “stop” midtask now
          cancels in <C>0.15&nbsp;s</C> instead of <C>0.3&nbsp;s</C>, and on the emulator the cursor’s fast
          glide takes about <C>280&nbsp;ms</C> instead of <C>580–930&nbsp;ms</C>.
        </p>
      </Section>

      <Section id="teaching" title="Teaching by showing">
        <p>
          Some things don’t have a shortcut. So you can{' '}
          <TextLink href={pr(4)}>teach Tibby</TextLink>: say you’re going to show it something, do
          it on the phone yourself, and say “done.” The accessibility service records the taps,
          typing and scrolls Android reports, along with the control each tap landed on. Code turns
          that into a skill, with checks along the way wherever the screen allows. One model call
          then names the skill and works out which values were only examples, so a contact you
          taught with one name can be added later with any other.
        </p>

        <TeachSteps />

        <p>
          There are four ways to replay a lesson, so we measured all four against eight ways an app
          can drift after you teach it. The difference is like two kinds of directions. “Walk 200
          steps, then turn left” works until something moves. “Turn left at the bakery” survives a
          new crosswalk, because it’s tied to what things are, not where they were.
        </p>

        <TeachChart />

        <p>
          Pixels is as fast as anything until the layout moves, and it can’t tell when it has
          failed. Guided always got there, but took about twice as long. Hybrid runs the script and
          calls in the model only when the script can’t go on. It passed all eight and matched the
          script’s 2.2&nbsp;s median, so it’s the default Tibby runs. Its one cost shows in the last
          row: when the script fails, the failed attempt is paid for first, so Hybrid took{' '}
          <C>5.0&nbsp;s</C> where Guided took <C>4.3&nbsp;s</C>.
        </p>

        <p>
          The emulator runs also found a bug no simulation would. Contacts shows a “some menu items
          have moved” tip, and while it’s up, Android hides the whole app from accessibility. To
          Tibby the screen went blank. It now closes tips that are in the way (only with buttons like
          “Got it” or “Not now”, never “OK” or “Allow”), and never pins a check to one.
        </p>
      </Section>

      <Section id="real-phone" title="What a real phone does to a demo">
        <p>
          A pretend phone is polite. A real one has room noise, a phone maker that pauses
          background apps, and apps hidden in places you wouldn’t guess. Here are five of the
          problems it found.
        </p>
        <div className="space-y-4">
          <Finding
            title="Room chatter cancelled everything"
            problem={
              <>
                On the first real phone run, every scrap of speech the mic caught started a new
                decision, which cancelled the running task. Nothing got past “press home,” and
                narration queued up to play minutes late.
              </>
            }
            fix="One command per press. A line that has gone stale is dropped instead of spoken late."
          />
          <Finding
            title="Samsung stops the clock"
            problem={
              <>
                Samsung’s One UI stops JavaScript timers for apps in the background, and Tibby does
                its work while other apps are in front. Its 12 second mic limit and its idle sleep
                fired far too late.
              </>
            }
            fix={
              <>
                A <TextLink href={pr(11)}>native 250 ms tick</TextLink> now fires any timer that’s
                overdue, as a backup to React Native’s own timers, and it keeps ticking in the
                background.
              </>
            }
          >
            <TimerChart />
          </Finding>
          <Finding
            title="Tibby talked to itself"
            problem={
              <>
                The voice model replied on its own to background noise and to its own echo (“Hey
                there! Nice to hear from you.”).
              </>
            }
            fix={
              <>
                It <TextLink href={pr(8)}>now replies only to transcripts with real words</TextLink>,
                one response at a time.
              </>
            }
          />
          <Finding
            title="“Done” when it wasn’t"
            problem="The model would declare success on an unsaved form or a loading screen, and one typing action wiped a page of the user’s notes."
            fix={
              <>
                <TextLink href={pr(13)}>“Done” needs evidence on screen</TextLink>, a loading screen
                is waited out before it’s checked, and Tibby refuses to type over text you already
                wrote in a note or draft unless the task asks to change it.
              </>
            }
          />
          <Finding
            title="The weather became a Google search"
            problem={
              <>
                The router never knew which apps were installed, so “what’s the weather like?” went
                to Chrome even though Samsung Weather was on the phone. It turned out to have no icon
                in the app drawer at all.
              </>
            }
            fix={
              <>
                Not a rule about weather. The router now sees the installed apps and is told to work
                out what you want to end up with, then take the first of: something you taught it,
                an app made for the job, a search. Code enforces the guarantees on top, like never
                starting navigation unless you asked to be taken somewhere.
              </>
            }
          >
            <RouterChart />
          </Finding>
        </div>
      </Section>

      <Section id="trust" title="Keeping it safe">
        <p>An assistant that can tap Send needs brakes.</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {GUARDRAILS.map((guardrail) => (
            <div
              key={guardrail.title}
              className="rounded-xl border border-neutral-900/10 bg-white/60 px-4 py-3.5 sm:last:odd:col-span-2"
            >
              <h3 className="font-medium text-neutral-900">{guardrail.title}</h3>
              <p className="mt-1 text-[15px] leading-6.5">{guardrail.body}</p>
            </div>
          ))}
        </div>
        <ContactsPrivacy />
      </Section>

      <Section id="next" title="What’s next">
        <ul className="space-y-4 pl-0">
          <li>
            <span className="font-medium text-neutral-900">Real end to end numbers.</span> The
            ladder’s speedup above is simulated. The next benchmark is the full demo on the S21 with
            real models, including the time from the end of a request to Tibby’s first word, which
            hasn’t been measured on OpenAI Realtime yet.
          </li>
          <li>
            <span className="font-medium text-neutral-900">Seeing what you see.</span>{' '}
            <TextLink href={pr(15)}>An open pull request</TextLink> gives the router all the text on
            your screen, plus one look at a screenshot when it needs one. In testing, “find me a place
            to get some of this food” over a photo of ramen got to Maps results in about{' '}
            <C>6&nbsp;s</C>.
          </li>
          <li>
            <span className="font-medium text-neutral-900">No laptop.</span> Setup still needs a
            laptop to push API keys to the phone.{' '}
            <TextLink href={pr(18)}>Another open pull request</TextLink> moves it onto the phone.
          </li>
        </ul>
        <p>
          Thanks to Hamza, Wajeeh and James H for building Hands, Mouth and Stage, and for a week of
          watching a cursor slowly learn to use a phone.
        </p>
      </Section>
    </article>
  )
}

export default TibbyPage
