// Dashboard.jsx
import React, { useState, useEffect, useRef } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  CardBody,
  CardTitle,
  Breadcrumb,
  BreadcrumbItem,
  Table,
  Spinner,
  Progress
} from "reactstrap";
import { Button } from 'react-bootstrap';
import { APIClient } from "../../services/api_helper";
import { ToastContainer, toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
  Filler
} from 'chart.js';
import { Bar, Pie, Line } from 'react-chartjs-2';

// Enregistrer les composants Chart.js
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
  Filler
);

const Dashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    ventes_jour: 0,
    chiffre_affaires_jour: 0,
    ventes_mois: 0,
    chiffre_affaires_mois: 0,
    clients_actifs: 0,
    produits_populaires: [],
    ventes_par_jour: [],
    repartition_paiements: {
      paye: 0,
      partiel: 0,
      en_attente: 0,
      impaye: 0
    },
    top_clients: [],
    recentes_ventes: []
  });
  
  const [selectedPeriod, setSelectedPeriod] = useState("week");

  const apiClient = useRef(new APIClient()).current;

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get("/dashboard/stats");
      if (res && res.success) {
        setStats(res.data);
      }
    } catch (error) {
      console.error("Erreur:", error);
      toast.error("Erreur de chargement des statistiques");
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price) => {
    return parseFloat(price || 0).toFixed(2);
  };

  const formatDate = (date) => {
    if (!date) return "N/A";
    return new Date(date).toLocaleDateString("fr-FR");
  };

  const getStatutBadge = (statut) => {
    const colors = {
      paye: "success",
      en_attente: "warning",
      partiel: "info",
      impaye: "danger"
    };
    return colors[statut] || "secondary";
  };

  const getStatutText = (statut) => {
    const texts = {
      paye: "✅ Payé",
      en_attente: "⏳ En attente",
      partiel: "💰 Partiel",
      impaye: "❌ Impayé"
    };
    return texts[statut] || statut;
  };

  // Configuration du graphique des ventes
  const ventesChartData = {
    labels: stats.ventes_par_jour.map(item => item.date),
    datasets: [
      {
        label: 'Chiffre d\'affaires (€)',
        data: stats.ventes_par_jour.map(item => item.total),
        backgroundColor: 'rgba(54, 162, 235, 0.5)',
        borderColor: 'rgba(54, 162, 235, 1)',
        borderWidth: 2,
        borderRadius: 8,
      }
    ]
  };

  const ventesChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Évolution des ventes',
        font: {
          size: 16,
          weight: 'bold'
        }
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            return context.raw + ' €';
          }
        }
      }
    },
    scales: {
      y: {
        ticks: {
          callback: function(value) {
            return value + ' €';
          }
        }
      }
    }
  };

  // Configuration du graphique de répartition des paiements
  const paiementsChartData = {
    labels: ['Payé', 'Partiel', 'En attente', 'Impayé'],
    datasets: [
      {
        data: [
          stats.repartition_paiements.paye,
          stats.repartition_paiements.partiel,
          stats.repartition_paiements.en_attente,
          stats.repartition_paiements.impaye
        ],
        backgroundColor: [
          '#10b981', // vert payé
          '#f59e0b', // orange partiel
          '#3b82f6', // bleu en attente
          '#ef4444'  // rouge impayé
        ],
        borderWidth: 0,
      }
    ]
  };

  const paiementsChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
      },
      title: {
        display: true,
        text: 'Répartition des paiements',
        font: {
          size: 14,
          weight: 'bold'
        }
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            const total = context.dataset.data.reduce((a, b) => a + b, 0);
            const percentage = ((context.raw / total) * 100).toFixed(1);
            return `${context.label}: ${context.raw} (${percentage}%)`;
          }
        }
      }
    }
  };

  if (loading) {
    return (
      <Container className="text-center mt-5">
        <Spinner color="primary" style={{ width: '3rem', height: '3rem' }} />
        <p className="mt-3">Chargement du tableau de bord...</p>
      </Container>
    );
  }

  return (
    <>
      <ToastContainer />
      <Container fluid className="mt-3">
        {/* Breadcrumb stylisé */}
        <div className="bg-white px-4 py-3 rounded-2 shadow-lg d-flex align-items-center mb-4" style={{ minHeight: '50px' }}>
          <Breadcrumb listTag="div" className="mb-0 d-flex align-items-center w-100">
            <BreadcrumbItem active tag="span" className="text-primary fw-bold small ms-1">
              <i className="fa-solid fa-chart-line me-2"></i>
              Tableau de bord
            </BreadcrumbItem>
          </Breadcrumb>
        </div>

        {/* Cartes de statistiques */}
        <Row className="mb-4">
          <Col lg={3} md={6} className="mb-3">
            <Card className="border-0 shadow-lg h-100">
              <CardBody>
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <h6 className="text-muted mb-2">Ventes aujourd'hui</h6>
                    <h2 className="text-primary fw-bold mb-0">{stats.ventes_jour}</h2>
                    <small className="text-muted">ventes enregistrées</small>
                  </div>
                  <div className="bg-primary bg-opacity-10 p-3 rounded-circle">
                    <i className="fa-solid fa-calendar-day fa-2x text-primary"></i>
                  </div>
                </div>
                <div className="mt-3">
                  <Button 
                    variant="link" 
                    className="p-0 text-decoration-none"
                    onClick={() => navigate("/ventes-journalieres")}
                  >
                    Voir les détails <i className="fa-solid fa-arrow-right ms-1"></i>
                  </Button>
                </div>
              </CardBody>
            </Card>
          </Col>

          <Col lg={3} md={6} className="mb-3">
            <Card className="border-0 shadow-lg h-100">
              <CardBody>
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <h6 className="text-muted mb-2">CA aujourd'hui</h6>
                    <h2 className="text-success fw-bold mb-0">{formatPrice(stats.chiffre_affaires_jour)} €</h2>
                    <small className="text-muted">chiffre d'affaires</small>
                  </div>
                  <div className="bg-success bg-opacity-10 p-3 rounded-circle">
                    <i className="fa-solid fa-money-bill-wave fa-2x text-success"></i>
                  </div>
                </div>
              </CardBody>
            </Card>
          </Col>

          <Col lg={3} md={6} className="mb-3">
            <Card className="border-0 shadow-lg h-100">
              <CardBody>
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <h6 className="text-muted mb-2">Ventes ce mois</h6>
                    <h2 className="text-info fw-bold mb-0">{stats.ventes_mois}</h2>
                    <small className="text-muted">ventes totales</small>
                  </div>
                  <div className="bg-info bg-opacity-10 p-3 rounded-circle">
                    <i className="fa-solid fa-chart-line fa-2x text-info"></i>
                  </div>
                </div>
              </CardBody>
            </Card>
          </Col>

          <Col lg={3} md={6} className="mb-3">
            <Card className="border-0 shadow-lg h-100">
              <CardBody>
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <h6 className="text-muted mb-2">CA ce mois</h6>
                    <h2 className="text-warning fw-bold mb-0">{formatPrice(stats.chiffre_affaires_mois)} €</h2>
                    <small className="text-muted">chiffre d'affaires</small>
                  </div>
                  <div className="bg-warning bg-opacity-10 p-3 rounded-circle">
                    <i className="fa-solid fa-chart-simple fa-2x text-warning"></i>
                  </div>
                </div>
              </CardBody>
            </Card>
          </Col>
        </Row>

        <Row className="mb-4">
          {/* Graphique des ventes */}
          <Col lg={8} md={12} className="mb-3">
            <Card className="border-0 shadow-lg h-100">
              <CardBody>
                <CardTitle className="text-decoration-none small mb-3 text-transform-none">
                  <i className="fa-solid fa-chart-line me-2"></i>
                  Évolution des ventes
                </CardTitle>
                <div style={{ height: '350px' }}>
                  <Bar data={ventesChartData} options={ventesChartOptions} />
                </div>
              </CardBody>
            </Card>
          </Col>

          {/* Graphique de répartition des paiements */}
          <Col lg={4} md={12} className="mb-3">
            <Card className="border-0 shadow-lg h-100">
              <CardBody>
                <CardTitle className="text-decoration-none small mb-3 text-transform-none">
                  <i className="fa-solid fa-chart-pie me-2"></i>
                  Répartition des paiements
                </CardTitle>
                <div style={{ height: '350px' }}>
                  <Pie data={paiementsChartData} options={paiementsChartOptions} />
                </div>
              </CardBody>
            </Card>
          </Col>
        </Row>

        <Row className="mb-4">
          {/* Produits populaires */}
          <Col lg={6} md={12} className="mb-3">
            <Card className="border-0 shadow-lg">
              <CardBody>
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <CardTitle className="text-decoration-none small mb-0 text-transform-none">
                    <i className="fa-solid fa-star me-2"></i>
                    Produits les plus vendus
                  </CardTitle>
                  <Button 
                    variant="link" 
                    className="p-0 text-decoration-none"
                    onClick={() => navigate("/produits")}
                  >
                    Voir tous <i className="fa-solid fa-arrow-right ms-1"></i>
                  </Button>
                </div>
                <div className="mt-2">
                  {stats.produits_populaires && stats.produits_populaires.length > 0 ? (
                    stats.produits_populaires.map((produit, index) => {
                      const percentage = (produit.quantite_vendue / stats.produits_populaires[0]?.quantite_vendue) * 100;
                      return (
                        <div key={index} className="mb-3">
                          <div className="d-flex justify-content-between mb-1">
                            <span className="fw-bold">{produit.nom}</span>
                            <span className="text-muted">{produit.quantite_vendue} vendus</span>
                          </div>
                          <Progress 
                            value={percentage} 
                            color="primary" 
                            className="rounded-pill"
                            style={{ height: '8px' }}
                          />
                          <small className="text-muted">
                            Total: {formatPrice(produit.total_ventes)} €
                          </small>
                        </div>
                      );
                    })
                  ) : (
                    <div className="text-center py-4 text-muted">
                      <i className="fa-solid fa-box-open fa-2x mb-2"></i>
                      <p>Aucun produit vendu</p>
                    </div>
                  )}
                </div>
              </CardBody>
            </Card>
          </Col>

          {/* Top clients */}
          <Col lg={6} md={12} className="mb-3">
            <Card className="border-0 shadow-lg">
              <CardBody>
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <CardTitle className="text-decoration-none small mb-0 text-transform-none">
                    <i className="fa-solid fa-trophy me-2"></i>
                    Meilleurs clients
                  </CardTitle>
                  <Button 
                    variant="link" 
                    className="p-0 text-decoration-none"
                    onClick={() => navigate("/clients")}
                  >
                    Voir tous <i className="fa-solid fa-arrow-right ms-1"></i>
                  </Button>
                </div>
                <div className="mt-2">
                  {stats.top_clients && stats.top_clients.length > 0 ? (
                    stats.top_clients.map((client, index) => (
                      <div key={index} className="mb-3 p-2 border-bottom">
                        <div className="d-flex justify-content-between align-items-center">
                          <div>
                            <div className="d-flex align-items-center">
                              <div className={`bg-${index === 0 ? 'warning' : index === 1 ? 'secondary' : index === 2 ? 'info' : 'light'} bg-opacity-25 rounded-circle p-2 me-3`}>
                                <i className={`fa-solid fa-trophy fa-lg text-${index === 0 ? 'warning' : index === 1 ? 'secondary' : index === 2 ? 'info' : 'muted'}`}></i>
                              </div>
                              <div>
                                <h6 className="mb-0 fw-bold">{client.nom}</h6>
                                <small className="text-muted">{client.email || client.telephone}</small>
                              </div>
                            </div>
                          </div>
                          <div className="text-end">
                            <span className="fw-bold text-success">{formatPrice(client.total_achats)} €</span>
                            <br />
                            <small className="text-muted">{client.nb_achats} achats</small>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-4 text-muted">
                      <i className="fa-solid fa-users fa-2x mb-2"></i>
                      <p>Aucun client enregistré</p>
                    </div>
                  )}
                </div>
              </CardBody>
            </Card>
          </Col>
        </Row>

        {/* Dernières ventes */}
        <Row>
          <Col md={12}>
            <Card className="border-0 shadow-lg">
              <CardBody>
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <CardTitle className="text-decoration-none small mb-0 text-transform-none">
                    <i className="fa-solid fa-clock-rotate-left me-2"></i>
                    Dernières ventes
                  </CardTitle>
                  <Button 
                    variant="link" 
                    className="p-0 text-decoration-none"
                    onClick={() => navigate("/liste-vente")}
                  >
                    Voir toutes <i className="fa-solid fa-arrow-right ms-1"></i>
                  </Button>
                </div>
                <div className="mt-2">
                  <Table bordered hover responsive className="align-middle">
                    <thead className="table-light">
                      <tr>
                        <th>N° Vente</th>
                        <th>Client</th>
                        <th>Date</th>
                        <th>Statut</th>
                        <th className="text-end">Total TTC</th>
                        <th className="text-center">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.recentes_ventes && stats.recentes_ventes.length > 0 ? (
                        stats.recentes_ventes.map((vente) => (
                          <tr key={vente.id}>
                            <td className="fw-bold text-primary">{vente.numero_vente}</td>
                            <td>{vente.client?.nom || "N/A"}</td>
                            <td>{formatDate(vente.date_vente)}</td>
                            <td>
                              <span className={`badge bg-${getStatutBadge(vente.statut_paiement)}`}>
                                {getStatutText(vente.statut_paiement)}
                              </span>
                            </td>
                            <td className="text-end fw-bold text-success">
                              {formatPrice(vente.total_ttc)} €
                            </td>
                            <td className="text-center">
                              <Button
                                variant='info btn-square'
                                size="sm"
                                onClick={() => navigate(`/recu-vente/${vente.id}`)}
                                title="Voir le reçu"
                              >
                                <i className="fa-solid fa-receipt"></i>
                              </Button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="6" className="text-center py-4 text-muted">
                            <i className="fa-solid fa-receipt fa-2x mb-2"></i>
                            <p>Aucune vente récente</p>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </Table>
                </div>
              </CardBody>
            </Card>
          </Col>
        </Row>
      </Container>
    </>
  );
};

export default Dashboard;