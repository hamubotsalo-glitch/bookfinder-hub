import { createFileRoute } from '@tanstack/react-router'
import { useState, useRef, useEffect, useCallback } from 'react'

export const Route = createFileRoute('/')({
  component: BookFinderHub,
})

// ─── Types ────────────────────────────────────────────────────────────────────

interface Book {
  key: string
  title: string
  author_name?: string[]
  first_publish_year?: number
  cover_i?: number
  subject?: string[]
  edition_count?: number
  ia?: string[]
}

interface SearchState {
  results: Book[]
  loading: boolean
  error: string | null
  query: string
  hasSearched: boolean
}

// ─── Constants ────────────────────────────────────────────────────────────────

const FEATURED_BOOKS: Book[] = [
  {
    key: '/works/OL45804W',
    title: 'Pride and Prejudice',
    author_name: ['Jane Austen'],
    first_publish_year: 1813,
    cover_i: 8739161,
    subject: ['Classic Fiction', 'Romance', 'English Literature'],
    edition_count: 312,
    ia: ['prideprejudice00aust'],
  },
  {
    key: '/works/OL262428W',
    title: 'Moby Dick',
    author_name: ['Herman Melville'],
    first_publish_year: 1851,
    cover_i: 8910078,
    subject: ['Adventure', 'American Literature', 'Sea stories'],
    edition_count: 267,
    ia: ['moby-dick-or-the-whale'],
  },
  {
    key: '/works/OL15290120W',
    title: 'The Great Gatsby',
    author_name: ['F. Scott Fitzgerald'],
    first_publish_year: 1925,
    cover_i: 8432209,
    subject: ['American Fiction', 'Jazz Age', 'Classic'],
    edition_count: 198,
    ia: ['greatgatsby00fitz'],
  },
  {
    key: '/works/OL1168930W',
    title: 'Crime and Punishment',
    author_name: ['Fyodor Dostoevsky'],
    first_publish_year: 1866,
    cover_i: 8739143,
    subject: ['Russian Literature', 'Psychological Fiction', 'Crime'],
    edition_count: 421,
    ia: ['crimeandpunishm00dostuoft'],
  },
  {
    key: '/works/OL257943W',
    title: 'Adventures of Huckleberry Finn',
    author_name: ['Mark Twain'],
    first_publish_year: 1884,
    cover_i: 8228691,
    subject: ['Adventure', 'American Literature', 'Coming of Age'],
    edition_count: 289,
    ia: ['adventuresofhuck00twai'],
  },
  {
    key: '/works/OL18222W',
    title: 'A Tale of Two Cities',
    author_name: ['Charles Dickens'],
    first_publish_year: 1859,
    cover_i: 8231856,
    subject: ['Historical Fiction', 'French Revolution', 'Classic'],
    edition_count: 334,
    ia: ['taleoftwocities00dick'],
  },
]

const TRUSTED_SOURCES = [
  {
    name: 'Project Gutenberg',
    url: 'https://www.gutenberg.org',
    description: 'Over 70,000 free eBooks. The world\'s oldest digital library, offering works whose US copyright has expired.',
    badge: '70K+ Books',
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
        <line x1="12" y1="6" x2="16" y2="6" />
        <line x1="12" y1="10" x2="16" y2="10" />
      </svg>
    ),
  },
  {
    name: 'Open Library',
    url: 'https://openlibrary.org',
    description: 'One web page for every book ever published. Borrowing and reading millions of books completely free.',
    badge: '20M+ Titles',
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <line x1="2" y1="12" x2="22" y2="12" />
        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
      </svg>
    ),
  },
  {
    name: 'Internet Archive',
    url: 'https://archive.org/details/texts',
    description: 'A non-profit digital library with millions of free books, movies, music, and more for the public.',
    badge: '35M+ Items',
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="21 8 21 21 3 21 3 8" />
        <rect x="1" y="3" width="22" height="5" />
        <line x1="10" y1="12" x2="14" y2="12" />
      </svg>
    ),
  },
  {
    name: 'Standard Ebooks',
    url: 'https://standardebooks.org',
    description: 'Free, carefully formatted, beautiful ebooks. Volunteer-produced editions of public domain literature.',
    badge: '700+ Books',
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 20h9" />
        <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
      </svg>
    ),
  },
]

// ─── Utilities ────────────────────────────────────────────────────────────────

