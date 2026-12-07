import React, { useState, useEffect, useRef } from "react";
import {
  Container,
  Table,
  Button,
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Input,
  Label,
  Badge, Breadcrumb, BreadcrumbItem, Card, CardBody, CardHeader, CardText, CardTitle
} from "reactstrap";
import { APIClient } from "../../../services/api_helper";
import { ToastContainer, toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const ListeDevis = () => {
  const navigate = useNavigate();
  const [devisList, setDevisList] = useState([]);
  const [selectedDevis, setSelectedDevis] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [loading, setLoading] = useState(false);

  const apiClient = useRef(new APIClient()).current;

  const loadDevis = async () => {
    setLoading(true);
    try {
      const response = await apiClient.get("/devis");
      if (response && response.success) {
        setDevisList(response.data);
      }
    } catch (error) {
      console.error("Erreur:", error);
      toast.error("Erreur lors du chargement");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDevis();
  }, []);

  const viewDetails = async (devis) => {
    try {
      const response = await apiClient.get(`/devis/${devis.id}`);
      if (response && response.success) {
        setSelectedDevis(response.data);
        setShowDetailModal(true);
      }
    } catch (error) {
      toast.error("Erreur lors du chargement des détails");
    }
  };

  const formatPrice = (price) => {
    return parseFloat(price || 0).toFixed(2);
  };

  const handleShareWhatsApp = async (devis) => {
    console.log(devis)
    try {
      const pdfRes = await apiClient.create(`/devis/${devis.id}/export-pdf`, {});
      if (!pdfRes || !pdfRes.success) {
        toast.error("Erreur lors de la génération du PDF");
        return;
      }

      const pdfUrl = pdfRes.pdf_url;
      const shareRes = await apiClient.create(`/devis/${devis.id}/share-whatsapp`, { pdf_url: pdfUrl });

      if (shareRes && shareRes.success) {
        const phone = devis.client.telephone
        if (phone) {
          const cleanPhone = phone.replace('+', '');
          window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(shareRes.message)}`, "_blank");
          toast.success("WhatsApp ouvert");
        }
      }
    } catch (error) {
      toast.error("Erreur lors du partage");
    }
  };

  const handleShareEmail = async (devis) => {
    if (!devis.client?.email) {
      toast.warning("Ce client n'a pas d'email");
      return;
    }

    try {
      const response = await apiClient.create(`/devis/${devis.id}/share-email`, {});
      if (response && response.success) {
        toast.success(response.message);
      }
    } catch (error) {
      toast.error("Erreur lors de l'envoi");
    }
  };

  const updateStatus = async (id, status) => {
    try {
      const response = await apiClient.put(`/devis/${id}`, { statut: status });
      if (response && response.success) {
        toast.success(`Statut mis à jour: ${status}`);
        loadDevis();
      }
    } catch (error) {
      toast.error("Erreur lors de la mise à jour");
    }
  };

  const deleteDevis = async (id) => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer ce devis ?")) {
      try {
        const response = await apiClient.delete(`/devis/${id}`);
        if (response && response.success) {
          toast.success("Devis supprimé");
          loadDevis();
        }
      } catch (error) {
        toast.error("Erreur lors de la suppression");
      }
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "brouillon":
        return <Badge color="secondary" pill>Brouillon</Badge>;
      case "envoyé":
        return <Badge color="info" pill>Envoyé</Badge>;
      case "accepté":
        return <Badge color="success" pill>Accepté</Badge>;
      case "refusé":
        return <Badge color="danger" pill>Refusé</Badge>;
      default:
        return <Badge color="light" pill>{status}</Badge>;
    }
  };

  return (
    <>
      <ToastContainer />
      <Container fluid className="mt-3">

        <div className="bg-white px-4 py-3 rounded-2 shadow-lg d-flex align-items-center mb-4" style={{ minHeight: '50px' }}>
          <Breadcrumb listTag="div" className="mb-0 d-flex align-items-center w-100">
            <BreadcrumbItem href="#" tag="a" className="text-secondary text-decoration-none small">
              Dashboard
            </BreadcrumbItem>

            <BreadcrumbItem active tag="span" className="text-primary fw-bold small ms-1">
              liste des devis
            </BreadcrumbItem>
          </Breadcrumb>
        </div>
        <Card className=" my-2 border-0 shadow-lg" >

          <CardBody >
            <CardTitle className=" text-decoration-none small mb-4 text-transform-none">
             Liste des devis
            </CardTitle>
            <div className="d-flex justify-content-between align-items-center mb-4">
            
              <Button
                color="primary"
                onClick={() => navigate("/devise")}
                style={{ backgroundColor: '#2c3e50', border: 'none' }}
              >
                <i className="las la-plus-circle"></i> Nouveau Devis
              </Button>
            </div>

            <div className="table-responsive">
              <Table bordered hover responsive className="align-middle">
                <thead className="table-light" >
                  <tr>
                    <th>N° Devis</th>
                    <th>Client</th>
                    <th>Date</th>
                    <th>Total TTC</th>
                    <th>Statut</th>
                    <th style={{ textAlign: 'center' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="6" className="text-center">
                        <div className="spinner-border text-secondary" role="status">
                          <span className="visually-hidden">Chargement...</span>
                        </div>
                      </td>
                    </tr>
                  ) : devisList.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="text-center text-muted">
                        Aucun devis trouvé
                      </td>
                    </tr>
                  ) : (
                    devisList.map((devis) => (
                      <tr key={devis.id}>
                        <td className="fw-bold" style={{ color: '#2c3e50' }}>{devis.numero_devis}</td>
                        <td>{devis.client?.nom || "N/A"}</td>
                        <td>{new Date(devis.date_devis).toLocaleDateString()}</td>
                        <td className="fw-bold" style={{ color: '#27ae60' }}>
                          {parseFloat(devis.total_ttc).toFixed(2)} €
                        </td>
                        <td>{getStatusBadge(devis.statut)}</td>
                        <td style={{ textAlign: 'center' }}>
                          <div className="d-flex gap-2 justify-content-center">
                            <Button size="sm" color="light" onClick={() =>  navigate(`/update-devis/${devis.id}`)} title="Détails">
                              <i className="las la-info-circle" style={{ color: '#3498db', fontSize: '18px' }}></i>
                            </Button>
                            <Button size="sm" color="light" onClick={() => handleShareWhatsApp(devis)} title="WhatsApp">
                              <i className="lab la-whatsapp" style={{ color: '#25D366', fontSize: '18px' }}></i>
                            </Button>
                            <Button size="sm" color="light" onClick={() => handleShareEmail(devis)} title="Email">
                              <i className="las la-envelope" style={{ color: '#3b5998', fontSize: '18px' }}></i>
                            </Button>
                            <select
                              className="form-select form-select-sm"
                              style={{ width: "110px", fontSize: "12px" }}
                              value={devis.statut}
                              onChange={(e) => updateStatus(devis.id, e.target.value)}
                            >
                              <option value="brouillon">Brouillon</option>
                              <option value="envoyé">Envoyé</option>
                              <option value="accepté">Accepté</option>
                              <option value="refusé">Refusé</option>
                            </select>
                            <Button size="sm" color="light" onClick={() => deleteDevis(devis.id)} title="Supprimer">
                              <i className="las la-trash-alt" style={{ color: '#e74c3c', fontSize: '18px' }}></i>
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </Table>
            </div>
          </CardBody>

        </Card>
        {/* Modal Détails Devis */}
        <Modal isOpen={showDetailModal} toggle={() => setShowDetailModal(false)} size="lg">
          <ModalHeader toggle={() => setShowDetailModal(false)}>
            📄 Détails du Devis {selectedDevis?.numero_devis}
          </ModalHeader>
          <ModalBody>
            {selectedDevis && (
              <div>
                <div className="row mb-3">
                  <div className="col-md-6">
                    <p><strong>Client:</strong> {selectedDevis.client?.nom || "N/A"}</p>
                    <p><strong>Email:</strong> {selectedDevis.client?.email || "N/A"}</p>
                    <p><strong>Téléphone:</strong> {selectedDevis.client?.telephone || "N/A"}</p>
                  </div>
                  <div className="col-md-6">
                    <p><strong>Date:</strong> {new Date(selectedDevis.date_devis).toLocaleDateString()}</p>
                    <p><strong>Statut:</strong> {selectedDevis.statut}</p>
                  </div>
                </div>
                <hr />
                <h6>Récapitulatif financier</h6>
                <div className="row">
                  <div className="col-md-4">
                    <p><strong>Total HT:</strong> {formatPrice(selectedDevis.total_ht)} €</p>
                  </div>
                  <div className="col-md-4">
                    <p><strong>TVA (20%):</strong> {formatPrice(selectedDevis.tva)} €</p>
                  </div>
                  <div className="col-md-4">
                    <p><strong className="text-success">Total TTC:</strong> {formatPrice(selectedDevis.total_ttc)} €</p>
                  </div>
                </div>
              </div>
            )}
          </ModalBody>
          <ModalFooter>
            <Button color="secondary" onClick={() => setShowDetailModal(false)}>
              Fermer
            </Button>
          </ModalFooter>
        </Modal>
      </Container>
    </>
  );
};

export default ListeDevis;
