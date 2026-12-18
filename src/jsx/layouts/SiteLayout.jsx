import { Outlet } from "react-router-dom";
import useStyles from "../hooks/useStyles";
import SiteHeader from "../components/site/SiteHeader";
import SiteFooter from "../components/site/SiteFooter";
import BackToTop from "../components/site/BackToTop";

export default function SiteLayout() {
  useStyles([
    "https://fonts.googleapis.com/css2?family=Inter:wght@100..900&family=Jost:wght@100..900&display=swap",
    "/template-public/lib/animate/animate.min.css",
    "/template-public/css/bootstrap.min.css",
    "/template-public/css/template.css",
    "/template-public/css/site-custom.css",
  ]);

  return (
    <>
      <SiteHeader />
      <Outlet />
      <SiteFooter />
      <BackToTop />
    </>
  );
}