import type {
  Person,
  PersonFilters,
  StatusStats,
  NewPerson,
  StatusUpdate,
  ImportRow,
  SearchCategory,
  AgeRange,
  PlaceType,
} from '../types/person'
import { DuplicateIdNumberError } from './errors'

const KEY = 'people_demo'

function read(): Person[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]') as Person[]
  } catch {
    return []
  }
}

function write(data: Person[]): void {
  localStorage.setItem(KEY, JSON.stringify(data))
}

/** Seeds demo data if local storage is empty. */
export function seedPeople(): void {
  if (localStorage.getItem(KEY)) return
  const h = 3600000
  const now = Date.now()
  const base = {
    contactPhone: '0000-0000000',
    notes: 'Registro ficticio para pruebas locales.',
    foundLocation: null,
    foundBy: null,
    foundByIdNumber: null,
    photoUrl: null,
  }
  const seed: Person[] = [
    {
      id: 1,
      name: 'Persona Demo 001',
      idNumber: 'V-00000001',
      age: 34,
      lastLocation: 'Ubicacion demo',
      status: 'Desaparecido',
      isMinor: false,
      reportedAt: new Date(now - h * 2).toISOString(),
      ...base,
    },
    {
      id: 2,
      name: 'Persona Demo 002',
      idNumber: 'V-00000002',
      age: 28,
      lastLocation: 'Ubicacion demo',
      status: 'Desaparecido',
      isMinor: false,
      reportedAt: new Date(now - h * 5).toISOString(),
      ...base,
    },
    {
      id: 3,
      name: 'Persona Demo 003',
      idNumber: 'V-00000003',
      age: 62,
      lastLocation: 'Ubicacion demo',
      status: 'Encontrado',
      isMinor: false,
      reportedAt: new Date(now - h * 24).toISOString(),
      ...base,
      foundLocation: 'Ubicacion demo',
      foundBy: 'Usuario Demo',
      foundByIdNumber: 'V-00000004',
    },
    {
      id: 4,
      name: 'Persona Demo 004',
      idNumber: 'V-00000005',
      age: 45,
      lastLocation: 'Ubicacion demo',
      status: 'Desaparecido',
      isMinor: false,
      reportedAt: new Date(now - h * 48).toISOString(),
      ...base,
    },
    {
      id: 5,
      name: 'Persona Demo 005',
      idNumber: 'V-00000006',
      age: 10,
      lastLocation: 'Ubicacion demo',
      status: 'Desaparecido',
      isMinor: true,
      reportedAt: new Date(now - h * 12).toISOString(),
      ...base,
    },
  ]
  write(seed)
}

// ---------- Filtering / sorting (mirrors the original app.js logic) ----------

function matchesSearch(p: Person, query: string, category: SearchCategory): boolean {
  if (!query) return true
  if (category === 'idNumber') return (p.idNumber ?? '').toLowerCase().includes(query)
  if (category === 'name') {
    const first = p.name.trim().split(/\s+/)[0]?.toLowerCase() ?? ''
    return first.includes(query)
  }
  if (category === 'lastName') {
    const words = p.name.trim().split(/\s+/)
    if (words.length <= 1) return false
    return words.slice(1).join(' ').toLowerCase().includes(query)
  }
  return p.name.toLowerCase().includes(query) || (p.idNumber ?? '').toLowerCase().includes(query)
}

function inAgeRange(age: number | null, range: AgeRange): boolean {
  if (age === null || age === undefined || Number.isNaN(age)) return false
  switch (range) {
    case 'child':
      return age >= 0 && age <= 12
    case 'teen':
      return age >= 13 && age <= 17
    case 'adult':
      return age >= 18 && age <= 59
    case 'senior':
      return age >= 60
    default:
      return true
  }
}

