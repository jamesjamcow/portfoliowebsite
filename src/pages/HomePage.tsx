import type { ReactNode } from 'react'
import Link from '../components/Link'
import PhotoRow from '../components/PhotoRow'
import ProjectGrid from '../components/ProjectGrid'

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

function HomePage() {
  return (
    <>
      <section className="mt-11 space-y-5 text-base leading-7">
        <p>
          I'm a first year at @University of Waterloo studying computer science. My most recent work
          was founding and running <TextLink href="#">Hack Canada</TextLink>, one of Canada's
          largest hackathons. <TextLink href="#">Read more</TextLink>
        </p>
        <p>
          Lately I've been working on building AI assistants, like{' '}
          <Link
            to="/projects/tibby"
            className="text-neutral-700 underline decoration-neutral-300 underline-offset-4 transition-colors hover:decoration-neutral-500"
          >
            Tibby
          </Link>
          , an assistant that can take control of your phone, and{' '}
          <TextLink href="#">Screwceus</TextLink>, which helps you build robots.
        </p>
      </section>

      <div className="mt-14">
        <PhotoRow />
      </div>

      <section className="mt-14 space-y-5 text-base leading-7">
        <p>
          Hack Canada got me on persistent agents like Grokbot and Dot, so I've been building in that
          direction, testing how much of the work I enjoy (and very not enjoy) the newer models can
          take on.
        </p>
        <p>
          I'm drawn to software where product technical decisions require a high level understanding
          of marketing, sales, and finance. I also believe taste is earned: I need to use a product,
          or spend time in its sector, before I have an instinct for how it should work.
        </p>
        <p>P.S. Lately that's meant robotics too.</p>
      </section>

      <section aria-label="Projects" className="mt-10">
        <ProjectGrid home />
      </section>
    </>
  )
}

export default HomePage
