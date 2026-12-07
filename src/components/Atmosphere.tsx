import { useRef } from "react";
import { useI18n } from "../i18n";
import { gsap } from "../lib/motion";
import { Lines, Picture, useGsap } from "./ui";
import "./Atmosphere.css";

/** The piazza photo, shown whole, with the copy beside it instead of on top. */
export default function Atmosphere() {
  const { t } = useI18n();
  const root = useRef<HTMLElement>(null);

  useGsap(root, ({ reduced, q }) => {
    if (reduced) return;
    const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top 70%", once: true } });
    tl.fromTo(
      q(".atmo__frame")[0],
      { clipPath: "inset(100% 0% 0% 0%)" },
      { clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, ease: "expo.inOut", clearProps: "clipPath" },
    )
      .from(q(".atmo__word"), { yPercent: 40, opacity: 0, duration: 1.4, ease: "expo.out" }, "-=1.1")
      .from(q(".atmo__copy .line-mask > span"), { yPercent: 110, stagger: 0.08, duration: 1.2, ease: "expo.out" }, "-=1.1")
      .from(q(".atmo__reveal"), { opacity: 0, y: 20, stagger: 0.08, duration: 1, ease: "expo.out" }, "-=0.9");
    gsap.to(q(".atmo__word"), {
      xPercent: -12,
      ease: "none",
      scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true },
    });
  });

  return (
    <section className="atmo theme-dark" ref={root} aria-labelledby="atmo-title">
      <p className="atmo__word display" aria-hidden="true">
        L’atmosfera <em>di casa</em>
      </p>
      <div className="atmo__grid container">
        <div className="atmo__frame">
          <Picture
            name="cheesecake-piazza"
            alt={t("Käsekuchen auf einer Etagere, im Hintergrund das Bild einer italienischen Piazza")}
            sizes="(min-width: 900px) 46vw, 92vw"
          />
        </div>
        <div className="atmo__copy">
          <p className="label label--gold atmo__reveal">L’Atmosfera</p>
          <h2 id="atmo-title" className="h2">
            <Lines lines={[t("Ein Stück Piazza,"), <em key="m">{t("mitten in Leverkusen.")}</em>]} />
          </h2>
          <p className="atmo__text atmo__reveal">
            {t("Ein Espresso am Morgen, ein langer Abend mit Freunden — Casa Ducale in den Luminaden am Wiesdorfer Platz ist ein Ort zum Ankommen.")}
          </p>
        </div>
      </div>
    </section>
  );
}