function matchesPlace(p: Person, placeType: PlaceType): boolean {
  const a = (p.lastLocation || '').toLowerCase()
  const b = (p.foundLocation || '').toLowerCase()
  if (placeType === 'hospital') {
    return (
      a.includes('hospital') || a.includes('clinica') || b.includes('hospital') || b.includes('clinica')
    )
  }
  if (placeType === 'shelter') {
    return a.includes('refugio') || a.includes('albergue') || b.includes('refugio') || b.includes('albergue')
  }
  return true
}

export function filterAndSortPeople(data: Person[], f: PersonFilters): Person[] {
  const query = f.query.trim().toLowerCase()
  let out = data.filter((p) => matchesSearch(p, query, f.category))

  if (f.status !== 'all') out = out.filter((p) => p.status === f.status)
  if (f.ageRange !== 'all') out = out.filter((p) => inAgeRange(p.age, f.ageRange))

  if (f.location) {
    const needle = f.location.toLowerCase()
    out = out.filter(
      (p) =>
        (p.lastLocation || '').toLowerCase().includes(needle) ||
        (p.foundLocation || '').toLowerCase().includes(needle),
    )
  }
  if (f.placeType !== 'all') out = out.filter((p) => matchesPlace(p, f.placeType))

  out.sort((a, b) => {
    if (f.sort === 'nameAsc') return (a.name || '').localeCompare(b.name || '')
    if (f.sort === 'ageAsc') {
      if (a.age === null || a.age === undefined) return 1
      if (b.age === null || b.age === undefined) return -1
      return a.age - b.age
    }
    if (f.sort === 'ageDesc') {
      if (a.age === null || a.age === undefined) return 1
      if (b.age === null || b.age === undefined) return -1
      return b.age - a.age
    }
    // 'recent': missing first, then newest
    if (a.status !== b.status) return a.status === 'Desaparecido' ? -1 : 1
    return new Date(b.reportedAt).getTime() - new Date(a.reportedAt).getTime()
  })

  return out
}

// ---------- Operations ----------

export function fetchPeopleSandbox(f: PersonFilters, offset: number, limit: number): Person[] {
  return filterAndSortPeople(read(), f).slice(offset, offset + limit)
}

export function tallyStatuses(data: { status: string | null }[]): StatusStats {
  const counts = new Map<string, number>()
  for (const p of data) {
    const s = p.status || '—'
    counts.set(s, (counts.get(s) ?? 0) + 1)
  }
  const byStatus = [...counts.entries()]
    .map(([status, count]) => ({ status, count }))
    .sort((a, b) => b.count - a.count)
  return { total: data.length, byStatus }
}

export function statusStatsSandbox(): StatusStats {
  return tallyStatuses(read())
}

export function createPersonSandbox(input: NewPerson): Person {
  const data = read()
  if (data.some((p) => p.idNumber === input.idNumber)) {
    throw new DuplicateIdNumberError(input.idNumber)
  }
  const person: Person = {
    id: Date.now(),
    ...input,
    status: 'Desaparecido',
    foundLocation: null,
    foundBy: null,
    foundByIdNumber: null,
    photoUrl: null,
    reportedAt: new Date().toISOString(),
  }
  data.unshift(person)
  write(data)
  return person
}

export function updatePersonStatusSandbox(id: number, update: StatusUpdate): void {
  const data = read().map((p) =>
    p.id === id ? { ...p, ...update, updatedAt: new Date().toISOString() } : p,
  )
  write(data)
}

export function deletePersonSandbox(id: number): void {
  write(read().filter((p) => p.id !== id))
}

export function importPeopleSandbox(rows: ImportRow[]): number {
  const data = read()
  rows.forEach((row) => {
    const idx = data.findIndex((p) => p.idNumber === row.idNumber)
    if (idx >= 0) {
      data[idx] = { ...data[idx], ...row }
    } else {
      data.unshift({
        id: Date.now() + Math.floor(Math.random() * 100000),
        ...row,
        contactPhone: null,
        foundLocation: null,
        foundBy: null,
        foundByIdNumber: null,
        photoUrl: null,
        reportedAt: new Date().toISOString(),
      })
    }
  })
  write(data)
  return rows.length
}