function getCoverUrl(coverId?: number, size: 'S' | 'M' | 'L' = 'M') {
  if (!coverId) return null
  return `https://covers.openlibrary.org/b/id/${coverId}-${size}.jpg`
}

function getReadUrl(book: Book) {
  if (book.ia && book.ia.length > 0) {
    return `https://archive.org/details/${book.ia[0]}`
  }
  const workId = book.key.split('/').pop()
  return `https://openlibrary.org${book.key}`
}

function getDownloadUrl(book: Book) {
  if (book.ia && book.ia.length > 0) {
    return `https://archive.org/download/${book.ia[0]}`
  }
  return `https://openlibrary.org${book.key}`
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function BookCover({ book, className = '' }: { book: Book; className?: string }) {
  const [imgError, setImgError] = useState(false)
  const coverUrl = getCoverUrl(book.cover_i)

  const initials = book.title
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase()

  if (!coverUrl || imgError) {
    return (
      <div
        className={`${className} flex flex-col items-center justify-center`}
        style={{
          background: `linear-gradient(135deg, var(--navy-700), var(--navy-600))`,
          border: '1px solid var(--card-border)',
        }}
      >
        <div
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(1.5rem, 4vw, 2.5rem)',
            color: 'var(--accent-gold)',
            fontWeight: 700,
            letterSpacing: '0.05em',
          }}
        >
          {initials}
        </div>
        <div
          style={{
            fontFamily: 'var(--font-body)',
            fontSize: '0.65rem',
            color: 'var(--text-muted)',
            marginTop: '6px',
            textAlign: 'center',
            padding: '0 8px',
            lineHeight: 1.3,
            maxWidth: '90%',
          }}
        >
          {book.author_name?.[0] ?? ''}
        </div>
      </div>
    )
  }

  return (
    <img
      src={coverUrl}
      alt={`Cover of ${book.title}`}
      className={className}
      style={{ objectFit: 'cover' }}
      onError={() => setImgError(true)}
    />
  )
}

