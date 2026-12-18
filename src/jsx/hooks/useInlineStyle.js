import { useLayoutEffect } from "react";

export default function useInlineStyle(cssList) {
  useLayoutEffect(() => {
    const list = Array.isArray(cssList) ? cssList : [cssList];
    const styles = list.map((css) => {
      const style = document.createElement("style");
      style.textContent = css;
      document.head.appendChild(style);
      return style;
    });
    return () => styles.forEach((s) => s.remove());
  }, []);
}