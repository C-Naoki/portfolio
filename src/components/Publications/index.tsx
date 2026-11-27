import { useTranslation } from 'next-i18next'

import AuthorList from './AuthorList'
import Awards from './Awards'
import Resources from './Resources'
import Title from './Title'
import Venue from './Venue'

import externalLinksInfo from '@/constants/externalLinksInfo'

export default function Publication ({ name, tag }: { name: string, tag: string }): JSX.Element {
  const { t } = useTranslation('publications')
  let links = externalLinksInfo.publications[name]
  if (links === undefined) links = { title: '', awards: [], resources: {} }
  const publicationKey = `${tag}.${name}`
  const authorsValue = t(`${publicationKey}.authors`, { returnObjects: true })
  const authors = Array.isArray(authorsValue) ? authorsValue : []
  const title = t(`${publicationKey}.title`)
  const abstract = t(`${publicationKey}.abstract`, { defaultValue: '' })
  const venueKey = `${publicationKey}.venue`
  const awardsValue = t(`${publicationKey}.awards`, { returnObjects: true })
  const awards = Array.isArray(awardsValue) ? awardsValue : []

  return (
    <div className='publication-item'>
      <AuthorList authors={authors}/>
      <Title href={links.title} name={title}/>
      <Venue i18nKey={venueKey}/>
      <Awards hrefs={links.awards} awards={awards}/>
      <Resources resources={links.resources} abstract={abstract}/>
    </div>
  )
}
