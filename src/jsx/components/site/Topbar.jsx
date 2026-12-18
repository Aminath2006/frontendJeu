import { useState } from "react";

export default function Topbar() {
  const [langOpen, setLangOpen] = useState(false);

  return (
    <div className="topbar px-0 py-2 d-none d-lg-block" style={{ height: 45 }}>
      <div className="row gx-0 align-items-center">
        <div className="col-lg-8 text-center text-lg-center mb-lg-0">
          <div className="d-flex flex-wrap">
            <div className="border-end border-primary pe-3">
              <a href="#" className="text-muted small">
                <i className="fas fa-map-marker-alt text-primary me-2" />
                Localisation
              </a>
            </div>
            <div className="ps-3">
              <a href="mailto:contact@tixia.com" className="text-muted small">
                <i className="fas fa-envelope text-primary me-2" />
                contact@tixia.com
              </a>
            </div>
          </div>
        </div>

        <div className="col-lg-4 text-center text-lg-end">
          <div className="d-flex justify-content-end">
            <div className="d-flex border-end border-primary pe-3">
              <a className="btn p-0 text-primary me-3" href="#"><i className="fab fa-facebook-f" /></a>
              <a className="btn p-0 text-primary me-3" href="#"><i className="fab fa-twitter" /></a>
              <a className="btn p-0 text-primary me-3" href="#"><i className="fab fa-instagram" /></a>
              <a className="btn p-0 text-primary me-0" href="#"><i className="fab fa-linkedin-in" /></a>
            </div>

            <div className={"dropdown ms-3" + (langOpen ? " show" : "")}>
              <a
                href="#"
                className="dropdown-toggle text-white"
                onClick={(e) => {
                  e.preventDefault();
                  setLangOpen(!langOpen);
                }}
              >
                <small className="text-body">
                  <i className="fas fa-globe-europe text-primary me-2" /> Français
                </small>
              </a>
              <div
                className={"dropdown-menu" + (langOpen ? " show" : "")}
                style={{ right: 0, left: "auto" }}
              >
                <a href="#" className="dropdown-item" onClick={(e) => { e.preventDefault(); setLangOpen(false); }}>Français</a>
                <a href="#" className="dropdown-item" onClick={(e) => { e.preventDefault(); setLangOpen(false); }}>English</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}