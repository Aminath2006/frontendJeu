import { Outlet } from "react-router-dom";
import bootstrapCss from "bootstrap/dist/css/bootstrap.min.css?inline";
import indexCss from "../index.css?inline";
import chartCss from "../chart.css?inline";
import adminCss from "../../assets/css/style.css?inline";
import registerCss from "../pages/register.css?inline";
import useInlineStyle from "../hooks/useInlineStyle";

export default function AdminStyles() {
  useInlineStyle([bootstrapCss, indexCss, chartCss, adminCss, registerCss]);
  return <Outlet />;
}
