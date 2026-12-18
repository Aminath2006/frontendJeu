import { useEffect, useState } from "react";
import axiosInstance from "../../../services/axiosConfig";
import PageBanner from "../../components/site/PageBanner";
const statutBadge = {
  terminee: { cls: "bg-success", label: "Terminée" },
  en_cours: { cls: "bg-warning text-dark", label: "En cours" },
};

export default function Matchs() {
  const [battles, setBattles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchBattles = async () => {
      try {
        const response = await axiosInstance.get("/public/battles?per_page=50");
        setBattles(response.data.data || []);
      } catch (err) {
        console.error(err);
        setError("Impossible de charger les matchs pour le moment.");
      } finally {
        setLoading(false);
      }
    };
    fetchBattles();
  }, []);

  return (
    <>
      <PageBanner subtitle="Matchs" title="Tous les matchs" />
        <div className="container text-center py-4">
          <h4 className="text-primary">Matchs</h4>
          <h1 className="display-5 mb-0">Tous les matchs</h1>
        </div>
      

      <div className="container py-5">
        {loading && <p className="text-center">Chargement...</p>}
        {error && <p className="text-center text-danger">{error}</p>}

        <div className="row">
          {battles.map((battle) => {
            const statut = statutBadge[battle.statut] || {
              cls: "bg-secondary",
              label: battle.statut,
            };

            return (
              <div className="col-md-6 col-lg-4 mb-4" key={battle.id}>
                <div className="card h-100 shadow-sm border-0">
                  <div className="card-body">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <span
                        className={
                          "badge rounded-pill " +
                          (battle.type === "equipe"
                            ? "bg-info text-dark"
                            : "bg-primary")
                        }
                      >
                        {battle.type === "equipe" ? "Par équipe" : "Individuelle"}
                      </span>
                      <span className={"badge rounded-pill " + statut.cls}>
                        {statut.label}
                      </span>
                    </div>

                    <h5 className="mb-3 text-center fw-bold">
                      {battle.type === "equipe" ? (
                        <>
                          {battle.equipe_1?.nom || "Équipe 1"}
                          <span className="mx-2 text-muted">VS</span>
                          {battle.equipe_2?.nom || "Équipe 2"}
                        </>
                      ) : (
                        <>
                          {battle.joueur_1?.nom} {battle.joueur_1?.prenom}
                          <span className="mx-2 text-muted">VS</span>
                          {battle.joueur_2?.nom} {battle.joueur_2?.prenom}
                        </>
                      )}
                    </h5>

                    <p className="text-muted small mb-1">
                      <i className="fas fa-gamepad me-2 text-primary" />
                      {battle.jeu?.nom || "Jeu inconnu"}
                    </p>
                    {battle.etape && (
                      <p className="text-muted small mb-1">
                        <i className="fas fa-flag me-2 text-primary" />
                        {battle.etape.nom}
                      </p>
                    )}
                    {battle.date_battle && (
                      <p className="text-muted small mb-0">
                        <i className="fas fa-calendar me-2 text-primary" />
                        {new Date(battle.date_battle).toLocaleDateString("fr-FR")}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {!loading && !error && battles.length === 0 && (
          <p className="text-center">Aucun match disponible pour le moment.</p>
        )}
      </div>
    </>
  );
}