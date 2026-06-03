import { describe, expect, it } from 'vitest'
import { cn } from '~/lib/utils'

describe('cn', () => {
  it('merges class names', () => {
    expect(cn('foo', 'bar')).toBe('foo bar')
  })

  it('handles conditional classes via clsx', () => {
    expect(cn('base', false && 'hidden', 'extra')).toBe('base extra')
  })

  it('merges conflicting tailwind classes (last wins)', () => {
    expect(cn('p-4', 'p-2')).toBe('p-2')
  })

  it('handles arrays of class values', () => {
    expect(cn(['text-sm', 'font-bold'])).toBe('text-sm font-bold')
  })

  it('handles undefined and null inputs', () => {
    expect(cn(undefined, null, 'valid')).toBe('valid')
  })

  it('handles empty input', () => {
    expect(cn()).toBe('')
  })

  it('deduplicates identical classes', () => {
    expect(cn('flex', 'flex')).toBe('flex')
  })

  it('merges complex tailwind class conflicts', () => {
    expect(cn('text-red-500', 'text-blue-500')).toBe('text-blue-500')
  })
})
