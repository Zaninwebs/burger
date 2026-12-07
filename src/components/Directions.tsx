import { useRef, useState } from "react";
import { business, fullAddress } from "../data/content";
import { useI18n } from "../i18n";
import { gsap } from "../lib/motion";
import Emblem from "./Emblem";
import { Lines, useGsap } from "./ui";
import "./Directions.css";

type Mode = { key: "driving" | "transit" | "walking" | "bicycling"; label: string; hint: string; icon: React.ReactNode };

const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" } as const;

/** Google Maps route from the guest's own location to the restaurant. */
const routeUrl = (mode: Mode["key"]) =>
  `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`Casa Ducale, ${fullAddress}`)}&travelmode=${mode}`;

/**
 * "So kommen Sie zu uns": an illustrated route that draws itself while
 * scrolling and ends at the golden lily, plus one-tap directions for every
 * way of travelling. The drawing is a sketch, not a map; the buttons open
 * the real route in Google Maps.
 */
export default function Directions() {
  const { t } = useI18n();
  const root = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);

  const modes: Mode[] = [
    {
      key: "driving",
      label: t("Mit dem Auto"),
      hint: t("Route mit dem Auto planen"),
      icon: (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path {...stroke} d="M5 16V11l2-5h10l2 5v5M3 16h18v2H3zM5 11h14" />
          <circle {...stroke} cx="7.5" cy="13.5" r="1" />
          <circle {...stroke} cx="16.5" cy="13.5" r="1" />
        </svg>
      ),
    },
    {
      key: "transit",
      label: t("Mit Bus & Bahn"),
      hint: t("Verbindung mit Bus und Bahn suchen"),
      icon: (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect {...stroke} x="5" y="3" width="14" height="14" rx="1" />
          <path {...stroke} d="M5 10h14M8 21l2-4M16 21l-2-4" />
          <circle {...stroke} cx="9" cy="13.5" r="0.8" />
          <circle {...stroke} cx="15" cy="13.5" r="0.8" />
        </svg>
      ),
    },
    {
      key: "walking",
      label: t("Zu Fuß"),
      hint: t("Fußweg anzeigen"),
      icon: (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle {...stroke} cx="13" cy="4.5" r="1.8" />
          <path {...stroke} d="M10 21l2-6-2-3 1-4 3 2 3 1M12 15l3 6M11 8l-3 3" />
        </svg>
      ),
    },
    {
      key: "bicycling",
      label: t("Mit dem Fahrrad"),
      hint: t("Route mit dem Fahrrad planen"),
      icon: (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle {...stroke} cx="6" cy="16" r="3.5" />
          <circle {...stroke} cx="18" cy="16" r="3.5" />
          <path {...stroke} d="M6 16l4-7h5l3 7M10 9l3 7M14 6h2" />
        </svg>
      ),
    },
  ];

  useGsap(root, ({ reduced, q }) => {
    const route = q(".route__path")[0] as unknown as SVGPathElement | undefined;
    if (reduced || !route) return;
    const len = route.getTotalLength();
    const walker = q(".route__walker")[0];
    gsap.set(route, { strokeDasharray: len });
    // the route draws itself while the section scrolls into view; a dot travels along it
    gsap.fromTo(
      route,
      { strokeDashoffset: len },
      {
        strokeDashoffset: 0,
        ease: "none",
        scrollTrigger: { trigger: q(".route")[0], start: "top 80%", end: "bottom 55%", scrub: 0.6 },
        onUpdate() {
          const p = route.getPointAtLength(len * this.progress());
          walker?.setAttribute("transform", `translate(${p.x} ${p.y})`);
        },
      },
    );
    gsap.from(q(".route__dest"), {
      scale: 0.4,
      opacity: 0,
      transformOrigin: "50% 100%",
      duration: 1.2,
      ease: "back.out(1.8)",
      scrollTrigger: { trigger: q(".route")[0], start: "bottom 60%", once: true },
    });
    gsap.from(q(".directions__title .line-mask > span"), {
      yPercent: 110,
      stagger: 0.08,
      duration: 1.3,
      ease: "expo.out",
      scrollTrigger: { trigger: root.current, start: "top 75%", once: true },
    });
    gsap.from(q(".way"), {
      opacity: 0,
      y: 30,
      stagger: 0.08,
      duration: 1.1,
      ease: "expo.out",
      scrollTrigger: { trigger: q(".directions__ways")[0], start: "top 85%", once: true },
    });
  });

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`Casa Ducale, ${fullAddress}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      /* clipboard blocked: the address stays visible to copy by hand */
    }
  };

  return (
    <section id="anfahrt" ref={root} className="directions" aria-labelledby="directions-title">
      <div className="container directions__grid">
        <div className="directions__head">
          <p className="label eyebrow label--gold">Il Cammino</p>
          <h2 id="directions-title" className="h2 directions__title">
            <Lines lines={[t("So kommen Sie"), <em key="z">{t("zu uns.")}</em>]} />
          </h2>
          <p className="directions__lead">
            {t("Mitten in Wiesdorf, in den Luminaden am Wiesdorfer Platz. Wählen Sie, wie Sie kommen — die Route startet direkt bei Ihnen.")}
          </p>
        </div>

        {/* illustrated route: a sketch of the way, not a map */}
        <figure className="route" aria-hidden="true">
          <svg viewBox="0 0 600 420" className="route__svg">
            <g className="route__streets">
              <path d="M0 330 L600 250" />
              <path d="M0 120 L600 70" />
              <path d="M120 0 L170 420" />
              <path d="M330 0 L370 420" />
              <path d="M500 0 L520 420" />
              <path d="M0 220 Q 300 190 600 160" />
            </g>
            <rect className="route__square" x="392" y="96" width="96" height="72" transform="rotate(-6 440 132)" />
            <path className="route__path" d="M60 380 C 120 330, 150 300, 160 250 S 220 190, 300 200 S 360 120, 440 128" />
            <g className="route__start" transform="translate(60 380)">
              <circle r="9" />
              <circle r="18" className="route__ripple" />
            </g>
            <g className="route__walker" transform="translate(60 380)">
              <circle r="5" />
            </g>
          </svg>
          <span className="route__you label">{t("Sie")}</span>
          <div className="route__dest">
            <span className="route__pin">
              <Emblem className="route__lily" title="" sizes="40px" />
            </span>
            <span className="route__label">
              <strong>Casa Ducale</strong>
              <span>{t("in den Luminaden")}</span>
            </span>
          </div>
        </figure>

        <div className="directions__side">
          <ul className="directions__ways">
            {modes.map((m) => (
              <li key={m.key} className="way">
                <a href={routeUrl(m.key)} target="_blank" rel="noopener noreferrer" aria-label={m.hint} data-cursor="Route">
                  <span className="way__icon">{m.icon}</span>
                  <span className="way__label">{m.label}</span>
                  <span className="way__arrow" aria-hidden="true">
                    ↗
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <div className="directions__address">
            <p>
              <strong>Casa Ducale</strong>
              <br />
              {business.street}
              <br />
              {business.postalCode} {business.city}-{business.district}
            </p>
            <button type="button" className="directions__copy" onClick={copy} aria-live="polite">
              {copied ? t("Adresse kopiert ✓") : t("Adresse kopieren")}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
