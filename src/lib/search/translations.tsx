import enCommon from '../../../public/locales/en/common.json'
import enPublications from '../../../public/locales/en/publications.json'
import jaCommon from '../../../public/locales/ja/common.json'
import jaPublications from '../../../public/locales/ja/publications.json'

import { getUrlForEntry, mergeLocalizedEntries } from './helpers'

import type { SearchableEntry } from '@/types/search'

import { flattenI18n } from '@/lib/utils/flattenI18n'

function flattenTranslations (common: Record<string, unknown>, publications: Record<string, unknown>): ReturnType<typeof flattenI18n> {
  const sections = Object.entries(common)
  // Keep publication results in their original position after the biography.
  const biographyIndex = sections.findIndex(([key]) => key === 'biography')
  sections.splice(biographyIndex + 1, 0, ['publications', publications])
  return flattenI18n(Object.fromEntries(sections))
}

const jaEntries = flattenTranslations(jaCommon, jaPublications)
const enEntries = flattenTranslations(enCommon, enPublications)

export function getTranslationSearchEntries (language: string): SearchableEntry[] {
  return mergeLocalizedEntries({ jaEntries, enEntries, language }).map((entry) => ({
    ...entry,
    url: getUrlForEntry(entry)
  }))
}
