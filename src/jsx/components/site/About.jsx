import { Link } from "react-router-dom";

const features = [
  { icon: "fa-bolt", label: "Gestion des matchs" },
  { icon: "fa-broadcast-tower", label: "Suivi en direct" },
];

const checks = [
  "Créez vos événements en quelques clics.",
  "Gérez les équipes et les joueurs.",
  "Suivez les scores en temps réel.",
];

export default function About() {
  return (
    <div className="container-fluid about bg-light py-5">
      <div className="container py-5">
        <div className="row g-5">
          <div className="col-lg-7">
            <div className="h-100">
              <h4 className="text-primary">À propos</h4>
              <h1 className="display-4 mb-4">
                Organisez et suivez vos tournois en toute simplicité
              </h1>

              <div className="row g-4 mb-4">
                {features.map((f) => (
                  <div className="col-md-6" key={f.label}>
                    <Link to="/public-matchs" className="d-flex">
                      <span className={"fas " + f.icon + " fa-3x me-3"} />
                      <h4 className="mb-0">{f.label}</h4>
                    </Link>
                  </div>
                ))}
              </div>

              <p className="mb-4">
                Notre plateforme vous permet de créer, gérer et suivre vos
                tournois facilement, avec un espace dédié pour les
                organisateurs et les équipes.
              </p>

              <div className="text-dark mb-4">
                {checks.map((c) => (
                  <p className="fs-5" key={c}>
                    <span className="fa fa-check text-primary me-2" /> {c}
                  </p>
                ))}
              </div>

              <Link className="btn btn-primary py-3 px-4 px-md-5 ms-2" to="/page-register">
                Nous rejoindre
              </Link>
            </div>
          </div>

          <div className="col-lg-5">
            <div className="position-relative h-100">
              <img
                src="/template-public/img/about-1.jpg"
                className="img-fluid w-100 h-100"
                style={{ objectFit: "cover" }}
                alt=""
              />
              <div className="bg-white">
                <div
                  className="position-absolute pt-3 bg-white"
                  style={{ width: "50%", left: 0, bottom: 0 }}
                >
                  <div className="bg-primary p-4">
                    <h4 className="display-2 mb-0">100+</h4>
                    <p className="text-white fs-5 mb-0">tournois organisés</p>
                  </div>
                </div>
                <div
                  className="position-absolute p-3 bg-white pb-0 pe-0"
                  style={{ width: "50%", bottom: 0, right: 0 }}
                >
                  <img
                    src="/template-public/img/about-2.jpg"
                    className="img-fluid"
                    alt=""
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}