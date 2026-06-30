import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import type { SelectOption } from '@/shared/ui/Select'

/**
 * Builds translated {@link SelectOption}s from a typed list of values and a
 * value→i18n-key map. The `Record<T, string>` forces every value to have a
 * label key at compile time, so adding a new value without its translation
 * fails the type-check.
 */
export function useTranslatedOptions<T extends string>(
  values: readonly T[],
  labelKeys: Record<T, string>,
): SelectOption[] {
  const { t } = useTranslation()
  return useMemo(
    () => values.map((value) => ({ value, label: t(labelKeys[value]) })),
    [t, values, labelKeys],
  )
}
