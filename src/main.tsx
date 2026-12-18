import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  CircleHelp,
  House,
  History,
  BookOpen,
  Accessibility,
  ArrowRight,
  ShieldCheck,
  ChevronRight,
  Info,
} from 'lucide-react'
import { Brand, CameraArt, FormArt } from './art'
import { Article, Devices, Help, Topics } from './library'
import { Journal, PageBack, Questions, Report, type Storage } from './checkin'
import { Photo } from './photo'
import type { Entry } from './observations'
import './styles.css'

const links = [
  { href: '', icon: House, label: 'Home' },
  { href: 'history', icon: History, label: 'History' },
  { href: 'learn', icon: BookOpen, label: 'Learn' },
  { href: 'devices', icon: Accessibility, label: 'Devices' },
]
function Header({ page }: { page: string }) {
  return (
    <header className="topbar">
      <div className="container masthead">
        <Brand />
        <nav aria-label="Main">
          {links.map(({ href, icon: Icon, label }) => {
            const active = page === href || (!href && ['photo', 'questions'].includes(page))
            return (
              <a key={href} href={'#/' + href} aria-current={active ? 'page' : undefined}>
                <Icon size={20} strokeWidth={active ? 2.35 : 2} />
                {label}
              </a>
            )
          })}
        </nav>
        <a className="help" href="#/help" aria-label="Help and privacy" title="Help and privacy">
          <CircleHelp size={23} />
        </a>
      </div>
    </header>
  )
}
function Home() {
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <h1>
            Understand posture
            <br />
            <span>&amp; movement</span>
          </h1>
          <p>Explore signs of cerebral palsy and record what you notice for your care team.</p>
        </div>
        <svg
          viewBox="0 0 600 330"
          preserveAspectRatio="none"
          className="landscape"
          aria-hidden="true"
        >
          <path
            fill="#ded3fa"
            d="M0 330c92-54 26-155 134-178 97-21 76-98 180-124C464-12 530 137 600 94v236"
          />
          <path fill="#cec1f6" d="M53 330c140-216 257 10 369-68C552 172 548 133 600 127v203" />
          <path
            d="M50 243c-16-54 46-105 95-113 89-14 77-97 182-116"
            fill="none"
            stroke="#fff"
            opacity=".78"
            strokeWidth="2.3"
            strokeDasharray="6 9"
            strokeLinecap="round"
          />
          <path
            fill="#fff"
            d="M131 40q2 17 17 19-15 1-17 19-2-18-17-19 15-2 17-19M543 123q2 13 12 14-10 2-12 15-1-13-12-15 11-1 12-14"
          />
          <circle fill="#ffbb47" cx="69" cy="128" r="5" />
          <circle fill="#ad93f2" cx="571" cy="61" r="6" />
        </svg>
        <img src="/family.webp" className="family" alt="A mother and child sharing a high five" />
      </section>
      <section>
        <div className="section-line">
          <h2>Start a check-in</h2>
          <a href="#/help" className="private">
            <ShieldCheck size={18} />
            <span>Private on this device</span>
          </a>
        </div>
        <div className="actions">
          <a className="action photo-action" href="#/photo">
            <div className="action-text">
              <h3>Photo analysis</h3>
              <p>Take or upload a photo to see arm and leg positions.</p>
              <span className="action-button">
                Start with a photo <ArrowRight size={18} />
              </span>
            </div>
            <CameraArt />
          </a>
          <a className="action form-action" href="#/questions">
            <div className="action-text">
              <h3>Guided questions</h3>
              <p>Answer a few questions about movement over time.</p>
              <span className="action-button">
                Start questions <ArrowRight size={18} />
              </span>
            </div>
            <FormArt />
          </a>
        </div>
      </section>
      <Topics front />
      <a href="#/help" className="note">
        <Info size={17} />
        <span>Mesa helps you record observations. It cannot diagnose cerebral palsy.</span>
        <ChevronRight size={15} />
      </a>
    </>
  )
}
// Preserve the original local history when installing the renamed app.
const storageKey = 'mova:checkins:v1'
function read(): Entry[] {
  try {
    const entries = JSON.parse(localStorage.getItem(storageKey) || '[]')
    return Array.isArray(entries)
      ? entries.filter(
          (i) =>
            i &&
            typeof i.title === 'string' &&
            Number.isFinite(i.at) &&
            Array.isArray(i.details) &&
            i.details.every(
              (row: unknown) => Array.isArray(row) && row.every((v) => typeof v === 'string'),
            ),
        )
      : []
  } catch {
    return []
  }
}
function App() {
  const [route, setRoute] = useState(location.hash)
  const [entries, setEntries] = useState(read)
  const [, page = '', slug] = route.split('/')
  useEffect(() => {
    const navigate = () => setRoute(location.hash)
    const sync = () => setEntries(read())
    window.addEventListener('hashchange', navigate)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener('hashchange', navigate)
      window.removeEventListener('storage', sync)
    }
  }, [])
  useEffect(() => {
    window.scrollTo(0, 0)
    document.querySelector('main')?.focus({ preventScroll: true })
    document.title =
      (document.querySelector('h1')?.innerText.replace(/\n/g, ' ') || 'Posture & movement') +
      ' · Mesa'
  }, [route])
  const storage: Storage = {
    entries,
    update(next) {
      try {
        if (next.length) localStorage.setItem(storageKey, JSON.stringify(next))
        else localStorage.removeItem(storageKey)
        setEntries(next)
        return true
      } catch {
        return false
      }
    },
  }
  const record = entries.find((e) => e.id === slug)
  let body,
    home = false
  switch (page) {
    case 'photo':
      body = <Photo storage={storage} />
      break
    case 'questions':
      body = <Questions storage={storage} />
      break
    case 'history':
      body = record ? (
        <>
          <PageBack to="/history" label="History" />
          <Report entry={record} storage={storage} />
        </>
      ) : (
        <>
          <PageBack />
          <Journal storage={storage} />
        </>
      )
      break
    case 'learn':
      body = slug ? (
        <>
          <PageBack to="/learn" label="Learn" />
          <Article slug={slug} />
        </>
      ) : (
        <>
          <PageBack />
          <div className="heading">
            <h1>Learn about cerebral palsy</h1>
            <p>Explore movement, development and ways to find support.</p>
          </div>
          <Topics />
        </>
      )
      break
    case 'devices':
      body = (
        <>
          <PageBack />
          <Devices />
        </>
      )
      break
    case 'help':
      body = (
        <>
          <PageBack />
          <Help />
        </>
      )
      break
    default:
      body = <Home />
      home = true
  }
  return (
    <>
      <Header page={page} />
      <main tabIndex={-1} key={route} className={home ? 'container home' : 'narrow'}>
        {body}
      </main>
    </>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
if (
  import.meta.env.PROD &&
  location.hostname !== 'appassets.androidplatform.net' &&
  'serviceWorker' in navigator
) {
  navigator.serviceWorker
    .register('/sw.js')
    .catch(() => console.warn('Offline cache is unavailable.'))
}
