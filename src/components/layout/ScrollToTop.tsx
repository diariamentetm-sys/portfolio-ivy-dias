import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import {
  jumpScrollInstant,
  peekHomeOriginReturn,
} from "../../v2/motion/homeOriginReturn";

export function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (peekHomeOriginReturn()) {
      jumpScrollInstant(0);
      return;
    }

    if (hash) {
      const id = decodeURIComponent(hash.slice(1));
      let cancelled = false;
      let userMoved = false;
      const markMoved = () => {
        userMoved = true;
      };
      window.addEventListener("wheel", markMoved, { passive: true });
      window.addEventListener("touchmove", markMoved, { passive: true });

      const scrollToHash = (behavior: ScrollBehavior) => {
        if (cancelled || userMoved) return;
        const target = document.getElementById(id);
        if (target) {
          target.scrollIntoView({ behavior, block: "start" });
          return;
        }
        if (/^\/(pt|en)\/?$/.test(pathname)) return;
        jumpScrollInstant(0);
      };

      const timers = [0, 140, 360, 800].map((delay, index) =>
        window.setTimeout(
          () => scrollToHash(index === 0 ? "smooth" : "auto"),
          delay,
        ),
      );

      return () => {
        cancelled = true;
        timers.forEach((timer) => window.clearTimeout(timer));
        window.removeEventListener("wheel", markMoved);
        window.removeEventListener("touchmove", markMoved);
      };
    }

    jumpScrollInstant(0);
  }, [pathname, hash]);

  return null;
}
