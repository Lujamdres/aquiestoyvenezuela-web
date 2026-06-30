import { describe, it, expect } from 'vitest'
import { formatIdNumber, buildIdNumber } from './idNumber'

describe('formatIdNumber', () => {
  it('formats with thousands dots', () => {
    expect(formatIdNumber('12345678')).toBe('12.345.678')
    expect(formatIdNumber('123')).toBe('123')
    expect(formatIdNumber('1234')).toBe('1.234')
  })

  it('strips non-digit characters', () => {
    expect(formatIdNumber('12.345.678')).toBe('12.345.678')
    expect(formatIdNumber('abc12')).toBe('12')
  })
})

describe('buildIdNumber', () => {
  it('prepends the prefix and formats', () => {
    expect(buildIdNumber('V', '12345678')).toBe('V-12.345.678')
    expect(buildIdNumber('E', '987654')).toBe('E-987.654')
  })
})
