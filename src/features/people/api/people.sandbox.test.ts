import { describe, it, expect, beforeEach } from 'vitest'
import {
  seedPeople,
  fetchPeopleSandbox,
  statusStatsSandbox,
  createPersonSandbox,
} from './people.sandbox'
import { DuplicateIdNumberError } from './errors'
import type { PersonFilters } from '../types/person'

const baseFilters: PersonFilters = {
  query: '',
  category: 'all',
  status: 'all',
  ageRange: 'all',
  sort: 'recent',
  placeType: 'all',
  location: '',
}

beforeEach(() => {
  localStorage.clear()
})

describe('people sandbox', () => {
  it('seeds demo data', () => {
    seedPeople()
    const stats = statusStatsSandbox()
    expect(stats.total).toBe(5)
    const byStatus = Object.fromEntries(stats.byStatus.map((s) => [s.status, s.count]))
    expect(byStatus['Desaparecido']).toBe(4)
    expect(byStatus['Encontrado']).toBe(1)
  })

  it('sorts missing first by default', () => {
    seedPeople()
    const list = fetchPeopleSandbox(baseFilters, 0, 50)
    expect(list[0].status).toBe('Desaparecido')
  })

  it('filters by status', () => {
    seedPeople()
    const found = fetchPeopleSandbox({ ...baseFilters, status: 'Encontrado' }, 0, 50)
    expect(found).toHaveLength(1)
    expect(found.every((p) => p.status === 'Encontrado')).toBe(true)
  })

  it('searches by name', () => {
    seedPeople()
    const res = fetchPeopleSandbox({ ...baseFilters, query: 'Persona Demo 005' }, 0, 50)
    expect(res).toHaveLength(1)
    expect(res[0].isMinor).toBe(true)
  })

  it('throws on duplicate id number', () => {
    seedPeople()
    expect(() =>
      createPersonSandbox({
        name: 'X',
        idNumber: 'V-00000001',
        age: null,
        contactPhone: null,
        lastLocation: null,
        notes: null,
        isMinor: false,
      }),
    ).toThrow(DuplicateIdNumberError)
  })
})
