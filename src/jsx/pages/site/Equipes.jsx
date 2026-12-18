import PageBanner from "../../components/site/PageBanner";
import usePublicList from "../../hooks/usePublicList";

const ENDPOINT = "/public/equipes?per_page=50"; // à ajuster si besoin

export default function Equipes() {
  const { items, loading, error } = usePublicList(ENDPOINT);

  return (
    <>
      <PageBanner subtitle="Équipes" title="Toutes les équipes" />

      <div className="container py-5">
        {loading && <p className="text-center">Chargement...</p>}
        {error && <p className="text-center text-danger">{error}</p>}

        <div className="row">
          {items.map((eq) => (
            <div className="col-md-6 col-lg-3 mb-4" key={eq.id}>
              <div className="card h-100 shadow-sm border-0 text-center">
                <div className="card-body">
                  <div
                    className="bg-primary text-white rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                    style={{ width: 70, height: 70 }}
                  >
                    <i className="fas fa-users fa-lg" />
                  </div>
                  <h5 className="fw-bold mb-2">{eq.nom}</h5>

                  {eq.description && (
                    <p className="text-muted small mb-2">{eq.description}</p>
                  )}
                  {Array.isArray(eq.joueurs) && (
                    <p className="text-muted small mb-0">
                      {eq.joueurs.length} joueur{eq.joueurs.length > 1 ? "s" : ""}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {!loading && !error && items.length === 0 && (
          <p className="text-center">Aucune équipe disponible pour le moment.</p>
        )}
      </div>
    </>
  );
}