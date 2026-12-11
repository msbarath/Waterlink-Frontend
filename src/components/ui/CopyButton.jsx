import { useState } from 'react'
import { Copy, Check } from 'lucide-react'
import Button from './Button'

export default function CopyButton({ text, label = 'Copy', size = 'sm' }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // ignore clipboard errors
    }
  }

  return (
    <Button
      variant="outline"
      size={size}
      onClick={handleCopy}
      leftIcon={copied ? Check : Copy}
      aria-label={copied ? 'Copied' : label}
    >
      {copied ? 'Copied' : label}
    </Button>
  )
}
