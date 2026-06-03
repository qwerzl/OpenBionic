import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { toast, useToast } from '~/components/ui/toast/use-toast'

describe('useToast', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    const { toasts, dismiss } = useToast()
    // Clear all toasts before each test
    toasts.value.forEach(t => dismiss(t.id))
    vi.runAllTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('returns toasts computed ref and toast/dismiss functions', () => {
    const result = useToast()
    expect(result).toHaveProperty('toasts')
    expect(result).toHaveProperty('toast')
    expect(result).toHaveProperty('dismiss')
  })

  it('adds a toast', () => {
    const { toasts } = useToast()
    toast({ title: 'Hello' })
    expect(toasts.value).toHaveLength(1)
    expect(toasts.value[0].title).toBe('Hello')
    expect(toasts.value[0].open).toBe(true)
  })

  it('returns an id, dismiss, and update function from toast()', () => {
    const result = toast({ title: 'Test' })
    expect(result).toHaveProperty('id')
    expect(result).toHaveProperty('dismiss')
    expect(result).toHaveProperty('update')
    expect(typeof result.id).toBe('string')
    expect(typeof result.dismiss).toBe('function')
    expect(typeof result.update).toBe('function')
  })

  it('limits toasts to TOAST_LIMIT (1)', () => {
    const { toasts } = useToast()
    toast({ title: 'First' })
    toast({ title: 'Second' })
    expect(toasts.value).toHaveLength(1)
    expect(toasts.value[0].title).toBe('Second')
  })

  it('updates a toast', () => {
    const { toasts } = useToast()
    const { id, update } = toast({ title: 'Original' })
    update({ id, title: 'Updated' })
    expect(toasts.value[0].title).toBe('Updated')
  })

  it('dismisses a specific toast by id', () => {
    const { toasts, dismiss } = useToast()
    const { id } = toast({ title: 'Dismiss me' })
    dismiss(id)
    expect(toasts.value[0].open).toBe(false)
  })

  it('dismisses all toasts when no id provided', () => {
    const { toasts, dismiss } = useToast()
    toast({ title: 'Toast 1' })
    dismiss()
    expect(toasts.value.every(t => t.open === false)).toBe(true)
  })

  it('removes toast after TOAST_REMOVE_DELAY when dismissed', () => {
    const { toasts, dismiss } = useToast()
    const { id } = toast({ title: 'To remove' })
    dismiss(id)
    expect(toasts.value).toHaveLength(1)
    vi.advanceTimersByTime(1000000)
    expect(toasts.value).toHaveLength(0)
  })

  it('generates unique ids for each toast', () => {
    const result1 = toast({ title: 'A' })
    const result2 = toast({ title: 'B' })
    expect(result1.id).not.toBe(result2.id)
  })

  it('calls dismiss when onOpenChange is called with false', () => {
    const { toasts } = useToast()
    toast({ title: 'Auto dismiss' })
    const addedToast = toasts.value[0]
    addedToast.onOpenChange!(false)
    expect(toasts.value[0].open).toBe(false)
  })
})
