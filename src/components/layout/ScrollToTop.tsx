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
      const id = hash.slice(1);
      const frame = window.requestAnimationFrame(() => {
        const target = document.getElementById(id);
        if (target) {
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        } else if (/^\/(pt|en)\/?$/.test(pathname)) {
          return;
        } else {
          jumpScrollInstant(0);
        }
      });
      return () => window.cancelAnimationFrame(frame);
    }

    jumpScrollInstant(0);
  }, [pathname, hash]);

  return null;
}
