import * as z from 'zod/mini'
import { demoPostSchema, storySchema } from './contracts.js'

// Invented people, events and artwork. Never used to seed or impersonate backend posts.
const mira = { name: 'Mira Park', initials: 'MP', role: 'Weekend strategist', tone: 'sage' }
const theo = { name: 'Theo Lane', initials: 'TL', role: 'Making things together', tone: 'peach' }
const noa = { name: 'Noa Reed', initials: 'NR', role: 'Community host', tone: 'lavender' }
const leah = { name: 'Leah Chen', initials: 'LC', role: 'After-hours explorer', tone: 'sky' }

export const demoPosts = z.array(demoPostSchema).parse([
  {
    _id: '000000000000000000000101', author: mira, topic: 'arena', createdAt: '2026-12-20T15:30:00.000Z',
    caption: 'A little teamwork goes a long way. Our fictional Aster Club spent the afternoon turning a tricky round into a lesson we could all share. Next weekend: fewer shortcuts, more good questions. 🌿',
    description: 'An illustrated arena map with winding paths, team markers and a shared meeting point.', media: '/demo/arena.svg',
  },
  {
    _id: '000000000000000000000102', author: theo, topic: 'creativity', createdAt: '2026-12-20T13:00:00.000Z',
    caption: 'Notes, doodles, one very patient houseplant. Putting together a new club poster in our imaginary little studio. Which corner would you make your own?',
    description: 'A colorful illustration of a creative workspace with a poster, sketchbook and potted plant.', media: '/demo/studio.svg',
  },
  {
    _id: '000000000000000000000103', author: noa, topic: 'community', createdAt: '2026-12-19T10:15:00.000Z',
    caption: 'Leave a seat open. That is our whole plan for the next fictional club meetup: bring something you learned, ask something you do not know, and make room for someone new.',
    description: 'A warm illustrated meeting table with four colorful chairs and an open place.', media: '/demo/meetup.svg',
  },
])

export const demoStories = z.array(storySchema).parse([
  { _id: 'mira-round-notes', author: mira, title: 'A better kind of replay', body: 'In this fictional story, Mira revisits a friendly practice round with the Aster Club. Everyone shares one useful observation and one thing they would try differently. No accusations, just a little curiosity and a fresh page of notes.', media: '/demo/arena.svg', description: 'An imagined arena map with team markers and a shared destination.' },
  { _id: 'theo-studio-hour', author: theo, title: 'Made at the kitchen table', body: 'Theo is designing a poster for an imaginary neighborhood gaming club. The first sketch is messy. The second is brighter. By the third, everyone has added a small idea. This is a fictional creative scene, not a real event announcement.', media: '/demo/studio.svg', description: 'An illustrated studio desk with a bright poster and a small plant.' },
  { _id: 'noa-open-seat', author: noa, title: 'There is a seat for you', body: 'Noa sets out an extra chair at the fictional Aster Club. The plan is simple: introduce yourself, swap a story, and leave knowing someone new. All characters and gatherings in this demo are invented.', media: '/demo/meetup.svg', description: 'A welcoming illustrated table surrounded by colorful chairs.' },
  { _id: 'leah-night-walk', author: leah, title: 'One last walk home', body: 'After an imaginary evening of games, Leah takes the long way home through a city of soft lights. A reminder to slow down, stretch, and let the day settle. This is an illustrated fictional moment.', media: '/demo/night.svg', description: 'An illustrated night skyline with a crescent moon and softly lit windows.' },
])
