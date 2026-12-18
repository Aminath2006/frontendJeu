import { useLayoutEffect } from "react";

export default function useStyles(hrefs) {
  useLayoutEffect(() => {
    const links = hrefs.map((href) => {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = href;
      document.head.appendChild(link);
      return link;
    });
    return () => links.forEach((l) => l.remove());
  }, []);
}