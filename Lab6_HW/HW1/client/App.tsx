import { AuthPanel } from './auth/AuthPanel.js'
import { SocialWorkspace } from './social/SocialWorkspace.js'
import { Stories } from './social/Stories.js'
import { Icon } from './social/Icon.js'
import { demoStories } from './social/demo.js'

export function App() {
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className="topbar"><a className="brand" href="#main-content"><span className="brand-mark" aria-hidden="true">j.</span><span>just together<small>#JusticeForHimassTanVuu</small></span></a><span className="topbar-note">A community in perspective</span><a className="create-link" href="#create-post"><Icon name="plus" />Create post</a></header>
      <div className="social-layout">
        <aside className="left-sidebar" aria-label="Community navigation"><nav className="side-nav" aria-label="Main navigation"><a href="#newsfeed"><Icon name="home" />Newsfeed</a><a href="#stories"><Icon name="stories" />Stories</a><a href="#create-post"><Icon name="plus" />Create post</a></nav><section className="demo-notice"><span className="badge">Fictional demo</span><h2>A little imagination.<br />A lot of perspective.</h2><p>The people, club and stories here are invented. No real incident or allegation is depicted.</p></section></aside>
        <main id="main-content" className="social-main" tabIndex={-1}>
          <header className="masthead"><p className="eyebrow">Your corner of the community</p><h1>The community edit</h1><p>Small moments, fresh perspectives, and a little more room for each other.</p></header>
          <Stories />
          <SocialWorkspace />
        </main>
        <aside className="right-sidebar" aria-label="Account and community details"><div id="session" tabIndex={-1}><AuthPanel /></div><section className="people-panel"><p className="eyebrow">Meet the cast</p><h2>People in this demo</h2><ul>{demoStories.slice(0, 3).map((story) => <li key={story._id}><span className={`avatar avatar--${story.author.tone}`} aria-hidden="true">{story.author.initials}</span><span><strong>{story.author.name}</strong><small>{story.author.role}</small></span></li>)}</ul><p className="fiction-note">All profiles are fictional.</p></section><section className="posting-guide" aria-labelledby="posting-guide-heading"><h2 id="posting-guide-heading">Make room for good context</h2><p>Share media you have permission to use. Add a useful description and respect the people behind every perspective.</p></section></aside>
      </div>
      <footer className="site-footer">Just Together · A fictional community demo</footer>
    </>
  )
}
