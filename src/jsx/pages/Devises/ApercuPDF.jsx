// src/jsx/pages/Factures/ApercuFacture.jsx
import React, { useState, useEffect, useRef } from "react";
import { Container, Row, Col, Button, Card, CardBody, Spinner } from "reactstrap";
import { APIClient } from "../../../services/api_helper";
import { ToastContainer, toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const ApercuFacture = ({ factureId, onBack }) => {
  const [pdfUrl, setPdfUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [factureInfo, setFactureInfo] = useState(null);
  const apiClient = useRef(new APIClient()).current;
  const navigate = useNavigate();

  useEffect(() => {
    if (factureId) {
      loadPDF();
      loadFactureInfo();
    }
  }, [factureId]);

  const loadPDF = async () => {
    try {
      const response = await apiClient.create(`/factures/${factureId}/export-pdf`, {});
      if (response && response.success) {
        setPdfUrl(response.pdf_url);
      }
    } catch (error) {
      console.error("Erreur:", error);
      toast.error("Erreur lors du chargement du PDF");
    } finally {
      setLoading(false);
    }
  };

  const loadFactureInfo = async () => {
    try {
      const response = await apiClient.get(`/factures/${factureId}`);
      if (response && response.success) {
        setFactureInfo(response.data);
      }
    } catch (error) {
      console.error("Erreur:", error);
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
    if (!factureInfo?.client?.telephone) {
      toast.warning("Ce client n'a pas de numéro de téléphone");
      return;
    }

    try {
      const shareRes = await apiClient.create(`/factures/${factureId}/share-whatsapp`, { pdf_url: pdfUrl });
      if (shareRes && shareRes.success) {
        const phone = factureInfo.client.telephone;
        const cleanPhone = phone.replace("+", "");
        window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(shareRes.message)}`, "_blank");
        toast.success("WhatsApp ouvert");
      }
    } catch (error) {
      toast.error("Erreur lors du partage");
    }
  };

  const handleShareEmail = async () => {
    if (!factureInfo?.client?.email) {
      toast.warning("Ce client n'a pas d'email");
      return;
    }

    try {
      const response = await apiClient.create(`/factures/${factureId}/share-email`, {});
      if (response && response.success) {
        toast.success(response.message);
      }
    } catch (error) {
      toast.error("Erreur lors de l'envoi");
    }
  };

  const handleNewFacture = () => {
    onBack();
    navigate("/facture");
  };

  const handleListFactures = () => {
    navigate("/liste-factures");
  };

  if (loading) {
    return (
      <Container className="text-center mt-5">
        <Spinner color="primary" />
        <p>Génération de la facture en cours...</p>
      </Container>
    );
  }

  return (
    <>
      <ToastContainer />
      <Container fluid className="mt-3">
        <Row>
          <Col md={12}>
            <Card>
              <CardBody>
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h4 style={{ color: "#2c3e50" }}>
                     <i className="fa-solid fa-file-invoice me-2"></i> Aperçu de la Facture {factureInfo?.numero_facture}
                  </h4>
                  <div className="d-flex gap-2">
                    <Button color="secondary" onClick={handleNewFacture}>
                      <i className="las la-plus-circle"></i> Nouvelle Facture
                    </Button>
                    <Button color="info" onClick={handleListFactures}>
                      <i className="las la-list"></i> Liste des Factures
                    </Button>
                  </div>
                </div>

                <Row>
                  {/* Aperçu PDF */}
                  <Col md={8}>
                    <div className="border rounded p-2" style={{ backgroundColor: "#f8f9fa" }}>
                      <iframe
                        src={pdfUrl}
                        style={{ width: "100%", height: "600px", border: "none" }}
                        title="Aperçu Facture"
                      />
                    </div>
                  </Col>

                  {/* Actions */}
                  <Col md={4}>
                    <div className="border rounded p-3" style={{ backgroundColor: "#ffffff" }}>
                      <h5 className="mb-3">Actions</h5>
                      
                      <div className="d-grid gap-3">
                        <Button 
                          color="success" 
                          onClick={handleDownload}
                          size="lg"
                          style={{ display: "flex", alignItems: "center", gap: "10px", justifyContent: "center" }}
                        >
                          <i className="las la-download" style={{ fontSize: "20px" }}></i>
                          Télécharger PDF
                        </Button>

                        <Button 
                          color="success" 
                          onClick={handleShareWhatsApp}
                          size="lg"
                          style={{ backgroundColor: "#25D366", border: "none", display: "flex", alignItems: "center", gap: "10px", justifyContent: "center" }}
                          disabled={!factureInfo?.client?.telephone}
                        >
                          <i className="lab la-whatsapp" style={{ fontSize: "20px" }}></i>
                          WhatsApp
                        </Button>

                        <Button 
                          color="primary" 
                          onClick={handleShareEmail}
                          size="lg"
                          style={{ display: "flex", alignItems: "center", gap: "10px", justifyContent: "center" }}
                          disabled={!factureInfo?.client?.email}
                        >
                          <i className="las la-envelope" style={{ fontSize: "20px" }}></i>
                          Email
                        </Button>
                      </div>

                      <hr />

                      <div className="mt-3">
                        <h6>Informations client</h6>
                        <p className="mb-1"><strong>Nom:</strong> {factureInfo?.client?.nom || "N/A"}</p>
                        <p className="mb-1"><strong>Email:</strong> {factureInfo?.client?.email || "N/A"}</p>
                        <p className="mb-1"><strong>Téléphone:</strong> {factureInfo?.client?.telephone || "N/A"}</p>
                        <p className="mb-1"><strong>Date:</strong> {factureInfo?.date_facture ? new Date(factureInfo.date_facture).toLocaleDateString() : "N/A"}</p>
                        {factureInfo?.date_echeance && (
                          <p className="mb-1"><strong>Échéance:</strong> {new Date(factureInfo.date_echeance).toLocaleDateString()}</p>
                        )}
                      </div>

                      <hr />

                      <div className="mt-3">
                        <h6>Récapitulatif</h6>
                        <p className="mb-1"><strong>Total HT:</strong> {parseFloat(factureInfo?.total_ht || 0).toFixed(2)} €</p>
                        <p className="mb-1"><strong>TVA (20%):</strong> {parseFloat(factureInfo?.tva || 0).toFixed(2)} €</p>
                        <p className="mb-1"><strong className="text-success">Total TTC:</strong> {parseFloat(factureInfo?.total_ttc || 0).toFixed(2)} €</p>
                      </div>

                      {factureInfo?.notes && (
                        <>
                          <hr />
                          <div className="mt-3">
                            <h6>Notes</h6>
                            <p className="text-muted small">{factureInfo.notes}</p>
                          </div>
                        </>
                      )}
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

export default ApercuFacture;