function BookCard({ book, index = 0 }: { book: Book; index?: number }) {
  const subject = book.subject?.[0] ?? 'Classic Literature'
  const year = book.first_publish_year ?? ''
  const author = book.author_name?.[0] ?? 'Unknown Author'

  return (
    <div
      className="group"
      style={{
        background: 'var(--card-bg)',
        border: '1px solid var(--card-border)',
        borderRadius: '12px',
        overflow: 'hidden',
        backdropFilter: 'blur(12px)',
        transition: 'transform 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease',
        animationDelay: `${index * 0.07}s`,
      }}
      onMouseEnter={(e) => {
        const el = e.currentTarget
        el.style.transform = 'translateY(-4px)'
        el.style.borderColor = 'rgba(201, 168, 76, 0.45)'
        el.style.boxShadow = '0 16px 48px rgba(0,0,0,0.4), 0 0 0 1px rgba(201,168,76,0.1)'
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget
        el.style.transform = 'translateY(0)'
        el.style.borderColor = 'var(--card-border)'
        el.style.boxShadow = 'none'
      }}
    >
      {/* Cover */}
      <div style={{ position: 'relative', height: '220px', overflow: 'hidden' }}>
        <BookCover
          book={book}
          className="w-full h-full"
          style={{ transition: 'transform 0.4s ease' }}
        />
        <div
          className="group-hover:opacity-100"
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(to top, rgba(4,16,31,0.92) 0%, transparent 55%)',
            opacity: 0.7,
            transition: 'opacity 0.3s ease',
          }}
        />
        {/* Genre badge */}
        <div
          style={{
            position: 'absolute',
            top: '10px',
            left: '10px',
            background: 'rgba(10, 22, 40, 0.85)',
            border: '1px solid var(--card-border)',
            borderRadius: '20px',
            padding: '3px 10px',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.6rem',
            color: 'var(--accent-gold)',
            letterSpacing: '0.05em',
            backdropFilter: 'blur(8px)',
          }}
        >
          {subject.length > 20 ? subject.slice(0, 18) + '…' : subject}
        </div>
      </div>

      {/* Info */}
      <div style={{ padding: '16px 18px 18px' }}>
        <div
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '1.05rem',
            fontWeight: 600,
            color: 'var(--cream)',
            lineHeight: 1.3,
            marginBottom: '4px',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {book.title}
        </div>
        <div
          style={{
            fontSize: '0.8rem',
            color: 'var(--text-muted)',
            marginBottom: '4px',
          }}
        >
          {author}
          {year ? (
            <span style={{ marginLeft: '8px', color: 'var(--navy-500)', fontSize: '0.72rem' }}>
              {year}
            </span>
          ) : null}
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: '8px', marginTop: '14px' }}>
          <a
            href={getReadUrl(book)}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              padding: '8px 12px',
              background: 'var(--accent-gold)',
              color: 'var(--navy-950)',
              borderRadius: '7px',
              fontSize: '0.78rem',
              fontWeight: 600,
              textDecoration: 'none',
              fontFamily: 'var(--font-body)',
              transition: 'background 0.2s ease, transform 0.15s ease',
            }}
            onMouseEnter={(e) => {
              ;(e.currentTarget as HTMLElement).style.background = 'var(--accent-gold-light)'
              ;(e.currentTarget as HTMLElement).style.transform = 'scale(1.02)'
            }}
            onMouseLeave={(e) => {
              ;(e.currentTarget as HTMLElement).style.background = 'var(--accent-gold)'
              ;(e.currentTarget as HTMLElement).style.transform = 'scale(1)'
            }}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
              <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
            </svg>
            Read Free
          </a>
          <a
            href={getDownloadUrl(book)}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '8px 12px',
              background: 'transparent',
              color: 'var(--text-light)',
              border: '1px solid rgba(184, 200, 216, 0.2)',
              borderRadius: '7px',
              fontSize: '0.78rem',
              fontWeight: 500,
              textDecoration: 'none',
              fontFamily: 'var(--font-body)',
              transition: 'border-color 0.2s ease, color 0.2s ease',
              gap: '5px',
            }}
            onMouseEnter={(e) => {
              ;(e.currentTarget as HTMLElement).style.borderColor = 'var(--accent-gold)'
              ;(e.currentTarget as HTMLElement).style.color = 'var(--accent-gold)'
            }}
            onMouseLeave={(e) => {
              ;(e.currentTarget as HTMLElement).style.borderColor = 'rgba(184, 200, 216, 0.2)'
              ;(e.currentTarget as HTMLElement).style.color = 'var(--text-light)'
            }}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            Download
          </a>
        </div>
      </div>
    </div>
  )
}

function SkeletonCard() {
  return (
    <div
      style={{
        background: 'var(--card-bg)',
        border: '1px solid var(--card-border)',
        borderRadius: '12px',
        overflow: 'hidden',
      }}
    >
      <div className="skeleton" style={{ height: '220px' }} />
      <div style={{ padding: '16px 18px 18px' }}>
        <div className="skeleton" style={{ height: '18px', width: '85%', marginBottom: '8px' }} />
        <div className="skeleton" style={{ height: '14px', width: '55%', marginBottom: '14px' }} />
        <div style={{ display: 'flex', gap: '8px' }}>
          <div className="skeleton" style={{ height: '34px', flex: 1 }} />
          <div className="skeleton" style={{ height: '34px', width: '90px' }} />
        </div>
      </div>
    </div>
  )
}

// ─── Main component ───────────────────────────────────────────────────────────

