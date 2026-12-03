import { useEffect, useLayoutEffect, useRef } from 'react'
import { Button } from '../components/Button'
import { GoldDust } from '../components/GoldDust'
import { Img } from '../components/Img'
import { business } from '../data/content'
import { MONOGRAM_PATH, MONOGRAM_VIEWBOX } from '../data/monogram'
import { gsap, isFinePointer, prefersReducedMotion } from '../lib/motion'

/**
 * Startbereich im Kino-Look: ein einziges Foto – Simyan bei der Arbeit –
 * öffnet sich nach dem Intro aus der Mitte, ein Lichtstreif zieht darüber,
 * dann fährt die Kamera ganz langsam weiter. Darüber das goldene Logo.
 */
/** Handy/Hochformat: Foto weniger stark heranzoomen, damit mehr vom Bild zu sehen ist. */
const isNarrow = () => typeof window !== 'undefined' && window.matchMedia('(max-width: 900px), (orientation: portrait)').matches

export function Hero({ start }: { start: boolean }) {
  const root = useRef<HTMLElement>(null)

  // Ausgangszustand vor dem ersten Paint setzen
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.set('.hero__photo', { clipPath: 'inset(50% 0% 50% 0%)' })
      gsap.set('.hero__photo-zoom', { scale: isNarrow() ? 1.18 : 1.35 })
      gsap.set('.hero__spot', { autoAlpha: 0, scale: 0.7 })
      gsap.set('.hero__mono', { autoAlpha: 0, scale: 0.86, y: 30, filter: 'blur(14px)' })
      gsap.set('.hero__word', { clipPath: 'inset(0% 50% 0% 50%)', letterSpacing: '0.32em' })
      gsap.set('.hero__byline span', { autoAlpha: 0, y: 12 })
      gsap.set('.hero__byline i', { scaleX: 0 })
      gsap.set('.hero__fade', { autoAlpha: 0, y: 24 })
      gsap.set('.hero__rule', { scaleX: 0 })
      gsap.set('.hero__flash', { xPercent: -130 })
    }, root)
    return () => ctx.revert()
  }, [])

  // Auftritt, sobald sich der Intro-Vorhang öffnet
  useEffect(() => {
    if (!start || prefersReducedMotion()) return
    const narrow = isNarrow()
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } })
      tl.to('.hero__photo', { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.8, ease: 'expo.inOut', clearProps: 'clipPath' }, 0)
        .to('.hero__photo-zoom', { scale: narrow ? 1 : 1.08, duration: 3.4, ease: 'power3.out' }, 0)
        .to('.hero__flash', { xPercent: 130, duration: 1.8, ease: 'power2.inOut' }, 1.1)
        .to('.hero__spot', { autoAlpha: 1, scale: 1, duration: 2.4, ease: 'power2.out' }, 0.9)
        .to('.hero__mono', { autoAlpha: 1, scale: 1, y: 0, filter: 'blur(0px)', duration: 2, clearProps: 'filter' }, 1.1)
        .to('.hero__word', { clipPath: 'inset(0% 0% 0% 0%)', letterSpacing: '0.075em', duration: 2.2, ease: 'expo.inOut', clearProps: 'clipPath,letterSpacing' }, 1.4)
        .to('.hero__byline i', { scaleX: 1, duration: 1.6, ease: 'expo.inOut' }, 2.1)
        .to('.hero__byline span', { autoAlpha: 1, y: 0, duration: 1.2 }, 2.3)
        .add(() => root.current?.classList.add('is-shining'), 2.9)
        .to('.hero__rule', { scaleX: 1, duration: 1.6, ease: 'expo.inOut' }, 2.3)
        .to('.hero__fade', { autoAlpha: 1, y: 0, duration: 1.2, stagger: 0.1 }, 2.5)
        // Danach: endlose, kaum merkliche Kamerafahrt
        .to('.hero__photo-zoom', { scale: narrow ? 1.06 : 1.2, xPercent: narrow ? -1 : -2.5, yPercent: narrow ? -1 : -2, duration: 14, ease: 'sine.inOut', repeat: -1, yoyo: true }, 3.4)

      // Scroll: Foto bleibt etwas zurück und wird dunkler, Logo steigt weg
      const st = { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true }
      gsap.to('.hero__photo', { yPercent: 14, ease: 'none', scrollTrigger: st })
      gsap.to('.hero__shade', { opacity: 1, ease: 'none', scrollTrigger: st })
      gsap.to('.hero__logo', { yPercent: -18, scale: 1.08, autoAlpha: 0, ease: 'none', scrollTrigger: st })
      gsap.to('.hero__bottom', { autoAlpha: 0, ease: 'none', scrollTrigger: { ...st, end: '60% top' } })
    }, root)
    return () => ctx.revert()
  }, [start])

  // Maus: Logo neigt sich leicht, Licht und Foto folgen (Desktop)
  useEffect(() => {
    const el = root.current
    if (!el || !isFinePointer() || prefersReducedMotion()) return
    const logo = el.querySelector('.hero__logo-tilt')
    const spot = el.querySelector('.hero__spot')
    const photo = el.querySelector('.hero__photo-move')
    if (!logo || !spot || !photo) return
    gsap.set(logo, { transformPerspective: 1200 })
    const rx = gsap.quickTo(logo, 'rotationX', { duration: 1.6, ease: 'power3.out' })
    const ry = gsap.quickTo(logo, 'rotationY', { duration: 1.6, ease: 'power3.out' })
    const sx = gsap.quickTo(spot, 'x', { duration: 2.2, ease: 'power3.out' })
    const sy = gsap.quickTo(spot, 'y', { duration: 2.2, ease: 'power3.out' })
    const px = gsap.quickTo(photo, 'x', { duration: 2.4, ease: 'power3.out' })
    const py = gsap.quickTo(photo, 'y', { duration: 2.4, ease: 'power3.out' })
    const move = (e: PointerEvent) => {
      const nx = e.clientX / innerWidth - 0.5
      const ny = e.clientY / innerHeight - 0.5
      ry(nx * 8)
      rx(ny * -6)
      sx(nx * 120)
      sy(ny * 80)
      px(nx * -28)
      py(ny * -18)
    }
    el.addEventListener('pointermove', move)
    return () => el.removeEventListener('pointermove', move)
  }, [])

  return (
    <section ref={root} id="top" className="hero hero--logo-vector hero--film" aria-labelledby="hero-title">
      <div className="hero__bg" aria-hidden="true">
        <div className="hero__photo">
          <div className="hero__photo-move">
            <div className="hero__photo-zoom">
              <Img id="simyan-foehnen" alt="" priority />
            </div>
          </div>
        </div>
        <div className="hero__tint" />
        <div className="hero__spot" />
        <div className="hero__vignette" />
        <div className="hero__shade" />
        <div className="hero__grain" />
        <div className="hero__flash" />
      </div>
      <GoldDust />

      <div className="hero__content wrap">
        <p className="hero__kicker hero__fade">
          Friseurmeister-Salon <span aria-hidden="true">·</span> Leverkusen-{business.district}
        </p>

        <h1 id="hero-title" className="hero__logo" aria-label="Art of Hair by Simyan">
          <span className="hero__logo-tilt" aria-hidden="true">
            <svg className="hero__mono" viewBox={MONOGRAM_VIEWBOX} focusable="false">
              <defs>
                {/* Gebürstetes Gold: helle Kanten, dunkleres Band in der Mitte */}
                <linearGradient id="heroGold" x1="0" y1="0" x2="0.35" y2="1">
                  <stop offset="0" stopColor="#fff1c9" />
                  <stop offset="0.18" stopColor="#e9c77f" />
                  <stop offset="0.42" stopColor="#a9782f" />
                  <stop offset="0.55" stopColor="#d6ad62" />
                  <stop offset="0.72" stopColor="#f6dfa3" />
                  <stop offset="1" stopColor="#8d6024" />
                </linearGradient>
                <linearGradient id="heroShine" x1="0" y1="0" x2="1" y2="0.25" gradientTransform="translate(-1 0)">
                  <stop offset="0.38" stopColor="#fff" stopOpacity="0" />
                  <stop offset="0.5" stopColor="#fff" stopOpacity="0.75" />
                  <stop offset="0.62" stopColor="#fff" stopOpacity="0" />
                  <animateTransform
                    attributeName="gradientTransform"
                    type="translate"
                    values="-1 0; 1 0; 1 0"
                    keyTimes="0; 0.45; 1"
                    dur="7s"
                    begin="3s"
                    repeatCount="indefinite"
                  />
                </linearGradient>
              </defs>
              <path d={MONOGRAM_PATH} fill="url(#heroGold)" fillRule="evenodd" />
              <path className="hero__mono-shine" d={MONOGRAM_PATH} fill="url(#heroShine)" fillRule="evenodd" />
            </svg>
            <span className="hero__word">Art of Hair</span>
            <span className="hero__byline">
              <i />
              <span>By Simyan</span>
              <i />
            </span>
          </span>
        </h1>

        <div className="hero__bottom">
          <span className="hero__rule" aria-hidden="true" />
          <p className="hero__intro hero__fade">
            Schnitt, Farbe und Styling für Damen, Herren und Kinder – mit Ruhe, Präzision und einem
            Auge für das, was wirklich zu Ihnen passt.
          </p>
          <div className="hero__actions hero__fade">
            <Button href="#termin" cursor="Buchen">
              Termin anfragen
            </Button>
            <Button href="#salon" variant="ghost" arrow={false}>
              Entdecke unseren Salon
            </Button>
          </div>
          <a href="#salon" className="hero__scroll hero__fade" aria-label="Weiter nach unten scrollen">
            <span>Scroll</span>
            <i />
          </a>
        </div>
      </div>
    </section>
  )
}
