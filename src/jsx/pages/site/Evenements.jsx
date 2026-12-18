import PageBanner from "../../components/site/PageBanner";
import usePublicList from "../../hooks/usePublicList";

const ENDPOINT = "/public/evenements?per_page=50"; // à ajuster si besoin

const formatDate = (d) => (d ? new Date(d).toLocaleDateString("fr-FR") : null);

export default function Evenements() {
  const { items, loading, error } = usePublicList(ENDPOINT);

  return (
    <>
      <PageBanner subtitle="Événements" title="Tous les événements" />

      <div className="container py-5">
        {loading && <p className="text-center">Chargement...</p>}
        {error && <p className="text-center text-danger">{error}</p>}

        <div className="row">
          {items.map((ev) => {
            const debut = formatDate(ev.date_debut);
            const fin = formatDate(ev.date_fin);

            return (
              <div className="col-md-6 col-lg-4 mb-4" key={ev.id}>
                <div className="card h-100 shadow-sm border-0">
                  <div className="card-body">
                    <h5 className="fw-bold mb-3">
                      <i className="fas fa-trophy me-2 text-primary" />
                      {ev.nom}
                    </h5>

                    {ev.description && (
                      <p className="text-muted small mb-3">{ev.description}</p>
                    )}

                    {debut && (
                      <p className="text-muted small mb-1">
                        <i className="fas fa-calendar me-2 text-primary" />
                        {fin && fin !== debut ? `Du ${debut} au ${fin}` : debut}
                      </p>
                    )}
                    {ev.lieu && (
                      <p className="text-muted small mb-0">
                        <i className="fas fa-map-marker-alt me-2 text-primary" />
                        {ev.lieu}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {!loading && !error && items.length === 0 && (
          <p className="text-center">Aucun événement disponible pour le moment.</p>
        )}
      </div>
    </>
  );
}