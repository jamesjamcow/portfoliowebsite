import { useEffect } from 'react'
import CommunityStack from '../components/CommunityStack'

function CommunityPage() {
  useEffect(() => {
    const previous = document.title
    document.title = 'Community · James Cao'
    return () => {
      document.title = previous
    }
  }, [])

  return (
    <>
      {/* Placeholder copy until the real write-up is ready. */}
      <section className="mt-11 text-base leading-7">
        <p>
          Most of what I've learned came from the people around me. Running Hack Canada meant
          spending a year with organizers, sponsors and hundreds of hackers, and it changed how I
          think about building things: the best projects I've seen started as a conversation between
          people who cared about the same problem.
        </p>
      </section>

      <section aria-label="Communities" className="mt-12">
        <CommunityStack />
      </section>
    </>
  )
}

export default CommunityPage
