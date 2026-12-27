import { isSelectedMatch, type Snapshot, type Story } from './contracts'

export function eligibleStories(data: Snapshot): Story[] {
  const finalIds = new Set(data.matches.filter((match) => isSelectedMatch(match, data) && match.status === 'final').map((match) => match.id))
  return data.stories.filter((story) => finalIds.has(story.matchId))
}