function BookFinderHub() {
  const [searchState, setSearchState] = useState<SearchState>({
    results: [],
    loading: false,
    error: null,
    query: '',
    hasSearched: false,
  })
  const [inputValue, setInputValue] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const abortRef = useRef<AbortController | null>(null)
  const searchSectionRef = useRef<HTMLElement>(null)

  const performSearch = useCallback(async (q: string) => {
    if (!q.trim()) return

    if (abortRef.current) abortRef.current.abort()
    const controller = new AbortController()
    abortRef.current = controller

    setSearchState({ results: [], loading: true, error: null, query: q, hasSearched: true })

    // Scroll to results
    setTimeout(() => {
      searchSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 100)

    try {
      const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(q)}&limit=12&fields=key,title,author_name,first_publish_year,cover_i,subject,edition_count,ia`
      const res = await fetch(url, { signal: controller.signal })
      if (!res.ok) throw new Error('Search failed')
      const data = await res.json()
      setSearchState((prev) => ({
        ...prev,
        results: data.docs ?? [],
        loading: false,
      }))
    } catch (err: any) {
      if (err.name === 'AbortError') return
      setSearchState((prev) => ({
        ...prev,
        loading: false,
        error: 'Unable to reach the search service. Please try again.',
      }))
    }
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (inputValue.trim()) performSearch(inputValue.trim())
  }

  const handleQuickSearch = (term: string) => {
    setInputValue(term)
    performSearch(term)
  }

  const QUICK_SEARCHES = ['Jane Austen', 'Science Fiction', 'History', 'Philosophy', 'Mark Twain', 'Mystery']

  return (
    <div style={{ minHeight: '100vh', background: 'var(--navy-900)' }}>

      {/* ── Navbar ───────────────────────────────────────────────── */}
      <nav
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 100,
          background: 'rgba(10, 22, 40, 0.88)',
          backdropFilter: 'blur(16px)',
          borderBottom: '1px solid rgba(201,168,76,0.1)',
          padding: '0 24px',
        }}
      >
        <div
          style={{
            maxWidth: '1200px',
            margin: '0 auto',
            height: '64px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '34px',
                height: '34px',
                background: 'var(--accent-gold)',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0a1628" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
              </svg>
            </div>
            <span
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.15rem',
                fontWeight: 700,
                color: 'var(--cream)',
                letterSpacing: '-0.01em',
              }}
            >
              BookFinder <span style={{ color: 'var(--accent-gold)' }}>Hub</span>
            </span>
          </div>

          {/* Nav links */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '28px' }}>
            {['Featured', 'Sources', 'About'].map((label) => (
              <a
                key={label}
                href={`#${label.toLowerCase()}`}
                style={{
                  color: 'var(--text-muted)',
                  textDecoration: 'none',
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  transition: 'color 0.2s',
                }}
                onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.color = 'var(--accent-gold)')}
                onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.color = 'var(--text-muted)')}
              >
                {label}
              </a>
            ))}
          </div>
        </div>
      </nav>

      {/* ── Hero ─────────────────────────────────────────────────── */}
      <section
        style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '100px 24px 80px',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Background decoration */}
        <div
          style={{
            position: 'absolute',
            top: '10%',
            left: '-10%',
            width: '600px',
            height: '600px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(30,64,120,0.25) 0%, transparent 70%)',
            pointerEvents: 'none',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: '5%',
            right: '-8%',
            width: '500px',
            height: '500px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(201,168,76,0.08) 0%, transparent 70%)',
            pointerEvents: 'none',
          }}
        />
        {/* Decorative grid lines */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `
              linear-gradient(rgba(30,64,120,0.06) 1px, transparent 1px),
              linear-gradient(90deg, rgba(30,64,120,0.06) 1px, transparent 1px)
            `,
            backgroundSize: '60px 60px',
            pointerEvents: 'none',
          }}
        />

        <div style={{ position: 'relative', width: '100%', maxWidth: '780px', textAlign: 'center' }}>
          {/* Eyebrow */}
          <div
            className="animate-fade-up"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              background: 'var(--accent-gold-dim)',
              border: '1px solid rgba(201,168,76,0.3)',
              borderRadius: '20px',
              padding: '5px 14px',
              marginBottom: '28px',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.7rem',
              color: 'var(--accent-gold)',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
            }}
          >
            <span
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                background: 'var(--accent-gold)',
                display: 'inline-block',
              }}
            />
            Free & Legal Books
          </div>

          {/* Headline */}
          <h1
            className="animate-fade-up-1"
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(2.6rem, 7vw, 4.8rem)',
              fontWeight: 800,
              lineHeight: 1.1,
              color: 'var(--cream)',
              letterSpacing: '-0.02em',
              marginBottom: '20px',
            }}
          >
            Discover Millions of{' '}
            <span
              style={{
                color: 'var(--accent-gold)',
                fontStyle: 'italic',
                display: 'block',
              }}
            >
              Free Books
            </span>
          </h1>

          <p
            className="animate-fade-up-2"
            style={{
              color: 'var(--text-light)',
              fontSize: 'clamp(1rem, 2.5vw, 1.15rem)',
              lineHeight: 1.65,
              maxWidth: '560px',
              margin: '0 auto 40px',
              fontWeight: 300,
            }}
          >
            Search titles, authors, and topics across the world's largest collection of publicly available, legally free literature.
          </p>

          {/* Search bar */}
          <form
            className="animate-fade-up-3"
            onSubmit={handleSubmit}
            style={{ width: '100%', marginBottom: '20px' }}
          >
            <div
              style={{
                display: 'flex',
                background: 'rgba(15, 32, 68, 0.8)',
                border: '1.5px solid rgba(201,168,76,0.35)',
                borderRadius: '14px',
                overflow: 'hidden',
                backdropFilter: 'blur(16px)',
                boxShadow: '0 8px 48px rgba(0,0,0,0.3), 0 0 0 1px rgba(201,168,76,0.05)',
                transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
              }}
              onFocus={() => {}}
            >
              <div
                style={{
                  padding: '0 18px',
                  display: 'flex',
                  alignItems: 'center',
                  color: 'var(--text-muted)',
                  flexShrink: 0,
                }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
              </div>
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Search by title, author, or topic..."
                style={{
                  flex: 1,
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  color: 'var(--cream)',
                  fontFamily: 'var(--font-body)',
                  fontSize: 'clamp(0.95rem, 2vw, 1.05rem)',
                  padding: '18px 8px',
                  fontWeight: 400,
                }}
              />
              <button
                type="submit"
                disabled={searchState.loading}
                style={{
                  margin: '8px',
                  padding: '10px 28px',
                  background: 'var(--accent-gold)',
                  color: 'var(--navy-950)',
                  border: 'none',
                  borderRadius: '8px',
                  fontFamily: 'var(--font-body)',
                  fontSize: '0.9rem',
                  fontWeight: 700,
                  cursor: searchState.loading ? 'not-allowed' : 'pointer',
                  opacity: searchState.loading ? 0.7 : 1,
                  transition: 'background 0.2s ease, transform 0.15s ease',
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                }}
                onMouseEnter={(e) => {
                  if (!searchState.loading) (e.currentTarget as HTMLElement).style.background = 'var(--accent-gold-light)'
                }}
                onMouseLeave={(e) => {
                  ;(e.currentTarget as HTMLElement).style.background = 'var(--accent-gold)'
                }}
              >
                {searchState.loading ? 'Searching…' : 'Search Books'}
              </button>
            </div>
          </form>

          {/* Quick search pills */}
          <div
            className="animate-fade-up-4"
            style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center' }}
          >
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', alignSelf: 'center', marginRight: '4px' }}>
              Try:
            </span>
            {QUICK_SEARCHES.map((term) => (
              <button
                key={term}
                onClick={() => handleQuickSearch(term)}
                style={{
                  background: 'transparent',
                  border: '1px solid rgba(122,143,168,0.3)',
                  borderRadius: '20px',
                  padding: '5px 14px',
                  color: 'var(--text-muted)',
                  fontSize: '0.78rem',
                  cursor: 'pointer',
                  fontFamily: 'var(--font-body)',
                  transition: 'border-color 0.2s, color 0.2s, background 0.2s',
                }}
                onMouseEnter={(e) => {
                  const el = e.currentTarget as HTMLElement
                  el.style.borderColor = 'var(--accent-gold)'
                  el.style.color = 'var(--accent-gold)'
                  el.style.background = 'var(--accent-gold-dim)'
                }}
                onMouseLeave={(e) => {
                  const el = e.currentTarget as HTMLElement
                  el.style.borderColor = 'rgba(122,143,168,0.3)'
                  el.style.color = 'var(--text-muted)'
                  el.style.background = 'transparent'
                }}
              >
                {term}
              </button>
            ))}
          </div>
        </div>

        {/* Scroll indicator */}
        <div
          className="animate-float animate-fade-up-5"
          style={{
            position: 'absolute',
            bottom: '32px',
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '6px',
            color: 'var(--text-muted)',
            fontSize: '0.7rem',
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            fontFamily: 'var(--font-mono)',
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="6 9 12 15 18 9" />
          </svg>
          Scroll
        </div>
      </section>

      {/* ── Search Results ────────────────────────────────────────── */}
      {searchState.hasSearched && (
        <section
          ref={searchSectionRef as React.RefObject<HTMLElement>}
          style={{ padding: '60px 24px', background: 'rgba(4,16,31,0.5)' }}
        >
          <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <div style={{ marginBottom: '32px', display: 'flex', alignItems: 'baseline', gap: '12px', flexWrap: 'wrap' }}>
              <h2
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.8rem',
                  fontWeight: 700,
                  color: 'var(--cream)',
                  margin: 0,
                }}
              >
                Results
              </h2>
              {!searchState.loading && (
                <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem', fontFamily: 'var(--font-mono)' }}>
                  for "{searchState.query}" — {searchState.results.length} books found
                </span>
              )}
            </div>

            {searchState.error && (
              <div
                style={{
                  background: 'rgba(180,60,60,0.1)',
                  border: '1px solid rgba(180,60,60,0.3)',
                  borderRadius: '10px',
                  padding: '16px 20px',
                  color: '#f87171',
                  fontSize: '0.9rem',
                }}
              >
                {searchState.error}
              </div>
            )}

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
                gap: '20px',
              }}
            >
              {searchState.loading
                ? Array.from({ length: 12 }).map((_, i) => <SkeletonCard key={i} />)
                : searchState.results.map((book, i) => (
                    <BookCard key={book.key} book={book} index={i} />
                  ))}
            </div>

            {!searchState.loading && !searchState.error && searchState.results.length === 0 && (
              <div
                style={{
                  textAlign: 'center',
                  padding: '80px 24px',
                  color: 'var(--text-muted)',
                }}
              >
                <div style={{ fontSize: '3rem', marginBottom: '16px', opacity: 0.3 }}>
                  <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" style={{ margin: '0 auto' }}>
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                </div>
                <p style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', color: 'var(--text-light)', marginBottom: '8px' }}>
                  No books found
                </p>
                <p style={{ fontSize: '0.875rem' }}>
                  Try a different search term or browse the featured books below.
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── Featured Books ────────────────────────────────────────── */}
      <section
        id="featured"
        style={{
          padding: '90px 24px',
          position: 'relative',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '1px',
            background: 'linear-gradient(to right, transparent, rgba(201,168,76,0.25), transparent)',
          }}
        />
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          {/* Section header */}
          <div style={{ marginBottom: '48px' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.68rem',
                color: 'var(--accent-gold)',
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                marginBottom: '12px',
              }}
            >
              <span style={{ display: 'block', width: '24px', height: '1px', background: 'var(--accent-gold)' }} />
              Curated Collection
            </div>
            <h2
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(1.8rem, 4vw, 2.8rem)',
                fontWeight: 700,
                color: 'var(--cream)',
                margin: 0,
                letterSpacing: '-0.02em',
              }}
            >
              Featured Free Books
            </h2>
            <p style={{ color: 'var(--text-muted)', marginTop: '10px', fontSize: '0.95rem', maxWidth: '480px' }}>
              Handpicked classics available to read or download immediately — no signup required.
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
              gap: '22px',
            }}
          >
            {FEATURED_BOOKS.map((book, i) => (
              <BookCard key={book.key} book={book} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* ── Trusted Sources ───────────────────────────────────────── */}
      <section
        id="sources"
        style={{
          padding: '90px 24px',
          background: 'rgba(4,16,31,0.6)',
          position: 'relative',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '1px',
            background: 'linear-gradient(to right, transparent, rgba(201,168,76,0.2), transparent)',
          }}
        />
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ marginBottom: '48px' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.68rem',
                color: 'var(--accent-gold)',
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                marginBottom: '12px',
              }}
            >
              <span style={{ display: 'block', width: '24px', height: '1px', background: 'var(--accent-gold)' }} />
              Verified Libraries
            </div>
            <h2
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(1.8rem, 4vw, 2.8rem)',
                fontWeight: 700,
                color: 'var(--cream)',
                margin: 0,
                letterSpacing: '-0.02em',
              }}
            >
              Trusted Free Book Sources
            </h2>
            <p style={{ color: 'var(--text-muted)', marginTop: '10px', fontSize: '0.95rem', maxWidth: '520px' }}>
              All books on BookFinder Hub link exclusively to these reputable, non-profit digital libraries.
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
              gap: '20px',
            }}
          >
            {TRUSTED_SOURCES.map((source) => (
              <a
                key={source.name}
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'block',
                  background: 'var(--card-bg)',
                  border: '1px solid var(--card-border)',
                  borderRadius: '12px',
                  padding: '28px',
                  textDecoration: 'none',
                  backdropFilter: 'blur(12px)',
                  transition: 'transform 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease',
                }}
                onMouseEnter={(e) => {
                  const el = e.currentTarget as HTMLElement
                  el.style.transform = 'translateY(-3px)'
                  el.style.borderColor = 'rgba(201,168,76,0.4)'
                  el.style.boxShadow = '0 12px 40px rgba(0,0,0,0.3)'
                }}
                onMouseLeave={(e) => {
                  const el = e.currentTarget as HTMLElement
                  el.style.transform = 'translateY(0)'
                  el.style.borderColor = 'var(--card-border)'
                  el.style.boxShadow = 'none'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                  <div style={{ color: 'var(--accent-gold)' }}>{source.icon}</div>
                  <span
                    style={{
                      background: 'var(--accent-gold-dim)',
                      border: '1px solid rgba(201,168,76,0.25)',
                      borderRadius: '20px',
                      padding: '3px 10px',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.63rem',
                      color: 'var(--accent-gold)',
                      letterSpacing: '0.04em',
                    }}
                  >
                    {source.badge}
                  </span>
                </div>
                <div
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '1.1rem',
                    fontWeight: 600,
                    color: 'var(--cream)',
                    marginBottom: '8px',
                  }}
                >
                  {source.name}
                </div>
                <p
                  style={{
                    color: 'var(--text-muted)',
                    fontSize: '0.85rem',
                    lineHeight: 1.55,
                    margin: '0 0 16px',
                  }}
                >
                  {source.description}
                </p>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    color: 'var(--accent-gold)',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                  }}
                >
                  Visit Library
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="5" y1="12" x2="19" y2="12" />
                    <polyline points="12 5 19 12 12 19" />
                  </svg>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ── About ─────────────────────────────────────────────────── */}
      <section
        id="about"
        style={{ padding: '90px 24px', position: 'relative' }}
      >
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '1px',
            background: 'linear-gradient(to right, transparent, rgba(201,168,76,0.2), transparent)',
          }}
        />
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '60px',
              alignItems: 'center',
            }}
          >
            {/* Text */}
            <div>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.68rem',
                  color: 'var(--accent-gold)',
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  marginBottom: '12px',
                }}
              >
                <span style={{ display: 'block', width: '24px', height: '1px', background: 'var(--accent-gold)' }} />
                Our Mission
              </div>
              <h2
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'clamp(1.8rem, 4vw, 2.6rem)',
                  fontWeight: 700,
                  color: 'var(--cream)',
                  margin: '0 0 20px',
                  letterSpacing: '-0.02em',
                  lineHeight: 1.2,
                }}
              >
                Knowledge Should Be Free
              </h2>
              <p
                style={{
                  color: 'var(--text-light)',
                  lineHeight: 1.75,
                  fontSize: '0.95rem',
                  marginBottom: '16px',
                }}
              >
                BookFinder Hub is a discovery platform dedicated to connecting readers with the world's great literature — freely and legally. We don't host any books ourselves. Instead, we serve as a curated bridge to established digital libraries like Project Gutenberg, Open Library, and the Internet Archive.
              </p>
              <p
                style={{
                  color: 'var(--text-muted)',
                  lineHeight: 1.75,
                  fontSize: '0.9rem',
                }}
              >
                Every link on this platform directs to works in the public domain or books made freely available by their authors and publishers. We believe that access to knowledge is a fundamental right.
              </p>
            </div>

            {/* Stats */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '16px',
              }}
            >
              {[
                { value: '70K+', label: 'Free eBooks on\nProject Gutenberg', icon: '📚' },
                { value: '20M+', label: 'Titles on\nOpen Library', icon: '🌐' },
                { value: '100%', label: 'Legal & publicly\navailable content', icon: '✓' },
                { value: '0', label: 'Registration\nRequired', icon: '🔓' },
              ].map((stat) => (
                <div
                  key={stat.label}
                  style={{
                    background: 'var(--card-bg)',
                    border: '1px solid var(--card-border)',
                    borderRadius: '12px',
                    padding: '24px 20px',
                    backdropFilter: 'blur(12px)',
                  }}
                >
                  <div
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: 'clamp(1.6rem, 3vw, 2rem)',
                      fontWeight: 800,
                      color: 'var(--accent-gold)',
                      lineHeight: 1,
                      marginBottom: '8px',
                    }}
                  >
                    {stat.value}
                  </div>
                  <div
                    style={{
                      color: 'var(--text-muted)',
                      fontSize: '0.78rem',
                      lineHeight: 1.4,
                      whiteSpace: 'pre-line',
                    }}
                  >
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ───────────────────────────────────────────────── */}
      <footer
        style={{
          background: 'var(--navy-950)',
          borderTop: '1px solid rgba(201,168,76,0.1)',
          padding: '48px 24px 32px',
        }}
      >
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '40px',
              marginBottom: '40px',
            }}
          >
            {/* Brand */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
                <div
                  style={{
                    width: '30px',
                    height: '30px',
                    background: 'var(--accent-gold)',
                    borderRadius: '6px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#0a1628" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                    <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
                  </svg>
                </div>
                <span
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '1rem',
                    fontWeight: 700,
                    color: 'var(--cream)',
                  }}
                >
                  BookFinder Hub
                </span>
              </div>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', lineHeight: 1.6, maxWidth: '220px' }}>
                A discovery platform connecting readers to free, legal books worldwide.
              </p>
            </div>

            {/* Links */}
            <div>
              <div style={{ color: 'var(--cream)', fontSize: '0.82rem', fontWeight: 600, marginBottom: '14px', letterSpacing: '0.05em', textTransform: 'uppercase', fontFamily: 'var(--font-mono)' }}>
                Navigate
              </div>
              {['Featured Books', 'Trusted Sources', 'About'].map((link) => (
                <a
                  key={link}
                  href={`#${link.toLowerCase().replace(' ', '')}`}
                  style={{
                    display: 'block',
                    color: 'var(--text-muted)',
                    textDecoration: 'none',
                    fontSize: '0.85rem',
                    marginBottom: '8px',
                    transition: 'color 0.2s',
                  }}
                  onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.color = 'var(--accent-gold)')}
                  onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.color = 'var(--text-muted)')}
                >
                  {link}
                </a>
              ))}
            </div>

            {/* Libraries */}
            <div>
              <div style={{ color: 'var(--cream)', fontSize: '0.82rem', fontWeight: 600, marginBottom: '14px', letterSpacing: '0.05em', textTransform: 'uppercase', fontFamily: 'var(--font-mono)' }}>
                Libraries
              </div>
              {TRUSTED_SOURCES.map((source) => (
                <a
                  key={source.name}
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'block',
                    color: 'var(--text-muted)',
                    textDecoration: 'none',
                    fontSize: '0.85rem',
                    marginBottom: '8px',
                    transition: 'color 0.2s',
                  }}
                  onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.color = 'var(--accent-gold)')}
                  onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.color = 'var(--text-muted)')}
                >
                  {source.name}
                </a>
              ))}
            </div>
          </div>

          {/* Divider */}
          <div style={{ height: '1px', background: 'rgba(201,168,76,0.1)', marginBottom: '24px' }} />

          {/* Disclaimer */}
          <div
            style={{
              background: 'rgba(201,168,76,0.06)',
              border: '1px solid rgba(201,168,76,0.15)',
              borderRadius: '8px',
              padding: '14px 18px',
              marginBottom: '24px',
              display: 'flex',
              gap: '12px',
              alignItems: 'flex-start',
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#c9a84c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: '1px' }}>
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <p
              style={{
                color: 'var(--text-muted)',
                fontSize: '0.78rem',
                lineHeight: 1.6,
                margin: 0,
              }}
            >
              <strong style={{ color: 'var(--accent-gold)', fontWeight: 600 }}>Legal Disclaimer:</strong>{' '}
              BookFinder Hub only links to books that are legally and publicly available in the public domain or freely distributed with permission. We do not host, store, or reproduce any copyrighted material. All book links direct to third-party platforms (Project Gutenberg, Open Library, Internet Archive, Standard Ebooks). Users are responsible for verifying copyright status in their jurisdiction before downloading.
            </p>
          </div>

          {/* Bottom bar */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px',
            }}
          >
            <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>
              © {new Date().getFullYear()} BookFinder Hub. All rights reserved.
            </span>
            <span
              style={{
                color: 'var(--text-muted)',
                fontSize: '0.73rem',
                fontFamily: 'var(--font-mono)',
                letterSpacing: '0.04em',
              }}
            >
              Powered by Open Library API
            </span>
          </div>
        </div>
      </footer>
    </div>
  )
}
