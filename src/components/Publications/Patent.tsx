import { useTranslation } from 'next-i18next'

import AuthorList from './AuthorList'
import Title from './Title'

import externalLinksInfo from '@/constants/externalLinksInfo'

export default function Patent ({ name }: { name: string }): JSX.Element {
  const { t } = useTranslation('publications')
  let links = externalLinksInfo.publications[name]
  if (links === undefined) links = { title: '', awards: [], resources: {} }
  const patentKey = `patent.${name}`
  const authorsValue = t(`${patentKey}.authors`, { returnObjects: true })
  const authors = Array.isArray(authorsValue) ? authorsValue : []
  const title = t(`${patentKey}.title`)
  const tokugan = t(`${patentKey}.tokugan`)
  const tokkai = t(`${patentKey}.tokkai`)
  const filingDate = t(`${patentKey}.filing-date`)
  const publicationDate = t(`${patentKey}.publication-date`)

  return (
    <div className='publication-item'>
      <AuthorList authors={authors}/>
      <Title href={links.title} name={title} />
      <span>{tokugan}, </span>
      {tokkai !== '' && <span>{tokkai}, </span>}
      <span>出願日: {filingDate}</span>
      {publicationDate !== '' && <span>, 公開日: {publicationDate}</span>}
      <span>. </span>
    </div>
  )
}
