import React from 'react'
import * as Icons from 'lucide-react'

type IconProps = {
  name: string
  className?: string
  size?: number
}

export default function LucideIcon({ name, className = '', size = 16 }: IconProps) {
  const IconComponent = (Icons as any)[name]
  
  if (!IconComponent) {
    // Default fallback icon
    const Fallback = Icons.HelpCircle
    return <Fallback className={className} size={size} />
  }
  
  return <IconComponent className={className} size={size} />
}
