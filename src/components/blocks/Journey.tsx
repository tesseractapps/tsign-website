import { Preview } from '@/components/previews'
import { Mascot, type MascotPose } from '@/components/ui/Mascot'
import { SectionHeading } from '@/components/ui/SectionHeading'
import type { PreviewName } from '@/lib/preview-names'
import type { JourneyBlock } from '@/payload-types'

import { JourneyScroller } from './JourneyScroller'

/**
 * Who says a step's note, by the step's preview: you (the white buddy), in a speech bubble
 * beside the copy. Steps whose preview has its own mascots (signing order, status) keep them in
 * the preview instead; the status board's tiles say that step's note themselves.
 */
const speaker: Partial<Record<PreviewName, { pose: MascotPose; width: string }>> = {
  upload: { pose: 'excited', width: 'w-[88px]' },
  choice: { pose: 'thinking', width: 'w-[68px]' },
  sent: { pose: 'wave', width: 'w-[80px]' },
}
const notesInPreview: PreviewName[] = ['status']

/** The home page product story. Its id is the target of the "How It Works" menu link. */
export function Journey({ block }: { block: JourneyBlock }) {
  const steps = (block.steps ?? []).map((step, i) => {
    const who = speaker[step.preview]
    return {
      id: step.id ?? String(i),
      heading: step.heading,
      body: step.body,
      note: notesInPreview.includes(step.preview) ? null : step.note,
      speaker: who && <Mascot pose={who.pose} className={who.width} />,
      preview: <Preview name={step.preview} mascots />,
    }
  })
  if (!steps.length) return null

  return (
    <section id="how-it-works" className="section scroll-mt-20">
      <div className="container-x">
        {block.heading && <SectionHeading align="left" title={block.heading} />}
        <div className={block.heading ? 'mt-6 lg:mt-0' : ''}>
          <JourneyScroller steps={steps} />
        </div>
      </div>
    </section>
  )
}
