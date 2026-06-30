import type { Person, PersonRow, NewPerson, StatusUpdate, ImportRow } from '../types/person'

/** Explicit columns (Spanish DB names). We avoid `select=*`, which times out
 *  (504) on this large table. */
export const PERSON_COLUMNS =
  'id,nombre,cedula,edad,estado,ultima_ubicacion,telefono_contacto,observaciones,es_menor,foto_url,fecha_registro,ubicacion_encontrado,encontrado_por,encontrado_por_cedula,fecha_actualizacion'

/** DB column names for sortable fields. */
export const SORT_COLUMN = {
  name: 'nombre',
  age: 'edad',
  id: 'id',
} as const

export function rowToPerson(r: PersonRow): Person {
  return {
    id: r.id,
    name: r.nombre,
    idNumber: r.cedula,
    age: r.edad,
    status: r.estado,
    lastLocation: r.ultima_ubicacion,
    contactPhone: r.telefono_contacto,
    notes: r.observaciones,
    foundLocation: r.ubicacion_encontrado,
    foundBy: r.encontrado_por,
    foundByIdNumber: r.encontrado_por_cedula,
    isMinor: r.es_menor,
    photoUrl: r.foto_url,
    reportedAt: r.fecha_registro,
    updatedAt: r.fecha_actualizacion ?? null,
  }
}

export function newPersonToRow(p: NewPerson): Record<string, unknown> {
  return {
    nombre: p.name,
    cedula: p.idNumber,
    edad: p.age,
    telefono_contacto: p.contactPhone,
    ultima_ubicacion: p.lastLocation,
    observaciones: p.notes,
    es_menor: p.isMinor,
  }
}

export function statusUpdateToRow(u: StatusUpdate): Record<string, unknown> {
  return {
    estado: u.status,
    ubicacion_encontrado: u.foundLocation,
    encontrado_por: u.foundBy,
    encontrado_por_cedula: u.foundByIdNumber,
    fecha_actualizacion: new Date().toISOString(),
  }
}

export function importRowToRow(r: ImportRow): Record<string, unknown> {
  return {
    nombre: r.name,
    cedula: r.idNumber,
    edad: r.age,
    es_menor: r.isMinor,
    ultima_ubicacion: r.lastLocation,
    observaciones: r.notes,
    estado: r.status,
  }
}
