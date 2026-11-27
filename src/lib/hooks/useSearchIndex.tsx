import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { useTranslation } from 'next-i18next'

import type { Book, QiitaArticle, ZennArticle } from '@/types/blog.d'
import type { SearchableEntry } from '@/types/search'

import { getTranslationSearchEntries } from '@/lib/search/translations'

interface UseSearchIndexResult {
  entries: SearchableEntry[]
  loading: boolean
  error: string | null
  refresh: () => Promise<void>
}

export const useSearchIndex = (): UseSearchIndexResult => {
  const { i18n } = useTranslation()
  const language = i18n.resolvedLanguage ?? i18n.language ?? 'en'
  const locale = language.split('-')[0] === 'ja' ? 'ja' : 'en'
  const [remoteEntries, setRemoteEntries] = useState<SearchableEntry[]>([])
  const [remoteLoading, setRemoteLoading] = useState(false)
  const [remoteError, setRemoteError] = useState<string | null>(null)
  const remoteController = useRef<AbortController | null>(null)

  const buildRemoteEntries = useCallback(
    ({
      zennArticles = [],
      qiitaArticles = [],
      zennBooks = []
    }: {
      zennArticles?: ZennArticle[]
      qiitaArticles?: QiitaArticle[]
      zennBooks?: Book[]
    }): SearchableEntry[] => {
      const articleEntries: SearchableEntry[] = (zennArticles ?? [])
        .filter((article) => typeof article?.title === 'string' && article.title.trim() !== '')
        .map((article) => ({
          category: 'Blog',
          key: `zenn.${article.id}.title`,
          value: article.title,
          url: `https://zenn.dev${article.path ?? ''}`,
          searchText: article.title
        }))

      const qiitaEntries: SearchableEntry[] = (qiitaArticles ?? [])
        .filter((article) => typeof article?.title === 'string' && article.title.trim() !== '')
        .map((article) => ({
          category: 'Blog',
          key: `qiita.${article.id}.title`,
          value: article.title,
          url: article.url,
          searchText: article.title
        }))

      const bookEntries: SearchableEntry[] = (zennBooks ?? [])
        .filter((book) => typeof book?.title === 'string' && book.title.trim() !== '')
        .map((book) => ({
          category: 'Book',
          key: `book.${book.id}.title`,
          value: book.title,
          url: `https://zenn.dev${book.path ?? ''}`,
          searchText: book.title
        }))

      return [...articleEntries, ...qiitaEntries, ...bookEntries]
    },
    []
  )

  const fetchRemoteEntries = useCallback(async (): Promise<void> => {
    remoteController.current?.abort()
    const controller = new AbortController()
    remoteController.current = controller
    setRemoteLoading(true)
    setRemoteError(null)

    const fetchZenn = async (): Promise<SearchableEntry[]> => {
      const response = await fetch('/api/zenn', { signal: controller.signal })
      if (!response.ok) throw new Error(`Zenn API error: ${response.status}`)
      const { zennArticles = [], zennBooks = [] }: { zennArticles?: ZennArticle[], zennBooks?: Book[] } = await response.json()
      return buildRemoteEntries({ zennArticles, zennBooks })
    }
    const fetchQiita = async (): Promise<SearchableEntry[]> => {
      const response = await fetch('/api/qiita', { signal: controller.signal })
      if (!response.ok) throw new Error(`Qiita API error: ${response.status}`)
      const { qiitaArticles = [] }: { qiitaArticles?: QiitaArticle[] } = await response.json()
      return buildRemoteEntries({ qiitaArticles })
    }

    const [zenn, qiita] = await Promise.allSettled([fetchZenn(), fetchQiita()])
    if (controller.signal.aborted || remoteController.current !== controller) return

    // A failed provider must not discard the other provider or a previously loaded index.
    setRemoteEntries((previous) => [
      ...(zenn.status === 'fulfilled' ? zenn.value : previous.filter((entry) => entry.key.startsWith('zenn.') || entry.key.startsWith('book.'))),
      ...(qiita.status === 'fulfilled' ? qiita.value : previous.filter((entry) => entry.key.startsWith('qiita.')))
    ])
    const failures = [zenn, qiita].flatMap((result) => result.status === 'rejected'
      ? [result.reason instanceof Error ? result.reason.message : 'Unable to load blog entries']
      : [])
    setRemoteError(failures.length > 0 ? failures.join(' · ') : null)
    setRemoteLoading(false)
  }, [buildRemoteEntries])

  useEffect(() => {
    void fetchRemoteEntries()
    return () => { remoteController.current?.abort() }
  }, [fetchRemoteEntries])

  const refresh = fetchRemoteEntries

  const i18nEntries = useMemo(() => getTranslationSearchEntries(locale), [locale])

  const entries = useMemo(() => [...i18nEntries, ...remoteEntries], [i18nEntries, remoteEntries])

  return {
    entries,
    loading: remoteLoading,
    error: remoteError,
    refresh
  }
}
