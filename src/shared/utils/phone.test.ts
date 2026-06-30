import { describe, it, expect } from 'vitest'
import { maskPhone } from './phone'

describe('maskPhone', () => {
  it('masks a phone with dashes', () => {
    expect(maskPhone('0412-1234567')).toBe('****4567')
  })

  it('masks plain digits', () => {
    expect(maskPhone('04121234567')).toBe('****4567')
  })

  it('returns null for empty string', () => {
    expect(maskPhone('')).toBeNull()
  })

  it('returns null for null', () => {
    expect(maskPhone(null)).toBeNull()
  })

  it('returns null for undefined', () => {
    expect(maskPhone(undefined)).toBeNull()
  })

  it('masks short numbers', () => {
    expect(maskPhone('123')).toBe('****123')
  })

  it('masks numbers with exactly 4 digits', () => {
    expect(maskPhone('0000')).toBe('****0000')
  })
})
