import { Link } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import "swiper/css";

/*
  shape: "top"    -> forme du haut (hero-shape-1) ; shapeOffset = position depuis la GAUCHE (template : 54%)
  shape: "bottom" -> forme du bas  (hero-shape-2) ; shapeOffset = position depuis la DROITE (template : -43%)
  shapeSize       -> hauteur visible de la forme, en % du bandeau (template : 50)
*/
const slides = [
  {
    id: 1,
    image: "/template-public/img/hero-1.jpg", // le stade
    size: "cover",
    position: "center bottom",
    shape: "bottom",
    shapeOffset: "-45%",
    shapeSize: 62,
    subtitle: "Vivez la compétition",
    title: "Le tournoi commence ici",
    text: "Suivez les compétitions en direct, découvrez les équipes et vibrez au rythme des événements.",
  },
  {
    id: 2,
    image: "/template-public/img/hero-2.jpg", // les danseurs
    shape: "top",
    shapeOffset: "54%",
    shapeSize: 50,
    subtitle: "Organisez vos événements",
    title: "La plateforme des passionnés",
    text: "Sport, danse, chant, e-sport : créez vos événements, gérez vos participants et suivez les résultats en temps réel.",
  },
];

// Calcule la hauteur et le décalage de la forme pour garder le même profil de diagonale
function shapeStyle(s) {
  const size = s.shapeSize || 50;
  const h = 2 * size - 50;
  const isTop = s.shape === "top";

  return {
    height: `${h}%`,
    transform: `translateY(${((isTop ? -1 : 1) * 2500) / h}%) skew(${isTop ? -26 : -25}deg, 0deg)`,
    ...(isTop ? { left: s.shapeOffset } : { right: s.shapeOffset }),
  };
}

export default function Hero() {
  return (
    <div className="header-carousel overflow-hidden">
      <Swiper
        modules={[Autoplay]}
        slidesPerView={1}
        loop
        speed={1000}
        autoplay={{ delay: 5000, disableOnInteraction: false }}
      >
        {slides.map((s) => (
          <SwiperSlide key={s.id}>
            {({ isActive }) => (
              <div
                className="header-carousel-item hero-section hero-photo"
                style={{
                  backgroundImage: `url(${s.image})`,
                  ...(s.size && { backgroundSize: s.size }),
                  ...(s.position && { backgroundPosition: s.position }),
                }}
              >
                <div className="hero-overlay" />

                <div
                  className={s.shape === "top" ? "hero-shape-1" : "hero-shape-2"}
                  style={shapeStyle(s)}
                />

                <div className="carousel-caption">
                  <div className="container">
                    <div className="row g-4 align-items-center">
                      <div
                        className={
                          "col-lg-7" + (isActive ? " animated fadeInLeft" : "")
                        }
                      >
                        <div className="text-sm-center text-md-start">
                          <h4 className="text-white text-uppercase fw-bold mb-4">
                            {s.subtitle}
                          </h4>
                          <h1 className="display-2 text-white mb-4">{s.title}</h1>
                          <p className="mb-5 fs-5 text-white">{s.text}</p>
                          <div className="d-flex justify-content-center justify-content-md-start flex-shrink-0 mb-4">
                            <Link
                              to="/public-matchs"
                              className="btn btn-light py-3 px-4 px-md-5 me-2"
                            >
                              <i className="fas fa-play-circle me-2" /> Voir les matchs
                            </Link>
                            <Link
                              to="/page-register"
                              className="btn btn-primary py-3 px-4 px-md-5 ms-2"
                            >
                              S'inscrire
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}