import { useState } from "react";
import { Link } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";

const tabs = [
  {
    label: "Événements",
    items: [
      {
        img: "commercial-1.jpg",
        title: "Créez vos événements",
        text: "Organisez facilement vos tournois, définissez les étapes, les jeux et les équipes.",
        link: "/page-register",
      },
      {
        img: "commercial-2.jpg",
        title: "Gérez les équipes",
        text: "Ajoutez vos équipes, leurs joueurs et suivez leur progression.",
        link: "/page-register",
      },
    ],
  },
  {
    label: "Équipes",
    items: [
      {
        img: "residential-1.jpg",
        title: "Inscriptions simplifiées",
        text: "Inscrivez vos équipes en ligne et suivez leur validation.",
      },
    ],
  },
  {
    label: "Matchs",
    items: [
      {
        img: "industrial-1.jpg",
        title: "Suivi des matchs en direct",
        text: "Consultez les matchs, les scores et les résultats en temps réel.",
      },
    ],
  },
];

export default function Services() {
  const [active, setActive] = useState(0);

  return (
    <div className="container-fluid service py-5">
      <div className="container py-5">
        <div
          className="d-flex flex-column mx-auto text-center mb-5"
          style={{ maxWidth: 800 }}
        >
          <h4 className="text-primary">Nos fonctionnalités</h4>
          <h1 className="display-4 mb-4">Tout ce qu'il faut pour vos tournois</h1>
          <p className="mb-0">
            Découvrez les outils conçus pour vous aider à organiser et suivre
            vos compétitions.
          </p>
        </div>

        <div className="row g-5 align-items-center">
          <div className="col-lg-3">
            <ul className="nav">
              {tabs.map((t, i) => (
                <li
                  key={t.label}
                  className={
                    "nav-item me-lg-0 " +
                    (i === tabs.length - 1 ? "mb-4 mb-lg-0" : "mb-4")
                  }
                >
                  <a
                    href="#"
                    className={"py-3 px-5" + (active === i ? " active" : "")}
                    onClick={(e) => {
                      e.preventDefault();
                      setActive(i);
                    }}
                  >
                    <span>{t.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="col-lg-9">
            <div className="tab-content">
              <div className="tab-pane fade show p-0 active">
                <Swiper
                  key={active}
                  className="service-carousel"
                  slidesPerView={1}
                  spaceBetween={24}
                  breakpoints={{ 768: { slidesPerView: 2 } }}
                >
                  {tabs[active].items.map((item) => (
                    <SwiperSlide key={item.title}>
                      <div className="service-item">
                        <img
                          src={"/template-public/img/" + item.img}
                          className="img-fluid w-100"
                          alt=""
                        />
                        <div className="border border-top-0 p-4">
                          <h4 className="mb-3">{item.title}</h4>
                          <p className="mb-4">{item.text}</p>
                          {item.link && (
                            <Link className="btn btn-primary py-2 px-4" to={item.link}>
                              En savoir plus
                            </Link>
                          )}
                        </div>
                      </div>
                    </SwiperSlide>
                  ))}
                </Swiper>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}