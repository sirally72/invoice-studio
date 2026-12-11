import { useCallback } from 'react'
import { Button } from '@/components/Button'

interface CopyButtonProps {
  text: string
  label?: string
  onCopy?: () => void
}

export function CopyButton({ text, label = 'Copy', onCopy }: CopyButtonProps) {
  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(text)
    onCopy?.()
  }, [text, onCopy])

  return <Button onClick={handleCopy} variant="secondary" size="sm">{label}</Button>
}
