import { useCallback, useEffect, useRef, useState } from 'react'

import Head from 'next/head'
import Image from 'next/image'
import { useTranslation } from 'next-i18next'
import { serverSideTranslations } from 'next-i18next/serverSideTranslations'

import type { GetStaticProps } from 'next'

import Layout from '@/components/Layouts/Layout'
import Section from '@/components/Layouts/Section'
import HorizontalLine from '@/components/Uikit/HorizontalLine'
import styles from '@/styles/projects.module.css'

const projectFigures = [
  { id: 'causal-mechanism-shift', width: 777, height: 412 },
  { id: 'streaming-algorithm', width: 771, height: 384 },
  { id: 'causal-decision-making', width: 816, height: 479 }
]

function ProjectAnimation ({ id, width, height, alt }: { id: string, width: number, height: number, alt: string }): JSX.Element {
  const lightFrame = useRef<HTMLIFrameElement>(null)
  const darkFrame = useRef<HTMLIFrameElement>(null)
  const playing = useRef<SVGSVGElement | null>(null)
  const [visible, setVisible] = useState<'light' | 'dark' | null>(null)

  const syncPlayback = useCallback(() => {
    const dark = document.documentElement.dataset.theme === 'dark'
    const lightSvg = lightFrame.current?.contentDocument?.querySelector('svg')
    const darkSvg = darkFrame.current?.contentDocument?.querySelector('svg')
    const incoming = dark ? darkSvg : lightSvg
    const outgoing = dark ? lightSvg : darkSvg
    if (incoming == null) return

    if (incoming !== playing.current) {
      incoming.style.width = '100%'
      incoming.style.height = '100%'
      if (playing.current != null) {
        playing.current.pauseAnimations()
        incoming.setCurrentTime(playing.current.getCurrentTime())
      }
      incoming.unpauseAnimations()
      playing.current = incoming
      setVisible(dark ? 'dark' : 'light')
    }
    outgoing?.pauseAnimations()
  }, [])

  useEffect(() => {
    const observer = new MutationObserver(syncPlayback)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    syncPlayback()
    return () => { observer.disconnect() }
  }, [syncPlayback])

  return (
    <div
      className={styles.animation}
      style={{ aspectRatio: `${width} / ${height}` }}
      role="img"
      aria-label={alt}
    >
      <noscript>
        <Image src={`/assets/projects/${id}-light.svg`} width={width} height={height} alt={alt} unoptimized />
      </noscript>
      {(['light', 'dark'] as const).map((theme) => (
        <iframe
          key={theme}
          ref={theme === 'light' ? lightFrame : darkFrame}
          src={`/assets/projects/${id}-${theme}.svg`}
          title={alt}
          loading="lazy"
          tabIndex={-1}
          aria-hidden="true"
          data-visible={visible === theme}
          onLoad={syncPlayback}
        />
      ))}
    </div>
  )
}

export default function Projects (): JSX.Element {
  const { t } = useTranslation('common')
  const pageTitle = t('projects.heading')

  return (
    <Layout title={pageTitle}>
      <Head>
        <title>{pageTitle} | Naoki Chihara</title>
      </Head>
      <main className={styles.gallery}>
        {projectFigures.map(({ id, width, height }) => (
          <Section key={id} id={id} title={t(`projects.topics.${id}.title`)}>
            <HorizontalLine />
            <ProjectAnimation id={id} width={width} height={height} alt={t(`projects.topics.${id}.alt`)} />
          </Section>
        ))}
      </main>
    </Layout>
  )
}

export const getStaticProps: GetStaticProps = async ({ locale }) => ({
  props: await serverSideTranslations(locale ?? 'en', ['common'])
})
