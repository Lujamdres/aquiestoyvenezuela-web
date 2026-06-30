import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import { Avatar } from './Avatar'

describe('Avatar', () => {
  it('renders the card__image wrapper', () => {
    const { container } = render(<Avatar name="Juan Pérez" />)
    expect(container.querySelector('.card__image')).not.toBeNull()
  })

  it('renders an img with src and alt when photoUrl is present', () => {
    const { container } = render(<Avatar name="Juan Pérez" photoUrl="https://example.com/p.jpg" />)
    const img = container.querySelector('img')
    expect(img).not.toBeNull()
    expect(img).toHaveAttribute('src', 'https://example.com/p.jpg')
    expect(img).toHaveAttribute('alt', 'Juan Pérez')
  })

  it('does not add the placeholder modifier when photoUrl is present', () => {
    const { container } = render(<Avatar name="Juan Pérez" photoUrl="https://example.com/p.jpg" />)
    const wrapper = container.querySelector('.card__image')!
    expect(wrapper.classList.contains('card__image--placeholder')).toBe(false)
    expect(container.querySelector('.card__initials')).toBeNull()
  })

  it('renders initials in card__initials when photoUrl is absent', () => {
    const { container } = render(<Avatar name="Juan Pérez" />)
    const wrapper = container.querySelector('.card__image')!
    expect(wrapper.classList.contains('card__image--placeholder')).toBe(true)
    const initials = container.querySelector('.card__initials')
    expect(initials).not.toBeNull()
    expect(initials?.textContent).toBe('JP')
    expect(container.querySelector('img')).toBeNull()
  })

  it('treats an empty photoUrl as absent (placeholder)', () => {
    const { container } = render(<Avatar name="Ana" photoUrl="" />)
    const wrapper = container.querySelector('.card__image')!
    expect(wrapper.classList.contains('card__image--placeholder')).toBe(true)
    expect(container.querySelector('.card__initials')?.textContent).toBe('A')
  })

  it('appends a passed className to the wrapper', () => {
    const { container } = render(<Avatar name="Ana" className="extra" />)
    const wrapper = container.querySelector('.card__image')!
    expect(wrapper.classList.contains('card__image')).toBe(true)
    expect(wrapper.classList.contains('extra')).toBe(true)
  })
})
