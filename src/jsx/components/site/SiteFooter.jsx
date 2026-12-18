import { Link } from "react-router-dom";

const socials = [
  "fa-facebook-f",
  "fa-twitter",
  "fa-instagram",
  "fa-linkedin-in",
];

export default function SiteFooter() {
  return (
    <>
      <div className="container-fluid footer bg-dark py-5">
        <div className="container py-5">
          <div className="row g-5 mb-5 align-items-center">
            <div className="col-lg-7">
              <div className="position-relative mx-auto">
                <input
                  className="form-control w-100 py-3 ps-4 pe-5"
                  type="text"
                  placeholder="Email pour s'abonner"
                />
                <button
                  type="button"
                  className="btn btn-primary position-absolute top-0 end-0 py-2 px-4 mt-2 me-2"
                >
                  S'abonner
                </button>
              </div>
            </div>
            <div className="col-lg-5">
              <div className="d-flex align-items-center justify-content-center justify-content-lg-end">
                {socials.map((s, i) => (
                  <a
                    key={s}
                    className={
                      "btn btn-light btn-md-square " +
                      (i === socials.length - 1 ? "me-0" : "me-3")
                    }
                    href="#"
                  >
                    <i className={"fab " + s} />
                  </a>
                ))}
              </div>
            </div>
          </div>

          <div className="row g-5">
            <div className="col-md-6 col-lg-6 col-xl-3">
              <div className="footer-item d-flex flex-column">
                <div className="footer-item">
                  <h3 className="text-white mb-4">
                    <i className="fas fa-bolt text-primary me-3" />
                    Tixia
                  </h3>
                  <p className="mb-3">
                    La plateforme dédiée à l'organisation et au suivi de vos
                    tournois.
                  </p>
                </div>
              </div>
            </div>

            <div className="col-md-6 col-lg-6 col-xl-3">
              <div className="footer-item d-flex flex-column">
                <h4 className="text-white mb-4">Liens rapides</h4>
                <Link to="/">Accueil</Link>*{" "}
                <Link to="/evenements">Événements</Link>
                <Link to="/public-matchs">Matchs</Link>
                <Link to="/equipes">Équipes</Link>
                <Link to="/contact">Contact</Link>
              </div>
            </div>

            <div className="col-md-6 col-lg-6 col-xl-3">
              <div className="footer-item d-flex flex-column">
                <h4 className="text-white mb-4">Fonctionnalités</h4>
                <Link to="/public-matchs">Gestion des matchs</Link>
                <Link to="/public-matchs">Suivi en direct</Link>
                <Link to="/public-matchs">Classements</Link>
                <Link to="/public-matchs">Statistiques</Link>
                <Link to="/public-matchs">Résultats</Link>
              </div>
            </div>

            <div className="col-md-6 col-lg-6 col-xl-3">
              <div className="footer-item d-flex flex-column">
                <h4 className="text-white mb-4">Contact</h4>
                <a href="#">
                  <i className="fa fa-map-marker-alt text-primary me-2" /> Bénin
                </a>
                <a href="mailto:contact@tixia.com">
                  <i className="fas fa-envelope text-primary me-2" />{" "}
                  contact@tixia.com
                </a>
                <a href="tel:+22900000000">
                  <i className="fas fa-phone text-primary me-2" /> +229 00000000
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container-fluid copyright py-4">
        <div className="container">
          <div className="row g-4 align-items-center">
            <div className="col-md-6 text-center text-md-start mb-md-0">
              <span className="text-body">
                <a href="#" className="border-bottom text-white">
                  <i className="fas fa-copyright text-light me-2" />
                  Tixia
                </a>
                , Tous droits réservés.
              </span>
            </div>
            <div className="col-md-6 text-center text-md-end text-body">
              Designed By{" "}
              <a
                className="border-bottom text-white"
                href="https://htmlcodex.com"
                target="_blank"
                rel="noreferrer"
              >
                HTML Codex
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
