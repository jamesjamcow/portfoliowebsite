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
      <section className="mt-11 text-base leading-7">
        <p>
          I've met some of my best friends at events. I think putting some of the coolest people I
          know in the same room is the best way to get an interesting conversation going. I've loved
          hosting events, and I always will.
        </p>
      </section>

      <section aria-label="Communities" className="mt-12">
        <CommunityStack />
      </section>
    </>
  )
}

export default CommunityPage
