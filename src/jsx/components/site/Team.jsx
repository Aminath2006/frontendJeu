const members = [
  { img: "team-1.jpg", name: "Nom Prénom", role: "Développeur" },
  { img: "team-2.jpg", name: "Nom Prénom", role: "Designer" },
  { img: "team-3.jpg", name: "Nom Prénom", role: "Chef de projet" },
  { img: "team-4.jpg", name: "Nom Prénom", role: "Commercial" },
];

const socials = ["fa-facebook-f", "fa-twitter", "fa-instagram", "fa-linkedin-in"];

export default function Team() {
  return (
    <div className="container-fluid team py-5">
      <div className="container py-5">
        <div
          className="d-flex flex-column mx-auto text-center mb-5"
          style={{ maxWidth: 800 }}
        >
          <h4 className="text-primary">Notre équipe</h4>
          <h1 className="display-4 mb-4">Les créateurs de Tixia</h1>
          <p className="mb-0">
            Une équipe passionnée par le sport et la technologie.
          </p>
        </div>

        <div className="row g-4">
          {members.map((m, i) => (
            <div className="col-md-6 col-lg-3" key={i}>
              <div className="team-item">
                <div className="team-img">
                  <img
                    src={"/template-public/img/" + m.img}
                    className="img-fluid w-100"
                    alt=""
                  />
                  <div className="team-icon">
                    {socials.map((s) => (
                      <a key={s} className="btn btn-square btn-primary mb-2" href="#">
                        <i className={"fab " + s} />
                      </a>
                    ))}
                  </div>
                </div>
                <div className="team-content bg-light text-center p-4">
                  <h4>{m.name}</h4>
                  <p className="mb-0">{m.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}