import type { i18n } from 'i18next'

const fetchTranslationKeys = (i18n: i18n, root: string, namespace = 'common'): string[] => {
  const target: unknown = root === ''
    ? i18n.getResourceBundle(i18n.language, namespace)
    : i18n.getResource(i18n.language, namespace, root)

  if (typeof target === 'object' && target !== null) {
    return Object.keys(target)
  }

  return []
}

export default fetchTranslationKeys
