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
            My experience at Hack Canada made me value more persistent agents like Grokbot and Dot,
            so I've been building a lot more in that direction and really seeing what we're able to
            do with newer models in terms of the overall work that I like doing.
          </p>
          <p>
            I think I've been really interested in software-focused products that require or utilize
            an understanding of marketing, sales, and finance alongside technical decisions. My
            overarching belief in the things I build is that I have to first develop or use that
            product, or be in that sector for a very long time, in order to develop almost like an
            instinct or a taste for how that product functions.
          </p>
          <p>
            P.S. My past passion has been robotics lately. As you can see in the products below, I
            find building something physical also super exciting as well.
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
