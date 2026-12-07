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
  Badge,
  Breadcrumb,
  BreadcrumbItem,
  Card,
  CardBody,
  CardTitle
} from "reactstrap";
import { APIClient } from "../../../services/api_helper";
import { ToastContainer, toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const ListeFactures = () => {
  const navigate = useNavigate();
  const [facturesList, setFacturesList] = useState([]);
  const [selectedFacture, setSelectedFacture] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [loading, setLoading] = useState(false);

  const apiClient = useRef(new APIClient()).current;

  const loadFactures = async () => {
    setLoading(true);
    try {
      const response = await apiClient.get("/factures");
      if (response && response.success) {
        setFacturesList(response.data);
      }
    } catch (error) {
      console.error("Erreur:", error);
      toast.error("Erreur lors du chargement");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFactures();
  }, []);

  const viewDetails = async (facture) => {
    try {
      const response = await apiClient.get(`/factures/${facture.id}`);
      if (response && response.success) {
        setSelectedFacture(response.data);
        setShowDetailModal(true);
      }
    } catch (error) {
      toast.error("Erreur lors du chargement des détails");
    }
  };

  const formatPrice = (price) => {
    return parseFloat(price || 0).toFixed(2);
  };

  const handleShareWhatsApp = async (facture) => {
    try {
      const pdfRes = await apiClient.create(`/factures/${facture.id}/export-pdf`, {});
      if (!pdfRes || !pdfRes.success) {
        toast.error("Erreur lors de la génération du PDF");
        return;
      }

      const pdfUrl = pdfRes.pdf_url;
      const shareRes = await apiClient.create(`/factures/${facture.id}/share-whatsapp`, { pdf_url: pdfUrl });

      if (shareRes && shareRes.success) {
        const phone = facture.client?.telephone;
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

  const handleShareEmail = async (facture) => {
    if (!facture.client?.email) {
      toast.warning("Ce client n'a pas d'email");
      return;
    }

    try {
      const response = await apiClient.create(`/factures/${facture.id}/share-email`, {});
      if (response && response.success) {
        toast.success(response.message);
      }
    } catch (error) {
      toast.error("Erreur lors de l'envoi");
    }
  };

  const updateStatus = async (id, status) => {
    try {
      const response = await apiClient.put(`/factures/${id}`, { statut: status });
      if (response && response.success) {
        toast.success(`Statut mis à jour: ${status}`);
        loadFactures();
      }
    } catch (error) {
      toast.error("Erreur lors de la mise à jour");
    }
  };

  const deleteFacture = async (id) => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer cette facture ?")) {
      try {
        const response = await apiClient.delete(`/factures/${id}`);
        if (response && response.success) {
          toast.success("Facture supprimée");
          loadFactures();
        }
      } catch (error) {
        toast.error("Erreur lors de la suppression");
      }
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "brouillon":
        return <Badge color="secondary" pill>📝 Brouillon</Badge>;
      case "envoyee":
        return <Badge color="info" pill>✉️ Envoyée</Badge>;
      case "payee":
        return <Badge color="success" pill>✅ Payée</Badge>;
      case "annulee":
        return <Badge color="danger" pill>❌ Annulée</Badge>;
      default:
        return <Badge color="light" pill>{status}</Badge>;
    }
  };

  const isFactureEnRetard = (facture) => {
    if (facture.statut === 'payee') return false;
    if (!facture.date_echeance) return false;
    const today = new Date();
    const echeance = new Date(facture.date_echeance);
    return today > echeance;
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
              Liste des factures
            </BreadcrumbItem>
          </Breadcrumb>
        </div>

        <Card className="my-2 border-0 shadow-lg">
          <CardBody>
            <CardTitle className="text-decoration-none small mb-4 text-transform-none">
              <i className="fa-solid fa-file-invoice me-2"></i>
              Liste des factures
            </CardTitle>
            <div className="d-flex justify-content-between align-items-center mb-4">
              <Button
                color="primary"
                onClick={() => navigate("/facture")}
                style={{ backgroundColor: '#2c3e50', border: 'none' }}
                className="d-flex align-items-center gap-2"
              >
                <i className="las la-plus-circle"></i> Nouvelle Facture
              </Button>
            </div>

            <div className="table-responsive">
              <Table bordered hover responsive className="align-middle">
                <thead className="table-light">
                  <tr>
                    <th>N° Facture</th>
                    <th>Client</th>
                    <th>Date</th>
                    <th>Échéance</th>
                    <th>Total TTC</th>
                    <th>Statut</th>
                    <th style={{ textAlign: 'center' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="7" className="text-center">
                        <div className="spinner-border text-secondary" role="status">
                          <span className="visually-hidden">Chargement...</span>
                        </div>
                      </td>
                    </tr>
                  ) : facturesList.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="text-center text-muted">
                        <i className="fa-solid fa-inbox fa-2x mb-2"></i>
                        <p>Aucune facture trouvée</p>
                      </td>
                    </tr>
                  ) : (
                    facturesList.map((facture) => {
                      const enRetard = isFactureEnRetard(facture);
                      return (
                        <tr key={facture.id} className={enRetard ? 'table-danger' : ''}>
                          <td className="fw-bold" style={{ color: '#2c3e50' }}>{facture.numero_facture}</td>
                          <td>{facture.client?.nom || "N/A"}</td>
                          <td>{new Date(facture.date_facture).toLocaleDateString()}</td>
                          <td className={enRetard ? 'text-danger fw-bold' : ''}>
                            {facture.date_echeance ? new Date(facture.date_echeance).toLocaleDateString() : "N/A"}
                            {enRetard && <i className="fa-solid fa-circle-exclamation ms-2" title="En retard"></i>}
                          </td>
                          <td className="fw-bold" style={{ color: '#27ae60' }}>
                            {formatPrice(facture.total_ttc)} €
                          </td>
                          <td>{getStatusBadge(facture.statut)}</td>
                          <td style={{ textAlign: 'center' }}>
                            <div className="d-flex gap-2 justify-content-center">
                              <Button size="sm" color="light" onClick={() => navigate(`/update-facture/${facture.id}`)} title="Voir">
                                <i className="las la-eye" style={{ color: '#3498db', fontSize: '18px' }}></i>
                              </Button>
                              <Button size="sm" color="light" onClick={() => handleShareWhatsApp(facture)} title="WhatsApp">
                                <i className="lab la-whatsapp" style={{ color: '#25D366', fontSize: '18px' }}></i>
                              </Button>
                              <Button size="sm" color="light" onClick={() => handleShareEmail(facture)} title="Email">
                                <i className="las la-envelope" style={{ color: '#3b5998', fontSize: '18px' }}></i>
                              </Button>
                              <select
                                className="form-select form-select-sm"
                                style={{ width: "120px", fontSize: "12px" }}
                                value={facture.statut}
                                onChange={(e) => updateStatus(facture.id, e.target.value)}
                              >
                                <option value="brouillon">📝 Brouillon</option>
                                <option value="envoyee">✉️ Envoyée</option>
                                <option value="payee">✅ Payée</option>
                                <option value="annulee">❌ Annulée</option>
                              </select>
                              <Button size="sm" color="light" onClick={() => deleteFacture(facture.id)} title="Supprimer">
                                <i className="las la-trash-alt" style={{ color: '#e74c3c', fontSize: '18px' }}></i>
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </Table>
            </div>
          </CardBody>
        </Card>

        {/* Modal Détails Facture */}
        <Modal isOpen={showDetailModal} toggle={() => setShowDetailModal(false)} size="lg">
          <ModalHeader toggle={() => setShowDetailModal(false)}>
            <i className="fa-solid fa-file-invoice me-2"></i>
            Détails de la Facture {selectedFacture?.numero_facture}
          </ModalHeader>
          <ModalBody>
            {selectedFacture && (
              <div>
                <div className="row mb-3">
                  <div className="col-md-6">
                    <p><strong>Client:</strong> {selectedFacture.client?.nom || "N/A"}</p>
                    <p><strong>Email:</strong> {selectedFacture.client?.email || "N/A"}</p>
                    <p><strong>Téléphone:</strong> {selectedFacture.client?.telephone || "N/A"}</p>
                  </div>
                  <div className="col-md-6">
                    <p><strong>Date:</strong> {new Date(selectedFacture.date_facture).toLocaleDateString()}</p>
                    {selectedFacture.date_echeance && (
                      <p><strong>Échéance:</strong> {new Date(selectedFacture.date_echeance).toLocaleDateString()}</p>
                    )}
                    <p><strong>Statut:</strong> {getStatusBadge(selectedFacture.statut)}</p>
                  </div>
                </div>
                
                {selectedFacture.notes && (
                  <>
                    <hr />
                    <h6>Notes</h6>
                    <p className="text-muted">{selectedFacture.notes}</p>
                  </>
                )}
                
                <hr />
                <h6>Récapitulatif financier</h6>
                <div className="row">
                  <div className="col-md-4">
                    <p><strong>Total HT:</strong> {formatPrice(selectedFacture.total_ht)} €</p>
                  </div>
                  <div className="col-md-4">
                    <p><strong>TVA (20%):</strong> {formatPrice(selectedFacture.tva)} €</p>
                  </div>
                  <div className="col-md-4">
                    <p><strong className="text-success">Total TTC:</strong> {formatPrice(selectedFacture.total_ttc)} €</p>
                  </div>
                </div>
              </div>
            )}
          </ModalBody>
          <ModalFooter>
            <Button color="secondary" onClick={() => setShowDetailModal(false)}>
              Fermer
            </Button>
            {selectedFacture && selectedFacture.statut !== 'payee' && (
              <Button color="primary" onClick={() => {
                setShowDetailModal(false);
                navigate(`/apercu-facture/${selectedFacture.id}`);
              }}>
                Voir la facture
              </Button>
            )}
          </ModalFooter>
        </Modal>
      </Container>
    </>
  );
};

export default ListeFactures;