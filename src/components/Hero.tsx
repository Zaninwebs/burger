import { useEffect, useRef, useState } from "react";
import { business } from "../data/content";
import { useI18n } from "../i18n";
import { gsap, prefersReducedMotion, scrollToHash, stopScroll } from "../lib/motion";
import Emblem from "./Emblem";
import { OpenBadge, ScrollMouse } from "./Icons";
import { Button, Lines, useGsap } from "./ui";
import "./Hero.css";
import { site } from "../lib/paths";

const INTRO_SEEN = "cd-intro-seen";

export default function Hero() {
  const { t } = useI18n();
  const root = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [introDone, setIntroDone] = useState(false);
  const [paused, setPaused] = useState(false);

  useGsap(root, ({ reduced, q }) => {
    const intro = q(".intro")[0];
    const header = document.querySelector(".header__bar");
    const seen = sessionStorage.getItem(INTRO_SEEN) === "1";

    const finish = () => {
      setIntroDone(true);
      stopScroll(false);
      document.documentElement.classList.add("intro-done");
      try {
        sessionStorage.setItem(INTRO_SEEN, "1");
      } catch {
        /* private mode */
      }
    };

    if (reduced) {
      gsap.set(intro, { display: "none" });
      finish();
      return;
    }

    // ---------------------------------------------------------- entrance
    stopScroll(true);
    const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
    const lily = q(".intro__lily")[0];

    if (!seen) {
      // the lily rises out of a mask, then a gold glint passes over it
      tl.fromTo(
        lily,
        { clipPath: "inset(100% 0% 0% 0%)", scale: 0.86, y: 24 },
        { clipPath: "inset(0% 0% 0% 0%)", scale: 1, y: 0, duration: 1, ease: "expo.out" },
      )
        .fromTo(q(".intro__glint"), { xPercent: -140 }, { xPercent: 140, duration: 0.9, ease: "power2.inOut" }, "-=0.55")
        .from(q(".intro__word .line-mask > span"), { yPercent: 110, duration: 0.7 }, "-=0.6")
        .from(q(".intro__sub"), { opacity: 0, y: 10, duration: 0.5 }, "<0.2");
    } else {
      tl.from(q(".intro__mark"), { opacity: 0, scale: 0.94, duration: 0.45 });
    }

    // impatient visitors: any input fast-forwards the intro
    const skip = () => tl.progress() < 0.95 && tl.timeScale(3.5);
    const skipEvents = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
    skipEvents.forEach((ev) => window.addEventListener(ev, skip, { once: true, passive: true }));
    tl.eventCallback("onComplete", () => skipEvents.forEach((ev) => window.removeEventListener(ev, skip)));

    // the video window opens upwards as a clean rectangle and settles at its full frame
    tl.to(intro, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.95, ease: "expo.inOut" })
      .addLabel("revealed")
      .fromTo(q(".hero__frame"), { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, clearProps: "clipPath" }, "-=0.55")
      .from(q(".hero__video"), { scale: 1.18, duration: 2, clearProps: "transform" }, "<")
      .from(q(".hero__outline"), { opacity: 0, scale: 0.96, duration: 1.4 }, "<0.3")
      .from(q(".hero__title .line-mask > span"), { yPercent: 110, duration: 1.2, stagger: 0.08 }, "<-0.2")
      .from(q(".hero__reveal"), { opacity: 0, y: 24, duration: 1, stagger: 0.07 }, "<0.3")
      .from(header, { opacity: 0, y: -16, duration: 0.9, clearProps: "opacity,transform" }, "<0.1")
      // hand scrolling back as soon as the hero is on screen
      .add(finish, "revealed");
  });

  // Pause the video off-screen (battery) and honour the pause button.
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (prefersReducedMotion()) {
      v.pause();
      setPaused(true);
      return;
    }
    const onPlay = () => setPaused(false);
    const onPause = () => setPaused(!!v.dataset.userPaused);
    v.addEventListener("play", onPlay);
    v.addEventListener("pause", onPause);
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !v.dataset.userPaused) v.play().catch(() => {});
      else v.pause();
    });
    io.observe(v);
    return () => {
      io.disconnect();
      v.removeEventListener("play", onPlay);
      v.removeEventListener("pause", onPause);
    };
  }, []);

  const togglePlay = () => {
    const v = video.current;
    if (!v) return;
    if (v.paused) {
      delete v.dataset.userPaused;
      v.play().catch(() => {});
      setPaused(false);
    } else {
      v.dataset.userPaused = "1";
      v.pause();
      setPaused(true);
    }
  };

  return (
    <section id="top" ref={root} className="hero theme-dark" aria-labelledby="hero-title">
      <div className="intro" aria-hidden="true">
        <div className="intro__mark">
          <span className="intro__lily-wrap">
            <Emblem className="intro__lily" title="" sizes="120px" priority />
            <span className="intro__glint" aria-hidden="true" />
          </span>
          <p className="intro__word">
            <Lines lines={["Casa Ducale"]} />
          </p>
          <p className="intro__sub label">Cucina Italiana</p>
        </div>
      </div>

      <div className="hero__inner container">
        <div className="hero__content">
          <p className="label label--gold hero__reveal hero__kicker">
            Ristorante · Café — {business.city}-{business.district}
          </p>
          <h1 id="hero-title" className="hero__title display">
            <Lines lines={["Casa", <em key="d">Ducale</em>]} />
          </h1>
          <p className="hero__tagline label hero__reveal">Cucina Italiana</p>
          <p className="hero__text hero__reveal">
            {t("Italienisches Lebensgefühl und herzliche Gastfreundschaft. Vom Frühstück bis zum Abendessen — mitten in Wiesdorf.")}
          </p>
          <div className="hero__ctas hero__reveal">
            <Button href="#reservieren" variant="gold" cursor="Reserve">
              {t("Tisch reservieren")}
            </Button>
            <Button href="#restaurant" variant="ghost" className="on-dark" arrow={false}>
              {t("Entdecke Casa Ducale")}
            </Button>
          </div>
          <OpenBadge className="hero__reveal hero__status" />
        </div>

        {/* the video keeps its own frame: full picture, no text on top */}
        <figure className="hero__media">
          <span className="hero__outline" aria-hidden="true" />
          <div className="hero__frame">
            <video
              ref={video}
              className="hero__video"
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              width={1080}
              height={1920}
              poster={site("media/video/hero-poster.webp")}
              aria-hidden="true"
            >
              <source src={site("media/video/hero.webm")} type="video/webm" />
              <source src={site("media/video/hero.mp4")} type="video/mp4" />
            </video>
          </div>
          <figcaption className="hero__caption hero__reveal">
            <span>
              <span className="label label--gold">La Cucina</span>
              <span className="hero__caption-text serif">
                {t("Direkt aus")} <em>{t("unserer Küche.")}</em>
              </span>
            </span>
            <button className="hero__play label" type="button" onClick={togglePlay} aria-pressed={paused}>
              {paused ? t("Video abspielen") : t("Video pausieren")}
            </button>
          </figcaption>
        </figure>
      </div>

      <a
        className="hero__scroll hero__reveal"
        href="#restaurant"
        aria-label={t("Nach unten scrollen")}
        aria-hidden={!introDone}
        onClick={(e) => {
          e.preventDefault();
          scrollToHash("#restaurant");
        }}
      >
        <ScrollMouse />
      </a>
    </section>
  );
}
