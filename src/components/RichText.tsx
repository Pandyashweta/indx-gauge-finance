import React from 'react'

type TextNode = {
  type: 'text'
  text: string
  format?: number
  [key: string]: any
}

type BlockNode = {
  type: string
  children?: (BlockNode | TextNode)[]
  tag?: string
  url?: string
  listType?: 'bullet' | 'number'
  [key: string]: any
}

type RichTextProps = {
  content: any
  className?: string
}

export default function RichText({ content, className = '' }: RichTextProps) {
  if (!content || !content.root) return null

  const renderTextNode = (node: TextNode, index: number) => {
    const text = node.text
    if (!text) return null

    // Node formats (bitwise representation in Lexical)
    const IS_BOLD = 1
    const IS_ITALIC = 2
    const IS_UNDERLINE = 8
    const IS_CODE = 16

    let element: React.ReactNode = text

    if (node.format) {
      if (node.format & IS_BOLD) element = <strong key={index}>{element}</strong>
      if (node.format & IS_ITALIC) element = <em key={index}>{element}</em>
      if (node.format & IS_UNDERLINE) element = <u key={index}>{element}</u>
      if (node.format & IS_CODE) element = <code className="bg-bg-subtle border border-border px-1 py-0.5 rounded text-xs" key={index}>{element}</code>
    }

    return <span key={index}>{element}</span>
  }

  const renderBlockNode = (node: BlockNode, index: number): React.ReactNode => {
    const children = node.children?.map((child, childIndex) => {
      if (child.type === 'text') {
        return renderTextNode(child as TextNode, childIndex)
      } else {
        return renderBlockNode(child as BlockNode, childIndex)
      }
    })

    switch (node.type) {
      case 'paragraph':
        return <p key={index} className="mb-4 text-text-secondary leading-relaxed last:mb-0">{children}</p>
      case 'heading':
        const Tag = (node.tag || 'h2') as keyof React.JSX.IntrinsicElements
        const textContent = node.children?.map((c: any) => c.text || '').join('') || ''
        const headingId = node.tag === 'h2' ? textContent.toLowerCase().replace(/[^a-z0-9]+/g, '-') : undefined
        
        const headingClasses = {
          h1: 'text-3xl font-semibold mt-8 mb-4 text-text',
          h2: 'text-2xl font-semibold mt-6 mb-3 text-text border-b border-border pb-1 scroll-mt-20',
          h3: 'text-xl font-semibold mt-4 mb-2 text-text',
          h4: 'text-lg font-semibold mt-3 mb-2 text-text',
          h5: 'text-md font-semibold mt-2 mb-1 text-text',
          h6: 'text-sm font-semibold mt-2 mb-1 text-text',
        }
        const classes = headingClasses[Tag as keyof typeof headingClasses] || headingClasses.h2
        return <Tag key={index} id={headingId} className={classes}>{children}</Tag>
      case 'list':
        if (node.listType === 'number') {
          return <ol key={index} className="list-decimal pl-6 mb-4 text-text-secondary space-y-1">{children}</ol>
        }
        return <ul key={index} className="list-disc pl-6 mb-4 text-text-secondary space-y-1">{children}</ul>
      case 'listitem':
        return <li key={index} className="leading-relaxed">{children}</li>
      case 'autolink':
      case 'link':
        return (
          <a
            key={index}
            href={node.url || '#'}
            target={node.url?.startsWith('http') ? '_blank' : undefined}
            rel={node.url?.startsWith('http') ? 'noopener noreferrer' : undefined}
            className="text-accent hover:text-accent-hover hover:underline transition-colors font-medium"
          >
            {children}
          </a>
        )
      case 'quote':
        return (
          <blockquote key={index} className="border-l-4 border-accent bg-bg-subtle pl-4 py-2 my-4 italic text-text-secondary">
            {children}
          </blockquote>
        )
      default:
        return <div key={index}>{children}</div>
    }
  }

  return (
    <div className={`prose max-w-none ${className}`}>
      {content.root.children.map((node: any, index: number) => renderBlockNode(node, index))}
    </div>
  )
}
