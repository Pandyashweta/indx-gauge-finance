import React from 'react'
import Link from 'next/link'
import { getPayload } from 'payload'
import config from '@/payload.config'

export const revalidate = 300

export default async function BlogHubPage() {
  const payload = await getPayload({ config })

  // Fetch all posts (blog)
  const postsRes = await payload.find({
    collection: 'posts',
    limit: 100,
    sort: '-publishedAt',
  })
  const posts = postsRes.docs

  return (
    <div className="max-w-4xl mx-auto px-6 py-12 flex-1 w-full">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-extrabold tracking-tight text-text mb-3">
          Market Commentary & Recaps
        </h1>
        <p className="text-sm text-text-secondary max-w-xl mx-auto leading-relaxed">
          Stay informed on broad market conditions and sector rotation indexes through neutral, educational commentary. No investment recommendations or broker calls.
        </p>
      </div>

      {/* Blog Posts Grid */}
      {posts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {posts.map((post) => {
            const authorName = typeof post.author === 'object' ? post.author.email.split('@')[0] : 'Author'
            const dateStr = new Date(post.publishedAt).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })

            return (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="bg-white border-thin hover:border-accent rounded-card p-6 shadow-sm hover:shadow-md transition-all-150 flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    {post.tags?.map((t: any, i: number) => (
                      <span key={i} className="text-[10px] uppercase font-bold tracking-wider text-accent bg-accent-soft px-2 py-0.5 rounded">
                        {t.tag}
                      </span>
                    ))}
                  </div>
                  <h3 className="text-base font-bold text-text group-hover:text-accent transition-colors mb-2">
                    {post.title}
                  </h3>
                  <p className="text-xs text-text-secondary leading-relaxed line-clamp-3 mb-6">
                    {post.excerpt}
                  </p>
                </div>
                <div className="mt-auto pt-4 border-t border-border flex items-center justify-between text-[10px] text-text-muted">
                  <span>By {authorName} · {dateStr}</span>
                  <span className="font-bold text-accent group-hover:underline">Read Article →</span>
                </div>
              </Link>
            )
          })}
        </div>
      ) : (
        <div className="bg-bg-subtle border-thin rounded-card p-12 text-center">
          <span className="text-4xl block mb-2">📰</span>
          <h4 className="text-sm font-bold text-text mb-1">No Articles Published</h4>
          <p className="text-xs text-text-secondary max-w-sm mx-auto">
            Check back later! The operator hasn't published any weekly recaps or commentary articles yet.
          </p>
        </div>
      )}
    </div>
  )
}
