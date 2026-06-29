import { useRef, useState } from 'react'
import Papa from 'papaparse'
import { useTranslation } from 'react-i18next'
import { toast } from 'react-toastify'
import { useImportPeople } from '@/features/people/hooks/usePersonMutations'
import { UploadIcon } from '@/shared/ui/Icons'
import type { ImportRow } from '@/features/people/types/person'

/** Column heuristics (same as the original app.js). */
function mapRows(rows: Record<string, string>[]): ImportRow[] {
  const out: ImportRow[] = []
  for (const row of rows) {
    let name = ''
    let idNumber = ''
    let age: number | null = null
    let lastLocation: string | null = null
    let notes: string | null = null

    for (const key of Object.keys(row)) {
      const cleanKey = key.toLowerCase().trim()
      const val = row[key] ? String(row[key]).trim() : ''
      if (!val) continue

      if (cleanKey.includes('nom') || cleanKey.includes('apell')) {
        name = val
      } else if (
        cleanKey.includes('ced') ||
        cleanKey.includes('ci') ||
        cleanKey.includes('doc') ||
        cleanKey.includes('ident')
      ) {
        idNumber = val.toUpperCase()
      } else if (cleanKey.includes('edad') || cleanKey.includes('age') || cleanKey.includes('ano')) {
        const parsed = Number.parseInt(val, 10)
        if (!Number.isNaN(parsed)) age = parsed
      } else if (
        cleanKey.includes('loc') ||
        cleanKey.includes('ubi') ||
        cleanKey.includes('dire')
      ) {
        lastLocation = val
      } else if (
        cleanKey.includes('obs') ||
        cleanKey.includes('det') ||
        cleanKey.includes('sen')
      ) {
        notes = val
      }
    }

    if (name && idNumber) {
      out.push({
        name,
        idNumber,
        age,
        isMinor: age !== null && age < 18,
        lastLocation,
        notes,
        status: 'Desaparecido',
      })
    }
  }
  return out
}

export function CsvImport() {
  const { t } = useTranslation()
  const fileRef = useRef<HTMLInputElement>(null)
  const [progress, setProgress] = useState<{ text: string; color: string } | null>(null)
  const importPeople = useImportPeople()

  const onImport = () => {
    const file = fileRef.current?.files?.[0]
    if (!file) {
      toast.error(t('toast.selectCsv'))
      return
    }
    setProgress({ text: 'Leyendo archivo...', color: 'var(--text-secondary)' })

    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const rows = results.data
        if (rows.length === 0) {
          toast.error(t('toast.emptyCsv'))
          setProgress(null)
          return
        }
        const mapped = mapRows(rows)
        if (mapped.length === 0) {
          toast.error(t('toast.noCsvColumns'))
          setProgress(null)
          return
        }
        setProgress({ text: `Guardando ${mapped.length} registros...`, color: 'var(--text-secondary)' })
        importPeople.mutate(mapped, {
          onSuccess: (count) => {
            toast.success(t('toast.importSuccess', { count }))
            setProgress({
              text: `¡Importación exitosa! ${count} registros.`,
              color: 'var(--status-found)',
            })
            if (fileRef.current) fileRef.current.value = ''
          },
          onError: () => {
            toast.error(t('toast.errorImport'))
            setProgress({ text: 'Error al subir los datos.', color: 'var(--status-missing)' })
          },
        })
      },
      error: () => {
        toast.error(t('toast.errorImport'))
        setProgress(null)
      },
    })
  }

  return (
    <div className="admin__card">
      <h4>{t('admin.bulkTitle')}</h4>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.5rem' }}>
        {t('admin.bulkHelp')}
      </p>
      <div className="admin__upload">
        <input ref={fileRef} type="file" accept=".csv" className="form__input" />
        <button
          type="button"
          className="btn btn--secondary"
          onClick={onImport}
          disabled={importPeople.isPending}
        >
          <UploadIcon className="btn__icon" />
          {importPeople.isPending ? t('admin.processing') : t('admin.importCsv')}
        </button>
      </div>
      {progress && (
        <div className="admin__progress" style={{ color: progress.color }}>
          {progress.text}
        </div>
      )}
    </div>
  )
}
