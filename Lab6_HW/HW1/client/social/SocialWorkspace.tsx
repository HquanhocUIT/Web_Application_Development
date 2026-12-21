import { useState } from 'react'
import { UploadWorkspace } from '../upload/UploadWorkspace.js'
import { Newsfeed } from './Newsfeed.js'
import type { FeedMode } from './contracts.js'

export function SocialWorkspace() {
  const [mode, setMode] = useState<FeedMode>('demo')
  const [publication, setPublication] = useState(0)
  return <UploadWorkspace onSubmitted={() => { setMode('community'); setPublication((value) => value + 1) }} renderFeed={(snapshot, controller) => <Newsfeed mode={mode} setMode={setMode} snapshot={snapshot} controller={controller} publication={publication} />} />
}
