/** Known statuses the app's forms create/use. Real DB has more (Hospitalizado,
 *  Fallecido…), so `Person.status` is a free string. */
export type KnownStatus = 'Desaparecido' | 'Encontrado'

export interface Person {
  id: number
  name: string
  idNumber: string | null
  age: number | null
  status: string
  lastLocation: string | null
  contactPhone: string | null
  notes: string | null
  foundLocation: string | null
  foundBy: string | null
  foundByIdNumber: string | null
  isMinor: boolean | null
  photoUrl: string | null
  reportedAt: string
  updatedAt?: string | null
}

/** Raw DB row (Spanish columns). Only the mappers deal with this shape. */
export interface PersonRow {
  id: number
  nombre: string
  cedula: string | null
  edad: number | null
  estado: string
  ultima_ubicacion: string | null
  telefono_contacto: string | null
  observaciones: string | null
  ubicacion_encontrado: string | null
  encontrado_por: string | null
  encontrado_por_cedula: string | null
  es_menor: boolean | null
  foto_url: string | null
  fecha_registro: string
  fecha_actualizacion?: string | null
}

export type SearchCategory = 'all' | 'idNumber' | 'name' | 'lastName'
/** 'all' or a real status name (dynamic). */
export type StatusFilter = string
export type AgeRange = 'all' | 'child' | 'teen' | 'adult' | 'senior'
export type SortOrder = 'recent' | 'nameAsc' | 'ageAsc' | 'ageDesc'
export type PlaceType = 'all' | 'hospital' | 'shelter'

export interface PersonFilters {
  query: string
  category: SearchCategory
  status: StatusFilter
  ageRange: AgeRange
  sort: SortOrder
  placeType: PlaceType
  location: string
}

export interface StatusCount {
  status: string
  count: number
}

export interface StatusStats {
  total: number
  byStatus: StatusCount[]
}

/** Payload to create a new missing-person report. */
export interface NewPerson {
  name: string
  idNumber: string
  age: number | null
  contactPhone: string | null
  lastLocation: string | null
  notes: string | null
  isMinor: boolean
}

/** Payload to update a person's location status. */
export interface StatusUpdate {
  status: KnownStatus
  foundLocation: string | null
  foundBy: string | null
  foundByIdNumber: string | null
}

/** Normalized row from a CSV import. */
export interface ImportRow {
  name: string
  idNumber: string
  age: number | null
  isMinor: boolean
  lastLocation: string | null
  notes: string | null
  status: KnownStatus
}
