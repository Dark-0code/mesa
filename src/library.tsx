import {
  Brain,
  PersonStanding,
  CalendarClock,
  Stethoscope,
  HeartHandshake,
  ArrowUpRight,
  ChevronRight,
  HandHeart,
  Accessibility,
  Hand,
  Armchair,
} from 'lucide-react'
import { emergency, limits } from './observations'
export const sources = {
  cdc: ['CDC · About cerebral palsy', 'https://www.cdc.gov/cerebral-palsy/about/index.html'],
  nice: [
    'NICE · Assessment and management',
    'https://www.nice.org.uk/guidance/ng62/chapter/Recommendations',
  ],
  aacpdm: [
    'AACPDM · Early detection',
    'https://www.aacpdm.org/publications/care-pathways/early-detection-of-cerebral-palsy',
  ],
  nhs: ['NHS · Sudden stroke symptoms', 'https://www.nhs.uk/conditions/stroke/symptoms/'],
  model: [
    'Google · Pose Landmarker',
    'https://ai.google.dev/edge/mediapipe/solutions/vision/pose_landmarker',
  ],
  nih: [
    'NIH · Cerebral palsy',
    'https://www.ninds.nih.gov/health-information/disorders/cerebral-palsy',
  ],
}
export function Source({ source }: { source: string[] }) {
  return (
    <a href={source[1]} className="source" rel="noreferrer" target="_blank">
      {source[0]} <ArrowUpRight size={18} />
    </a>
  )
}
export const topics = [
  {
    slug: 'basics',
    title: 'What is cerebral palsy?',
    icon: Brain,
    color: 'peach',
    sections: [
      [
        'Movement and development',
        'Cerebral palsy (CP) describes a group of conditions that affect how a person moves, holds a position or balances. It is linked to changes or injury in the developing brain.',
      ],
      [
        'Does CP get worse?',
        'The original brain change does not progress. Movement, comfort and support needs can change with growth and age. New or worsening symptoms deserve medical attention.',
      ],
      [
        'What to watch for',
        'A baby might often reach with one hand while the other stays closed. Legs might cross, or a child may be late to sit or walk. These signs also occur without CP. A clinician can assess the whole picture.',
      ],
    ],
    refs: [sources.cdc, sources.nice],
  },
  {
    slug: 'patterns',
    title: 'Movement patterns',
    icon: PersonStanding,
    color: 'blue',
    sections: [
      [
        'Where do you notice a difference?',
        'Describe the side and the activity. For example, “Her left arm stays bent when she walks” or “Both legs cross when he is picked up.” One photo only captures a moment.',
      ],
      [
        'Terms you may hear',
        'In spastic CP, clinicians may use hemiplegia for one side, diplegia when the legs are mostly involved, and quadriplegia when both arms and legs are involved. An arm position or a count of limbs cannot identify a type of CP.',
      ],
      [
        'How movement differs',
        'Spastic CP involves increased muscle tone. Dyskinetic CP involves involuntary movements. Ataxic CP affects coordination and balance. Some people have a mixture of patterns. A clinician examines movement over time and considers other explanations.',
      ],
    ],
    refs: [sources.cdc, sources.nih],
  },
  {
    slug: 'timing',
    title: 'When can CP occur?',
    icon: CalendarClock,
    color: 'mint',
    sections: [
      [
        'Before or around birth',
        'Differences in brain development or an injury can happen during pregnancy or around birth. The term congenital CP refers to changes before or during birth. Often the exact cause is unknown.',
      ],
      [
        'In early life',
        'An injury while the brain is still developing can also lead to CP. Clinicians use the term acquired CP for an injury more than 28 days after birth, sometimes following an infection or a head injury.',
      ],
      [
        'When signs appear',
        'A pattern may only become noticeable as a child learns new skills. When you first see it cannot tell you when an injury happened. Even brain imaging may not establish exact timing. These time periods are not stages of progression.',
      ],
    ],
    refs: [sources.cdc, sources.nice],
  },
  {
    slug: 'assessment',
    title: 'Getting an assessment',
    icon: Stethoscope,
    color: 'purple',
    sections: [
      [
        'When to ask for help',
        'Tell a doctor or paediatrician about persistent differences between sides, unexpected stiffness or floppiness, or delays in learning to move. Seek prompt medical assessment for any loss of previously learned skills.',
      ],
      [
        'What to bring',
        'Describe the activity, what changed, how often it happens and when you first noticed it. You can bring a saved check-in. Ask what else could explain this pattern and whether a developmental assessment would help.',
      ],
      [
        'How a diagnosis is made',
        'Clinicians consider development and medical history. They examine movement, reflexes and muscle tone, and may use standard assessments or brain imaging. Mesa is an observation tool and has not been clinically validated as a screening test.',
      ],
      ['Sudden changes', emergency],
    ],
    refs: [sources.aacpdm, sources.nice, sources.nhs],
  },
  {
    slug: 'support',
    title: 'Everyday support',
    icon: HeartHandshake,
    color: 'peach',
    sections: [
      [
        'Start with a daily goal',
        'Ask the person what they would like to do more comfortably or independently. It may be reaching a favourite book, using a spoon or moving around school.',
      ],
      [
        'Talk to a care team',
        'A physiotherapist or occupational therapist can assess daily activities with the person and help explore options such as adapted seating, mobility aids or tools for using the hands. Ask about fit, training, follow-up and how to tell if a device is helping.',
      ],
    ],
    refs: [sources.nice, sources.nih],
  },
]
export function Topics({ front = false }: { front?: boolean }) {
  return (
    <section className={front ? 'learning' : ''}>
      {front && (
        <div className="section-line">
          <h2>Explore &amp; learn</h2>
          <a href="#/learn" className="text-link">
            View all <ChevronRight size={17} />
          </a>
        </div>
      )}
      <div className={'topics' + (front ? ' front' : '')}>
        {topics.slice(0, front ? 3 : topics.length).map(({ slug, title, icon: Icon, color }) => (
          <a className="row" href={'#/learn/' + slug} key={slug}>
            <span className={'tile ' + color}>
              <Icon />
            </span>
            <strong>{title}</strong>
            <ChevronRight className="chevron" />
          </a>
        ))}
      </div>
    </section>
  )
}
export function Article({ slug }: { slug: string }) {
  const topic = topics.find((t) => t.slug === slug) ?? topics[0]
  return (
    <article>
      <span className={'tile big ' + topic.color}>
        <topic.icon />
      </span>
      <h1>{topic.title}</h1>
      {topic.sections.map(([title, text]) => (
        <section key={title}>
          <h2>{title}</h2>
          <p>{text}</p>
        </section>
      ))}
      <section className="sources">
        <h2>Further reading</h2>
        {topic.refs.map((source) => (
          <Source key={source[0]} source={source} />
        ))}
      </section>
    </article>
  )
}
export function Devices() {
  return (
    <article>
      <div className="concept">
        <span className="eyebrow">Future work</span>
        <h1>Assistive devices</h1>
        <p>
          We’re exploring tools that could make everyday tasks easier for people living with
          cerebral palsy. These ideas are for research. No device is connected or available through
          Mesa.
        </p>
      </div>
      <h2>Ideas to explore</h2>
      <div className="ideas">
        {[
          {
            icon: Hand,
            title: 'Hand and arm support',
            text: 'Explore an adjustable forearm support for someone who wants to reach or use a utensil with less effort.',
          },
          {
            icon: Armchair,
            title: 'Comfortable seating',
            text: 'Explore how adjustable seating could help with comfort and participation at a desk or table.',
          },
          {
            icon: Accessibility,
            title: 'Mobility and stability',
            text: 'Explore what people need from a walking aid when moving between rooms or outdoors.',
          },
        ].map(({ icon: Icon, title, text }) => (
          <section key={title}>
            <span className="tile mint">
              <Icon />
            </span>
            <div>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          </section>
        ))}
      </div>
      <h2>How we’d evaluate a design</h2>
      <p>
        Choose a daily goal with the person and their care team. Co-design with users, therapists
        and engineers. Evaluate safety and fit before supervised trials, then ask about comfort,
        independence, fatigue and participation.
      </p>
      <p>
        For help now, ask an occupational therapist or physiotherapist for an individual assessment.
        Avoid choosing a device from a photo.
      </p>
      <a className="text-link" href="#/learn/support">
        Read about everyday support <ChevronRight size={18} />
      </a>
    </article>
  )
}
export function Help() {
  return (
    <article>
      <span className="tile purple big">
        <HandHeart />
      </span>
      <h1>About Mesa</h1>
      <p>
        Use Mesa to document posture and movement for yourself or someone in your care. Select a
        photo to see an estimate of visible limb positions, or answer questions about what happens
        over time.
      </p>
      <h2>What can a check-in tell me?</h2>
      <p>
        {limits} This prototype has not been clinically validated. Ask a clinician about any
        concerns. Seek prompt assessment for loss of skills.
      </p>
      <p className="urgent">{emergency}</p>
      <h2>Photos and privacy</h2>
      <p>
        Only use a photo with permission. For a child, get a parent or guardian’s permission and
        involve the child when possible. You can always use questions instead.
      </p>
      <p>
        Photo estimation runs on this device using MediaPipe. The app does not send or save your
        photo. Leaving the photo screen clears the preview. The original file stays in your own
        photo library if you selected it there.
      </p>
      <p>
        Saving a check-in is optional. Saved text stays in this app or browser’s local storage,
        without a separate password. Anyone with access to this profile could see it. Avoid
        identifying details. You can delete individual entries or clear them all in History. Copies
        you share or copy to your clipboard are outside the app.
      </p>
      <h2>Using Mesa offline</h2>
      <p>
        The Android app includes the model. In a browser, allow the first download to finish before
        going offline. To install from a secure web address, choose Add to Home Screen or Install
        app in your browser’s menu. External reading links need internet access.
      </p>
      <section className="sources">
        <h2>Photo credits</h2>
        <p>
          These photographs illustrate family life and a yoga pose. They do not imply a diagnosis or
          an endorsement of Mesa.
        </p>
        <Source
          source={[
            'Home · Anete Lusina on Pexels',
            'https://www.pexels.com/photo/happy-black-father-looking-on-little-laughing-sun-5240498/',
          ]}
        />
        <Source
          source={[
            'Warrior II · lululemon athletica',
            'https://commons.wikimedia.org/wiki/File:Virabhadrasana_II_-_Warrior_II_Pose.jpg',
          ]}
        />
        <Source
          source={[
            'Warrior II licence · CC BY 2.0',
            'https://creativecommons.org/licenses/by/2.0/',
          ]}
        />
      </section>
      <section className="sources">
        <h2>Sources and technology</h2>
        {Object.values(sources).map((source) => (
          <Source key={source[0]} source={source} />
        ))}
        <Source source={['Third-party software notices', '/THIRD_PARTY_NOTICES.txt']} />
      </section>
    </article>
  )
}
