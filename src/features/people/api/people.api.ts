import type {
  Person,
  PersonRow,
  PersonFilters,
  StatusStats,
  StatusCount,
  NewPerson,
  StatusUpdate,
  ImportRow,
} from '../types/person'
import { isSupabaseConfigured } from '@/shared/lib/env'
import { getSupabase } from '@/shared/lib/supabase'
import { DuplicateIdNumberError } from './errors'
import {
  PERSON_COLUMNS,
  rowToPerson,
  newPersonToRow,
  statusUpdateToRow,
  importRowToRow,
} from './mappers'
import {
  fetchPeopleSandbox,
  statusStatsSandbox,
  tallyStatuses,
  createPersonSandbox,
  updatePersonStatusSandbox,
  deletePersonSandbox,
  importPeopleSandbox,
} from './people.sandbox'

export const PAGE_SIZE = 50
const STATUS_SAMPLE = 500

// ============================ SUPABASE ============================

async function fetchPeopleSupabase(
  f: PersonFilters,
  offset: number,
  limit: number,
): Promise<Person[]> {
  const sb = getSupabase()
  let query = sb.from('personas').select(PERSON_COLUMNS)

  const q = f.query.trim()
  if (q) {
    if (f.category === 'idNumber') {
      query = query.ilike('cedula', `%${q}%`)
    } else if (f.category === 'name') {
      query = query.ilike('nombre', `${q}%`)
    } else if (f.category === 'lastName') {
      query = query.or(`nombre.ilike.% ${q}%,nombre.ilike.%-${q}%`)
    } else {
      query = query.or(`nombre.ilike.%${q}%,cedula.ilike.%${q}%`)
    }
  }

  if (f.status !== 'all') query = query.eq('estado', f.status)

  if (f.ageRange !== 'all') {
    if (f.ageRange === 'child') query = query.gte('edad', 0).lte('edad', 12)
    else if (f.ageRange === 'teen') query = query.gte('edad', 13).lte('edad', 17)
    else if (f.ageRange === 'adult') query = query.gte('edad', 18).lte('edad', 59)
    else if (f.ageRange === 'senior') query = query.gte('edad', 60)
  }

  if (f.placeType === 'hospital') {
    query = query.or(
      'ultima_ubicacion.ilike.%hospital%,ultima_ubicacion.ilike.%clinica%,ubicacion_encontrado.ilike.%hospital%,ubicacion_encontrado.ilike.%clinica%',
    )
  } else if (f.placeType === 'shelter') {
    query = query.or(
      'ultima_ubicacion.ilike.%refugio%,ultima_ubicacion.ilike.%albergue%,ubicacion_encontrado.ilike.%refugio%,ubicacion_encontrado.ilike.%albergue%',
    )
  }

  if (f.location) {
    const needle = `%${f.location}%`
    query = query.or(`ultima_ubicacion.ilike.${needle},ubicacion_encontrado.ilike.${needle}`)
  }

  if (f.sort === 'nameAsc') {
    query = query.order('nombre', { ascending: true })
  } else if (f.sort === 'ageAsc') {
    query = query.order('edad', { ascending: true, nullsFirst: false })
  } else if (f.sort === 'ageDesc') {
    query = query.order('edad', { ascending: false, nullsFirst: false })
  } else {
    // 'recent' → id desc (PK, indexed): fast; avoids the unindexed composite sort (504).
    query = query.order('id', { ascending: false })
  }

  query = query.range(offset, offset + limit - 1)

  const { data, error } = await query
  if (error) throw error
  return ((data ?? []) as PersonRow[]).map(rowToPerson)
}

// Estimated total (planner, no scan → fast). Status breakdown from a small
// sample scaled to the total; resilient (if the sample fails, only the total shows).
async function statusStatsSupabase(): Promise<StatusStats> {
  const sb = getSupabase()

  const totalRes = await sb.from('personas').select('id', { count: 'estimated', head: true })
  const total = totalRes.count ?? 0

  let byStatus: StatusCount[] = []
  const { data } = await sb.from('personas').select('estado').limit(STATUS_SAMPLE)
  if (data && data.length > 0) {
    const rows = (data as { estado: string }[]).map((r) => ({ status: r.estado }))
    const sample = tallyStatuses(rows)
    const factor = sample.total > 0 ? total / sample.total : 1
    byStatus = sample.byStatus.map((s) => ({
      status: s.status,
      count: Math.round(s.count * factor),
    }))
  }

  return { total, byStatus }
}

async function createPersonSupabase(input: NewPerson): Promise<void> {
  const sb = getSupabase()
  const { data: existing, error: checkError } = await sb
    .from('personas')
    .select('id, estado')
    .eq('cedula', input.idNumber)
    .maybeSingle()
  if (checkError) throw checkError
  if (existing) {
    throw new DuplicateIdNumberError(input.idNumber, (existing as { estado?: string }).estado)
  }

  const { error } = await sb.from('personas').insert([newPersonToRow(input)])
  if (error) throw error
}

async function updatePersonStatusSupabase(id: number, update: StatusUpdate): Promise<void> {
  const sb = getSupabase()
  const { error } = await sb.from('personas').update(statusUpdateToRow(update)).eq('id', id)
  if (error) throw error
}

async function deletePersonSupabase(id: number): Promise<void> {
  const sb = getSupabase()
  const { error } = await sb.from('personas').delete().eq('id', id)
  if (error) throw error
}

async function importPeopleSupabase(rows: ImportRow[]): Promise<number> {
  const sb = getSupabase()
  const { error } = await sb.from('personas').upsert(rows.map(importRowToRow), { onConflict: 'cedula' })
  if (error) throw error
  return rows.length
}

// ====================== PUBLIC DISPATCHER ======================
// Picks Supabase or sandbox (localStorage) based on configuration.

export function fetchPeople(f: PersonFilters, offset: number, limit: number): Promise<Person[]> {
  return isSupabaseConfigured
    ? fetchPeopleSupabase(f, offset, limit)
    : Promise.resolve(fetchPeopleSandbox(f, offset, limit))
}

export function fetchStatusStats(): Promise<StatusStats> {
  return isSupabaseConfigured ? statusStatsSupabase() : Promise.resolve(statusStatsSandbox())
}

export async function createPerson(input: NewPerson): Promise<void> {
  if (isSupabaseConfigured) {
    await createPersonSupabase(input)
  } else {
    createPersonSandbox(input)
  }
}

export async function updatePersonStatus(id: number, update: StatusUpdate): Promise<void> {
  if (isSupabaseConfigured) {
    await updatePersonStatusSupabase(id, update)
  } else {
    updatePersonStatusSandbox(id, update)
  }
}

export async function deletePerson(id: number): Promise<void> {
  if (isSupabaseConfigured) {
    await deletePersonSupabase(id)
  } else {
    deletePersonSandbox(id)
  }
}

export function importPeople(rows: ImportRow[]): Promise<number> {
  return isSupabaseConfigured ? importPeopleSupabase(rows) : Promise.resolve(importPeopleSandbox(rows))
}
