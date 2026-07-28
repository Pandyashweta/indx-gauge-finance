import Link from 'next/link'
import { getPayload } from 'payload'
import config from '@/payload.config'

export default async function Header() {
  const payload = await getPayload({ config })
  const settings = await payload.findGlobal({
    slug: 'site-settings',
  })

  const announcement = settings?.announcementBar

  return (
    <header className="w-full flex flex-col z-40 relative">
      {/* Announcement Bar */}
      {announcement?.show && announcement?.text && (
        <div className="w-full bg-accent text-white py-2 px-4 text-center text-xs font-medium tracking-wide">
          {announcement.text}
        </div>
      )}

      {/* Main Header Nav */}
      <div className="w-full bg-white border-b border-border py-4 px-6 md:px-12 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2 group">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-accent"></span>
            </span>
            <span className="text-xl font-bold tracking-tight text-text group-hover:text-accent transition-colors">
              {settings?.siteName || 'Indx'}
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            <Link href="/markets" className="text-sm font-medium text-text-secondary hover:text-accent transition-colors">
              Markets
            </Link>
            <Link href="/sectors" className="text-sm font-medium text-text-secondary hover:text-accent transition-colors">
              Sectors
            </Link>
            <Link href="/compare" className="text-sm font-medium text-text-secondary hover:text-accent transition-colors">
              Compare
            </Link>
            <Link href="/guides" className="text-sm font-medium text-text-secondary hover:text-accent transition-colors">
              Guides
            </Link>
            <Link href="/glossary" className="text-sm font-medium text-text-secondary hover:text-accent transition-colors">
              Glossary
            </Link>
            <Link href="/blog" className="text-sm font-medium text-text-secondary hover:text-accent transition-colors">
              Blog
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <Link
            href="/about"
            className="text-xs font-semibold uppercase tracking-wider text-text-secondary hover:text-accent border border-border px-3 py-1.5 rounded-lg transition-all-150"
          >
            How it works
          </Link>
        </div>
      </div>
    </header>
  )
}
