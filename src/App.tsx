import type { ReactNode } from 'react'
import PhotoRow from './components/PhotoRow'
import ProjectGrid from './components/ProjectGrid'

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
            Hack Canada got me on persistent agents like Grokbot and Dot, so I've been building in
            that direction, testing how much of the work I enjoy (and very not enjoy) the newer
            models can take on.
          </p>
          <p>
            I'm drawn to software where product technical decisions require a high level
            understanding of marketing, sales, and finance. I also believe taste is earned: I need
            to use a product, or spend time in its sector, before I have an instinct for how it
            should work.
          </p>
          <p>
            P.S. Lately that's meant robotics too. As the projects below show, building something
            physical excites me just as much.
          </p>
        </section>

        <section aria-label="Projects" className="mt-10">
          <ProjectGrid />
        </section>
      </div>
    </div>
  )
}

export default App
