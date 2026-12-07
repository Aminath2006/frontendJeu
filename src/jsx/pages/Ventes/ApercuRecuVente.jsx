// src/jsx/pages/Ventes/ApercuRecuVente.jsx
import React, { useState, useEffect, useRef } from "react";
import { Container, Row, Col, Button, Card, CardBody, Spinner, Alert } from "reactstrap";
import { APIClient } from "../../../services/api_helper";
import { ToastContainer, toast } from "react-toastify";
import { useNavigate, useParams } from "react-router-dom";

const ApercuRecuVente = ({ onBack }) => {
  const { id } = useParams(); // Utilisez useParams pour récupérer l'ID
  const navigate = useNavigate();
  const [pdfUrl, setPdfUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [venteInfo, setVenteInfo] = useState(null);
  const [error, setError] = useState(null);
  const apiClient = useRef(new APIClient()).current;

  useEffect(() => {
    if (id) {
      loadVenteInfo();
    } else {
      setError("ID de vente non trouvé");
      setLoading(false);
    }
  }, [id]);

  const loadVenteInfo = async () => {
    try {
      setLoading(true);
      console.log("Chargement de la vente:", id);
      const response = await apiClient.get(`/ventes/${id}`);
      console.log("Réponse vente:", response);
      
      if (response && response.success) {
        setVenteInfo(response.data);
        // Après avoir chargé les infos, générer le PDF
        generatePDF();
      } else {
        setError("Impossible de charger les informations de la vente");
        setLoading(false);
      }
    } catch (error) {
      console.error("Erreur détaillée:", error);
      setError(error.response?.data?.message || error.message || "Erreur lors du chargement");
      setLoading(false);
      toast.error("Erreur lors du chargement de la vente");
    }
  };

  const generatePDF = async () => {
    try {
      setGenerating(true);
      console.log("Génération du PDF pour la vente:", id);
      const response = await apiClient.create(`/ventes/${id}/export-pdf`, {});
      console.log("Réponse PDF:", response);
      
      if (response && response.success) {
        setPdfUrl(response.pdf_url);
      } else {
        setError("Impossible de générer le PDF");
        toast.error("Erreur lors de la génération du PDF");
      }
    } catch (error) {
      console.error("Erreur PDF détaillée:", error);
      setError(error.response?.data?.message || error.message || "Erreur lors de la génération du PDF");
      toast.error("Erreur lors de la génération du PDF");
    } finally {
      setLoading(false);
      setGenerating(false);
    }
  };

  const handleDownload = () => {
    if (pdfUrl) {
      const link = document.createElement("a");
      link.href = pdfUrl;
      link.download = pdfUrl.split("/").pop();
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success("Téléchargement du PDF commencé");
    }
  };

  const handleShareWhatsApp = async () => {
    if (!venteInfo?.client?.telephone) {
      toast.warning("Ce client n'a pas de numéro de téléphone");
      return;
    }

    try {
      const shareRes = await apiClient.create(`/ventes/${id}/share-whatsapp`, { pdf_url: pdfUrl });
      if (shareRes && shareRes.success) {
        const phone = venteInfo.client.telephone;
        const cleanPhone = phone.replace(/[^0-9]/g, "");
        window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(shareRes.message)}`, "_blank");
        toast.success("WhatsApp ouvert");
      }
    } catch (error) {
      toast.error("Erreur lors du partage");
    }
  };

  const handleShareEmail = async () => {
    if (!venteInfo?.client?.email) {
      toast.warning("Ce client n'a pas d'email");
      return;
    }

    try {
      const response = await apiClient.create(`/ventes/${id}/share-email`, {});
      if (response && response.success) {
        toast.success(response.message);
      }
    } catch (error) {
      toast.error("Erreur lors de l'envoi");
    }
  };

  const handleNewVente = () => {
    navigate("/vente");
  };

  const handleListeVentes = () => {
    navigate("/liste-vente");
  };

  const handleRetry = () => {
    setError(null);
    setLoading(true);
    loadVenteInfo();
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
      partiel: "💰 Paiement partiel",
      impaye: "❌ Impayé"
    };
    return texts[statut] || statut;
  };

  if (loading) {
    return (
      <Container className="text-center mt-5">
        <Spinner color="primary" />
        <p className="mt-3">Chargement des informations...</p>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="mt-5">
        <Alert color="danger">
          <h5>Erreur</h5>
          <p>{error}</p>
          <Button color="primary" onClick={handleRetry}>
            Réessayer
          </Button>
          <Button color="secondary" className="ms-2" onClick={handleListeVentes}>
            Retour à la liste
          </Button>
        </Alert>
      </Container>
    );
  }

  return (
    <>
      <ToastContainer />
      <Container fluid className="mt-3">
        <Row>
          <Col md={12}>
            <Card className="border-0 shadow-lg">
              <CardBody>
                <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
                  <h4 style={{ color: "#2c3e50" }} className="mb-0">
                    <i className="fa fa-receipt me-2"></i> 
                    Reçu de vente {venteInfo?.numero_vente}
                  </h4>
                  <div className="d-flex gap-2">
                    <Button color="secondary" onClick={handleNewVente}>
                      <i className="fa fa-plus me-2"></i>
                      Nouvelle vente
                    </Button>
                    <Button color="info" onClick={handleListeVentes}>
                      <i className="fa fa-list me-2"></i>
                      Liste des ventes
                    </Button>
                  </div>
                </div>

                <Row>
                  {/* Aperçu PDF */}
                  <Col lg={8} md={12} className="mb-4 mb-lg-0">
                    <div className="border rounded-2 p-2" style={{ backgroundColor: "#f8f9fa", minHeight: "600px" }}>
                      {generating ? (
                        <div className="text-center py-5">
                          <Spinner color="primary" />
                          <p className="mt-3">Génération du PDF en cours...</p>
                        </div>
                      ) : pdfUrl ? (
                        <iframe
                          src={pdfUrl}
                          style={{ width: "100%", height: "600px", border: "none", borderRadius: "4px" }}
                          title="Aperçu Reçu Vente"
                        />
                      ) : (
                        <div className="text-center py-5">
                          <i className="fa fa-file-pdf fa-4x text-danger mb-3"></i>
                          <p>Le PDF n'est pas encore disponible</p>
                          <Button color="primary" onClick={generatePDF}>
                            Générer le PDF
                          </Button>
                        </div>
                      )}
                    </div>
                  </Col>

                  {/* Actions et informations */}
                  <Col lg={4} md={12}>
                    <div className="border rounded-2 p-3" style={{ backgroundColor: "#ffffff" }}>
                      <h5 className="mb-3 fw-bold">
                        <i className="fa fa-cogs me-2"></i>
                        Actions
                      </h5>
                      
                      <div className="d-grid gap-3 mb-4">
                        <Button 
                          color="success" 
                          onClick={handleDownload}
                          size="lg"
                          className="d-flex align-items-center justify-content-center gap-2"
                          disabled={!pdfUrl}
                        >
                          <i className="fa fa-download"></i>
                          Télécharger PDF
                        </Button>

                        <Button 
                          onClick={handleShareWhatsApp}
                          size="lg"
                          style={{ backgroundColor: "#25D366", border: "none", color: "white" }}
                          className="d-flex align-items-center justify-content-center gap-2"
                          disabled={!venteInfo?.client?.telephone || !pdfUrl}
                        >
                          <i className="fa fa-whatsapp"></i>
                          WhatsApp
                        </Button>

                        <Button 
                          color="primary" 
                          onClick={handleShareEmail}
                          size="lg"
                          className="d-flex align-items-center justify-content-center gap-2"
                          disabled={!venteInfo?.client?.email || !pdfUrl}
                        >
                          <i className="fa fa-envelope"></i>
                          Email
                        </Button>
                      </div>

                      <hr />

                      {/* Informations client */}
                      <div className="mt-3">
                        <h6 className="fw-bold mb-3">
                          <i className="fa fa-user me-2"></i>
                          Informations client
                        </h6>
                        <div className="bg-light p-3 rounded-2">
                          <p className="mb-2"><strong>Nom:</strong> {venteInfo?.client?.nom || "N/A"}</p>
                          <p className="mb-2"><strong>Email:</strong> {venteInfo?.client?.email || "N/A"}</p>
                          <p className="mb-2"><strong>Téléphone:</strong> {venteInfo?.client?.telephone || "N/A"}</p>
                          <p className="mb-0"><strong>Date vente:</strong> {venteInfo?.date_vente ? new Date(venteInfo.date_vente).toLocaleDateString() : "N/A"}</p>
                        </div>
                      </div>

                      <hr />

                      {/* Informations paiement */}
                      <div className="mt-3">
                        <h6 className="fw-bold mb-3">
                          <i className="fa fa-credit-card me-2"></i>
                          Informations paiement
                        </h6>
                        <div className="bg-light p-3 rounded-2">
                          <p className="mb-2">
                            <strong>Statut:</strong> 
                            <span className={`badge bg-${getStatutBadge(venteInfo?.statut_paiement)} ms-2`}>
                              {getStatutText(venteInfo?.statut_paiement)}
                            </span>
                          </p>
                          <p className="mb-2">
                            <strong>Type:</strong> 
                            {venteInfo?.type_paiement === "paiement_total" && " Paiement total"}
                            {venteInfo?.type_paiement === "paiement_partiel" && " Paiement partiel"}
                            {venteInfo?.type_paiement === "paiement_differe" && " Paiement différé"}
                          </p>
                          {venteInfo?.montant_recu > 0 && (
                            <p className="mb-2">
                              <strong>Montant reçu:</strong> {parseFloat(venteInfo?.montant_recu || 0).toFixed(2)} €
                            </p>
                          )}
                          {venteInfo?.montant_restant > 0 && (
                            <p className="mb-2">
                              <strong>Reste à payer:</strong> 
                              <span className="text-danger fw-bold ms-1">
                                {parseFloat(venteInfo?.montant_restant || 0).toFixed(2)} €
                              </span>
                            </p>
                          )}
                          {venteInfo?.date_echeance && (
                            <p className="mb-0">
                              <strong>Date échéance:</strong> {new Date(venteInfo.date_echeance).toLocaleDateString()}
                            </p>
                          )}
                        </div>
                      </div>

                      <hr />

                      {/* Récapitulatif */}
                      <div className="mt-3">
                        <h6 className="fw-bold mb-3">
                          <i className="fa fa-calculator me-2"></i>
                          Récapitulatif
                        </h6>
                        <div className="bg-light p-3 rounded-2">
                          <p className="mb-2"><strong>Total HT:</strong> {parseFloat(venteInfo?.total_ht || 0).toFixed(2)} €</p>
                          <p className="mb-2"><strong>TVA (20%):</strong> {parseFloat(venteInfo?.tva || 0).toFixed(2)} €</p>
                          <p className="mb-0"><strong className="text-success fs-5">Total TTC:</strong> {parseFloat(venteInfo?.total_ttc || 0).toFixed(2)} €</p>
                        </div>
                      </div>
                    </div>
                  </Col>
                </Row>
              </CardBody>
            </Card>
          </Col>
        </Row>
      </Container>
    </>
  );
};

export default ApercuRecuVente;