import type { ReactNode } from 'react'
import PhotoRow from './components/PhotoRow'

const NAV_LINKS = ['projects', 'community', 'writing']

function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      className="text-neutral-700 underline decoration-neutral-300 underline-offset-4 transition-colors hover:decoration-neutral-500"
    >
      {children}
    </a>
  )
}

function App() {
  return (
    <div className="relative min-h-screen overflow-x-clip">
      {/* Grainy light-brown circular wash, fixed behind the whole page (see index.css). */}
      <div aria-hidden className="grainy-wash" />

      <div className="relative mx-auto max-w-[46rem] px-4 pb-24">
        <div className="mx-auto max-w-[36rem]">
          <header className="flex items-baseline justify-between pt-10">
            <a href="#" className="font-serif text-base font-medium text-neutral-900">
              James Cao
            </a>
            <nav className="flex gap-5 text-sm text-neutral-600">
              {NAV_LINKS.map((link) => (
                <a key={link} href="#" className="transition-colors hover:text-neutral-900">
                  {link}
                </a>
              ))}
            </nav>
          </header>

          <section className="mt-11 space-y-5 text-base leading-7">
            <p>
              I'm a first year at @University of Waterloo studying computer science. My most recent
              work was founding and running <TextLink href="#">Hack Canada</TextLink>, one of
              Canada's largest hackathons.{' '}
              <TextLink href="#">Read more</TextLink>
            </p>
            <p>
              Lately I've been working on building AI assistants, like{' '}
              <TextLink href="#">Tibby</TextLink>, an assistant that can take control of your phone,
              and{' '}
              <TextLink href="#">Screwceus</TextLink>, which helps you build robots.
            </p>
          </section>
        </div>

        <div className="mt-8">
          <PhotoRow />
        </div>

        <section className="mx-auto mt-10 max-w-[36rem] space-y-5 text-base leading-7">
          <p>
            My work at Hack Canada has made me value persistent agents like Grokbot and Dot, so
            I've been building more of them and testing what they can do.
          </p>
          <p>
            In terms of the work I like to do, I've always been drawn to software-focused products,
            while understanding the marketing, sales, finance, and logistics side at a high level.
          </p>
          <p>
            My side passion has always been robotics, which you can see in the projects below. I
            believe that to build a great product, you have to be a great user in that space
            yourself. That's how you develop the instinct and taste that others won't have.
          </p>
        </section>
      </div>
    </div>
  )
}

export default App
