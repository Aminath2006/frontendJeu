import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import Topbar from "./Topbar";

const HOME = "/";
const linkClass = ({ isActive }) =>
  "nav-item nav-link" + (isActive ? " active" : "");

export default function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <div className="container-fluid header-top">
      <div className="container d-flex align-items-center">
        <div className="d-flex align-items-center h-100">
          <Link to={HOME} className="navbar-brand" style={{ height: 125 }}>
            <h1 className="text-primary mb-0">
              <i className="fas fa-bolt" /> Tixia
            </h1>
          </Link>
        </div>

        <div className="w-100 h-100">
          <Topbar />

          <div className="nav-bar px-0 py-lg-0" style={{ height: 80 }}>
            <nav className="navbar navbar-expand-lg navbar-light d-flex justify-content-lg-end">
              <Link to={HOME} className="navbar-brand-2">
                <h1 className="text-primary mb-0">
                  <i className="fas fa-bolt" /> Tixia
                </h1>
              </Link>

              <button
                className="navbar-toggler"
                type="button"
                onClick={() => setOpen(!open)}
              >
                <span className="fa fa-bars" />
              </button>

              <div className={"collapse navbar-collapse" + (open ? " show" : "")}>
                <div
                  className="navbar-nav mx-0 mx-lg-auto bg-white"
                  onClick={() => setOpen(false)}
                >
                  <NavLink end to={HOME} className={linkClass}>Accueil</NavLink>
                  <NavLink to="/evenements" className={linkClass}>Événements</NavLink>
                  <NavLink to="/public-matchs" className={linkClass}>Matchs</NavLink>
                  <NavLink to="/equipes" className={linkClass}>Équipes</NavLink>
                  <NavLink to="/contact" className={linkClass}>Contact</NavLink>

                  <div className="nav-btn ps-3">
                    <Link to="/login" className="btn btn-primary py-2 px-4 ms-0 ms-lg-3">
                      Connexion
                    </Link>
                  </div>
                </div>
              </div>
            </nav>
          </div>
        </div>
      </div>
    </div>
  );
}