import { useState } from "react";
import PageBanner from "../../components/site/PageBanner";

const EMAIL = "contact@tixia.com";

export default function Contact() {
  const [form, setForm] = useState({ nom: "", email: "", sujet: "", message: "" });

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = (e) => {
    e.preventDefault();
    const subject = form.sujet || "Message depuis le site Tixia";
    const body = `${form.message}\n\n${form.nom}\n${form.email}`;
    window.location.href =
      `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <>
      <PageBanner subtitle="Contact" title="Contactez-nous" />

      <div className="container py-5">
        <div className="row g-5">
          <div className="col-lg-5">
            <h4 className="mb-4">Nos coordonnées</h4>
            <p className="mb-3">
              <i className="fa fa-map-marker-alt text-primary me-3" /> Bénin
            </p>
            <p className="mb-3">
              <i className="fas fa-envelope text-primary me-3" />
              <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            </p>
            <p className="mb-0">
              <i className="fas fa-phone text-primary me-3" />
              <a href="tel:+22900000000">+229 00000000</a>
            </p>
          </div>

          <div className="col-lg-7">
            <form onSubmit={onSubmit}>
              <div className="row g-3">
                <div className="col-md-6">
                  <input
                    className="form-control py-3"
                    name="nom"
                    placeholder="Votre nom"
                    value={form.nom}
                    onChange={onChange}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <input
                    className="form-control py-3"
                    type="email"
                    name="email"
                    placeholder="Votre email"
                    value={form.email}
                    onChange={onChange}
                    required
                  />
                </div>
                <div className="col-12">
                  <input
                    className="form-control py-3"
                    name="sujet"
                    placeholder="Sujet"
                    value={form.sujet}
                    onChange={onChange}
                  />
                </div>
                <div className="col-12">
                  <textarea
                    className="form-control"
                    name="message"
                    rows={6}
                    placeholder="Votre message"
                    value={form.message}
                    onChange={onChange}
                    required
                  />
                </div>
                <div className="col-12">
                  <button type="submit" className="btn btn-primary py-3 px-5">
                    Envoyer
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}