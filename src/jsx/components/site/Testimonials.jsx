import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";

const testimonials = [
  {
    img: "testimonial-1.jpg",
    name: "Nom Prénom",
    role: "Organisateur",
    text: "Une plateforme simple et efficace pour gérer mes tournois.",
  },
  {
    img: "testimonial-2.jpg",
    name: "Nom Prénom",
    role: "Capitaine d'équipe",
    text: "Très pratique pour suivre nos matchs et nos résultats.",
  },
  {
    img: "testimonial-3.jpg",
    name: "Nom Prénom",
    role: "Joueur",
    text: "J'adore pouvoir consulter les matchs en direct.",
  },
];

export default function Testimonials() {
  return (
    <div className="container-fluid testimonial bg-dark py-5">
      <div className="container py-5">
        <div className="row g-5">
          <div className="col-lg-6 col-xl-5">
            <h4 className="text-primary">Témoignages</h4>
            <h1 className="display-4 text-white mb-4">
              Ce que disent nos utilisateurs
            </h1>
            <p className="mb-4">
              Découvrez les retours des organisateurs et des équipes qui
              utilisent notre plateforme.
            </p>
            <a className="btn btn-light py-3 px-5" href="#">
              Voir tous les avis
            </a>
          </div>

          <div className="col-lg-6 col-xl-7">
            <Swiper
              className="testimonial-carousel"
              modules={[Autoplay, Pagination]}
              slidesPerView={1}
              loop
              speed={800}
              autoplay={{ delay: 4000, disableOnInteraction: false }}
              pagination={{ clickable: true }}
              style={{ paddingBottom: 45, "--swiper-theme-color": "#222fb9" }}
            >
              {testimonials.map((t) => (
                <SwiperSlide key={t.img}>
                  <div className="testimonial-item">
                    <div className="testimonial-quote">
                      <i className="fa fa-quote-right fa-2x" />
                    </div>
                    <div className="testimonial-inner p-4">
                      <img
                        src={"/template-public/img/" + t.img}
                        className="img-fluid"
                        alt=""
                      />
                      <div className="ms-4">
                        <h4>{t.name}</h4>
                        <p>{t.role}</p>
                        <div className="d-flex text-primary">
                          {[0, 1, 2, 3, 4].map((n) => (
                            <i
                              key={n}
                              className={"fas fa-star" + (n === 4 ? " text-body" : "")}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="customer-text p-4">
                      <p className="mb-0">{t.text}</p>
                    </div>
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>
          </div>
        </div>
      </div>
    </div>
  );
}