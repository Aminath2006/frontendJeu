import React, { useState, useEffect, useRef } from "react";
import {
  Container,
  Table,
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Card,
  CardBody,
  Breadcrumb,
  BreadcrumbItem,
  Input,
  Label,
  CardTitle,
  Badge
} from "reactstrap";
import { Button } from 'react-bootstrap';
import Select from "react-select";
import { APIClient } from "../../../services/api_helper";
import { ToastContainer, toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const ListeVentes = () => {
  const navigate = useNavigate();
  const [ventes, setVentes] = useState([]);
  const [clients, setClients] = useState([]);
  const [selectedClient, setSelectedClient] = useState(null);
  const [selectedTypePaiement, setSelectedTypePaiement] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedVente, setSelectedVente] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showRelanceModal, setShowRelanceModal] = useState(false);
  const [relanceMessage, setRelanceMessage] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const apiClient = useRef(new APIClient()).current;

  // Options pour les types de paiement
  const typePaiementOptions = [
    { value: "paiement_total", label: "💵 Paiement total" },
    { value: "paiement_partiel", label: "💰 Paiement partiel" },
    { value: "paiement_differe", label: "⏰ Paiement différé" }
  ];

  // Charger les clients
  const loadClients = async () => {
    const res = await apiClient.get("/clients");
    if (res && res.data) setClients(res.data);
  };

  const loadVentes = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get("/ventes");
      let allVentes = res?.data || [];

      // Filtrer par client si sélectionné
      if (selectedClient) {
        allVentes = allVentes.filter(v => v.client_id === selectedClient.value);
      }

      // Filtrer par type de paiement
      if (selectedTypePaiement) {
        allVentes = allVentes.filter(v => v.type_paiement === selectedTypePaiement.value);
      }

      // Filtrer par recherche
      if (searchTerm) {
        allVentes = allVentes.filter(v =>
          v.numero_vente?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          v.client?.nom?.toLowerCase().includes(searchTerm.toLowerCase())
        );
      }

      setVentes(allVentes);
    } catch (error) {
      console.error("Erreur:", error);
      toast.error("Erreur de chargement");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadClients();
    loadVentes();
  }, []);

  useEffect(() => {
    loadVentes();
  }, [selectedClient, selectedTypePaiement, searchTerm]);

  const clientOptions = clients.map(client => ({
    value: client.id,
    label: `${client.nom} ${client.email ? `(${client.email})` : ''} ${client.telephone ? `- ${client.telephone}` : ''}`
  }));

  const viewDetails = (vente) => {
    setSelectedVente(vente);
    setShowDetailModal(true);
  };

  const openRelanceModal = (vente) => {
    setSelectedVente(vente);
    setRelanceMessage(`Bonjour ${vente.client?.nom},\n\nNous vous rappelons que vous avez une facture impayée N° ${vente.numero_vente} d'un montant de ${formatPrice(vente.montant_restant || vente.total_ttc)} €.\n\nMerci de bien vouloir régulariser votre situation dans les plus brefs délais.\n\nCordialement.`);
    setShowRelanceModal(true);
  };

  const handleSendRelance = async () => {
    if (!selectedVente) return;

    try {
      // Envoyer la relance par WhatsApp ou Email
      const response = await apiClient.create(`/ventes/${selectedVente.id}/send-relance`, {
        message: relanceMessage,
        type: "whatsapp" // ou "email"
      });

      if (response && response.success) {
        toast.success("Relance envoyée avec succès");
        setShowRelanceModal(false);
      } else {
        toast.error("Erreur lors de l'envoi de la relance");
      }
    } catch (error) {
      console.error("Erreur:", error);
      toast.error("Erreur lors de l'envoi de la relance");
    }
  };

  const formatDate = (date) => {
    if (!date) return "N/A";
    return new Date(date).toLocaleDateString("fr-FR");
  };

  const formatPrice = (price) => {
    return parseFloat(price || 0).toFixed(2);
  };

  // Vérifier si la date d'échéance est dépassée
  const isDateEcheanceDepassee = (dateEcheance) => {
    if (!dateEcheance) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const echeance = new Date(dateEcheance);
    echeance.setHours(0, 0, 0, 0);
    return echeance < today;
  };

  // Obtenir la classe CSS pour la ligne de vente
  const getRowClassName = (vente) => {
    if (vente.statut_paiement === "impaye" || 
        (vente.statut_paiement === "en_attente" && isDateEcheanceDepassee(vente.date_echeance)) ||
        (vente.statut_paiement === "partiel" && isDateEcheanceDepassee(vente.date_echeance))) {
      return "table-danger";
    }
    if (vente.statut_paiement === "partiel") {
      return "table-warning";
    }
    if (vente.statut_paiement === "en_attente") {
      return "table-info";
    }
    return "";
  };

  // Obtenir le badge de statut
  const getStatutBadge = (vente) => {
    if (vente.statut_paiement === "paye") {
      return <Badge color="success">✅ Payé</Badge>;
    }
    if (vente.statut_paiement === "partiel") {
      if (isDateEcheanceDepassee(vente.date_echeance)) {
        return <Badge color="danger">⚠️ Partiel - Dépassé</Badge>;
      }
      return <Badge color="warning">💰 Partiel</Badge>;
    }
    if (vente.statut_paiement === "en_attente") {
      if (isDateEcheanceDepassee(vente.date_echeance)) {
        return <Badge color="danger">⏰ Différé - Dépassé</Badge>;
      }
      return <Badge color="info">⏳ En attente</Badge>;
    }
    if (vente.statut_paiement === "impaye") {
      return <Badge color="danger">❌ Impayé</Badge>;
    }
    return <Badge color="secondary">{vente.statut_paiement}</Badge>;
  };

  // Obtenir le libellé du type de paiement
  const getTypePaiementLabel = (type) => {
    const types = {
      paiement_total: "💵 Total",
      paiement_partiel: "💰 Partiel",
      paiement_differe: "⏰ Différé"
    };
    return types[type] || type;
  };

  return (
    <>
      <ToastContainer />
      <Container fluid className="mt-3">
        {/* Breadcrumb stylisé */}
        <div className="bg-white px-4 py-3 rounded-2 shadow-lg d-flex align-items-center mb-4" style={{ minHeight: '50px' }}>
          <Breadcrumb listTag="div" className="mb-0 d-flex align-items-center w-100">
            <BreadcrumbItem href="#" tag="a" className="text-secondary text-decoration-none small">
              Dashboard
            </BreadcrumbItem>
            <BreadcrumbItem href="#" tag="a" className="text-secondary text-decoration-none small">
              Ventes
            </BreadcrumbItem>
            <BreadcrumbItem active tag="span" className="text-primary fw-bold small ms-1">
              Liste des ventes
            </BreadcrumbItem>
          </Breadcrumb>
        </div>

        <Card className="my-2 border-0 shadow-lg">
          <CardBody>
            <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
              <CardTitle className="text-decoration-none small mb-0 text-transform-none">
                📋 Liste des ventes
              </CardTitle>
              <Button
                variant='primary btn-square'
                size="md"
                onClick={() => navigate("/vente")}
                className="d-flex align-items-center gap-2"
              >
                <i className="fa-solid fa-plus"></i>
                <span>Nouvelle vente</span>
              </Button>
            </div>

            {/* Filtres stylisés */}
            <div className="d-flex justify-content-between mb-4 flex-wrap gap-3">
              <div className="d-flex gap-3 align-items-center flex-wrap">
                {/* Filtre par client */}
                <div style={{ width: "250px" }}>
                  <Select
                    options={clientOptions}
                    value={selectedClient}
                    onChange={setSelectedClient}
                    placeholder="Filtrer par client..."
                    isClearable
                    noOptionsMessage={() => "Aucun client trouvé"}
                    styles={{
                      control: (base) => ({
                        ...base,
                        minHeight: "38px",
                        borderRadius: "4px",
                      }),
                    }}
                  />
                </div>

                {/* Filtre par type de paiement */}
                <div style={{ width: "220px" }}>
                  <Select
                    options={typePaiementOptions}
                    value={selectedTypePaiement}
                    onChange={setSelectedTypePaiement}
                    placeholder="Filtrer par paiement..."
                    isClearable
                    styles={{
                      control: (base) => ({
                        ...base,
                        minHeight: "38px",
                        borderRadius: "4px",
                      }),
                    }}
                  />
                </div>

                {/* Recherche par numéro ou client */}
                <div style={{ width: "250px" }}>
                  <Input
                    type="text"
                    placeholder="Rechercher par n° ou client..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="form-control border-2 shadow-none rounded-2"
                    style={{ fontSize: '0.9rem' }}
                  />
                </div>
              </div>

              {/* Bouton actualiser */}
              <Button
                variant="outline-primary btn-square"
                size="md"
                onClick={loadVentes}
                className="d-flex align-items-center gap-2"
              >
                <i className="fa-solid fa-rotate"></i>
                <span>Actualiser</span>
              </Button>
            </div>

            {/* Tableau des ventes stylisé */}
            <div className="mt-2">
              <Table bordered hover responsive className="align-middle">
                <thead className="table-light">
                  <tr>
                    <th>N° Vente</th>
                    <th>Client</th>
                    <th>Date</th>
                    <th>Type paiement</th>
                    <th>Statut</th>
                    <th className="text-end">Total HT</th>
                    <th className="text-end">TVA</th>
                    <th className="text-end">Total TTC</th>
                    <th className="text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="9" className="text-center py-5">
                        <div className="spinner-border text-primary" role="status">
                          <span className="visually-hidden">Chargement...</span>
                        </div>
                        <p className="mt-2 text-muted">Chargement des ventes...</p>
                      </td>
                    </tr>
                  ) : ventes.length === 0 ? (
                    <tr>
                      <td colSpan="9" className="text-center py-5 text-muted">
                        <i className="fa-solid fa-inbox fs-1"></i>
                        <p className="mt-2">Aucune vente trouvée</p>
                      </td>
                    </tr>
                  ) : (
                    ventes.map((vente) => (
                      <tr key={vente.id} className={getRowClassName(vente)}>
                        <td className="fw-bold">
                          <span className="text-primary">
                            {vente.numero_vente || `VEN-${vente.id}`}
                          </span>
                         </td>
                        <td>{vente.client?.nom || "N/A"}</td>
                        <td>{formatDate(vente.date_vente)}</td>
                        <td>{getTypePaiementLabel(vente.type_paiement)}</td>
                        <td>{getStatutBadge(vente)}</td>
                        <td className="text-end">{formatPrice(vente.total_ht)} €</td>
                        <td className="text-end">{formatPrice(vente.tva)} €</td>
                        <td className="text-end fw-bold text-success">
                          {formatPrice(vente.total_ttc)} €
                        </td>
                        <td className="text-center">
                          <Button
                            variant='info btn-square'
                            size="sm"
                            onClick={() => navigate(`/recu-vente/${vente.id}`)}
                            title="Voir le reçu"
                            className="me-1"
                          >
                            <i className="fa-solid fa-receipt"></i>
                          </Button>
                          
                          {(vente.statut_paiement === "impaye" || vente.statut_paiement ==='partiel')
                             && (
                            <Button
                              variant='warning btn-square'
                              size="sm"
                              onClick={() => openRelanceModal(vente)}
                              title="Envoyer une relance"
                              className="me-1"
                            >
                              <i className="fa-solid fa-bell"></i>
                            </Button>
                          )}
                          
                          <Button
                            variant='secondary btn-square'
                            size="sm"
                            onClick={() => viewDetails(vente)}
                            title="Détails"
                          >
                            <i className="fa-solid fa-info-circle"></i>
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
                {ventes.length > 0 && (
                  <tfoot className="table-light">
                    <tr>
                      <td colSpan="7" className="text-end fw-bold">
                        Total général :
                       </td>
                      <td className="text-end fw-bold text-success">
                        {formatPrice(ventes.reduce((sum, v) => sum + parseFloat(v.total_ttc || 0), 0))} €
                      </td>
                      <td></td>
                     </tr>
                  </tfoot>
                )}
              </Table>
            </div>

            {/* Pagination (optionnelle) */}
            {ventes.length > 10 && (
              <div className="d-flex justify-content-end mt-3">
                <nav>
                  <ul className="pagination pagination-sm">
                    <li className="page-item disabled">
                      <span className="page-link">Précédent</span>
                    </li>
                    <li className="page-item active">
                      <span className="page-link">1</span>
                    </li>
                    <li className="page-item">
                      <span className="page-link">2</span>
                    </li>
                    <li className="page-item">
                      <span className="page-link">3</span>
                    </li>
                    <li className="page-item">
                      <span className="page-link">Suivant</span>
                    </li>
                  </ul>
                </nav>
              </div>
            )}
          </CardBody>
        </Card>

        {/* Modal Détails Vente */}
        <Modal
          isOpen={showDetailModal}
          toggle={() => setShowDetailModal(false)}
          size="lg"
          centered
          className="border-0"
          contentClassName="rounded-3 shadow-lg border-0"
        >
          <ModalHeader 
            toggle={() => setShowDetailModal(false)}
            className="border-bottom-0 pb-0 pt-4 px-4"
          >
            <div>
              <h5 className="fw-bold text-dark mb-0">
                Détails de la vente
              </h5>
              <small className="text-muted d-block mt-1 fw-normal">
                {selectedVente?.numero_vente || `VEN-${selectedVente?.id}`}
              </small>
            </div>
          </ModalHeader>
          
          <ModalBody className="px-4 py-4">
            {selectedVente && (
              <>
                <div className="row mb-4">
                  <div className="col-md-6">
                    <div className="bg-light p-3 rounded-2">
                      <h6 className="fw-bold mb-3">
                        <i className="fa-solid fa-user me-2"></i>
                        Informations client
                      </h6>
                      <p className="mb-2"><strong>Nom:</strong> {selectedVente.client?.nom || "N/A"}</p>
                      <p className="mb-2"><strong>Email:</strong> {selectedVente.client?.email || "N/A"}</p>
                      <p className="mb-0"><strong>Téléphone:</strong> {selectedVente.client?.telephone || "N/A"}</p>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="bg-light p-3 rounded-2">
                      <h6 className="fw-bold mb-3">
                        <i className="fa-solid fa-credit-card me-2"></i>
                        Informations paiement
                      </h6>
                      <p className="mb-2"><strong>Type:</strong> {getTypePaiementLabel(selectedVente.type_paiement)}</p>
                      <p className="mb-2"><strong>Statut:</strong> {getStatutBadge(selectedVente)}</p>
                      {selectedVente.montant_recu > 0 && (
                        <p className="mb-2"><strong>Montant reçu:</strong> {formatPrice(selectedVente.montant_recu)} €</p>
                      )}
                      {selectedVente.montant_restant > 0 && (
                        <p className="mb-2"><strong>Reste à payer:</strong> <span className="text-danger">{formatPrice(selectedVente.montant_restant)} €</span></p>
                      )}
                      {selectedVente.date_echeance && (
                        <p className="mb-0">
                          <strong>Date échéance:</strong> 
                          <span className={isDateEcheanceDepassee(selectedVente.date_echeance) ? "text-danger ms-2" : "ms-2"}>
                            {formatDate(selectedVente.date_echeance)}
                          </span>
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <hr className="my-4" />

                <h6 className="fw-bold mb-3">
                  <i className="fa-solid fa-cart-shopping me-2"></i>
                  Produits vendus
                </h6>
                
                <div className="table-responsive">
                  <Table bordered size="sm" className="align-middle">
                    <thead className="table-light">
                      <tr>
                        <th>Produit</th>
                        <th className="text-center">Quantité</th>
                        <th className="text-end">Prix U.</th>
                        <th className="text-end">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedVente.details?.map((detail, index) => (
                        <tr key={index}>
                          <td className="fw-bold">
                            {detail.produit?.nom || detail.produit_nom || "N/A"}
                          </td>
                          <td className="text-center">{detail.quantite}</td>
                          <td className="text-end">{formatPrice(detail.prix_unitaire_vente)} €</td>
                          <td className="text-end fw-bold">
                            {formatPrice(detail.total_ligne)} €
                          </td>
                        </tr>
                      ))}
                      {(!selectedVente.details || selectedVente.details.length === 0) && (
                        <tr>
                          <td colSpan="4" className="text-center text-muted py-4">
                            <i className="fa-solid fa-inbox fs-4"></i>
                            <p className="mt-1 mb-0">Aucun détail disponible</p>
                          </td>
                        </tr>
                      )}
                    </tbody>
                    <tfoot>
                      <tr className="table-light">
                        <td colSpan="3" className="text-end fw-bold">
                          Total HT :
                        </td>
                        <td className="text-end fw-bold">
                          {formatPrice(selectedVente.total_ht)} €
                        </td>
                      </tr>
                      <tr className="table-light">
                        <td colSpan="3" className="text-end fw-bold">
                          TVA (20%) :
                        </td>
                        <td className="text-end">
                          {formatPrice(selectedVente.tva)} €
                        </td>
                      </tr>
                      <tr className="table-success">
                        <td colSpan="3" className="text-end fw-bold fs-6">
                          Total TTC :
                        </td>
                        <td className="text-end fw-bold text-success fs-6">
                          {formatPrice(selectedVente.total_ttc)} €
                        </td>
                      </tr>
                    </tfoot>
                  </Table>
                </div>
              </>
            )}
          </ModalBody>

          <ModalFooter className="border-top-0 pt-0 pb-4 px-4 d-flex justify-content-end gap-2">
            <Button
              variant="secondary btn-square"
              onClick={() => setShowDetailModal(false)}
              className="px-4 py-2"
            >
              <i className="fa-solid fa-times me-2"></i>
              Fermer
            </Button>
            <Button
              color="primary"
              className="px-4 py-2"
              onClick={() => {
                setShowDetailModal(false);
                if (selectedVente) {
                  navigate(`/recu-vente/${selectedVente.id}`);
                }
              }}
            >
              <i className="fa-solid fa-receipt me-2"></i>
              Voir le reçu
            </Button>
          </ModalFooter>
        </Modal>

        {/* Modal de Relance */}
        <Modal
          isOpen={showRelanceModal}
          toggle={() => setShowRelanceModal(false)}
          size="lg"
          centered
          className="border-0"
          contentClassName="rounded-3 shadow-lg border-0"
        >
          <ModalHeader 
            toggle={() => setShowRelanceModal(false)}
            className="border-bottom-0 pb-0 pt-4 px-4"
          >
            <div>
              <h5 className="fw-bold text-dark mb-0">
                <i className="fa-solid fa-bell me-2"></i>
                Envoyer une relance
              </h5>
              <small className="text-muted d-block mt-1 fw-normal">
                {selectedVente?.client?.nom} - Facture N° {selectedVente?.numero_vente}
              </small>
            </div>
          </ModalHeader>

          <ModalBody className="px-4 py-4">
            <div className="mb-3">
              <Label className="form-label fw-semibold text-secondary small mb-1">
                Message de relance
              </Label>
              <Input
                type="textarea"
                rows={8}
                value={relanceMessage}
                onChange={(e) => setRelanceMessage(e.target.value)}
                className="form-control-lg border-2 shadow-none rounded-2"
                style={{ fontSize: '0.9rem' }}
              />
              <small className="text-muted mt-2 d-block">
                Ce message sera envoyé au client par WhatsApp ou Email
              </small>
            </div>

            <div className="bg-light p-3 rounded-2">
              <h6 className="fw-bold mb-2">Récapitulatif de la facture</h6>
              <p className="mb-1"><strong>N° Facture:</strong> {selectedVente?.numero_vente}</p>
              <p className="mb-1"><strong>Date d'échéance:</strong> {formatDate(selectedVente?.date_echeance)}</p>
              <p className="mb-1"><strong>Montant total:</strong> {formatPrice(selectedVente?.total_ttc)} €</p>
              <p className="mb-0"><strong>Reste à payer:</strong> <span className="text-danger">{formatPrice(selectedVente?.montant_restant || selectedVente?.total_ttc)} €</span></p>
            </div>
          </ModalBody>

          <ModalFooter className="border-top-0 pt-0 pb-4 px-4 d-flex justify-content-end gap-2">
            <Button
              variant="danger btn-square"
              onClick={() => setShowRelanceModal(false)}
            >
              Annuler
            </Button>
            <Button
              color="success"
              onClick={handleSendRelance}
              className="d-flex align-items-center gap-2"
            >
              <i className="fa-solid fa-paper-plane"></i>
              Envoyer la relance
            </Button>
          </ModalFooter>
        </Modal>
      </Container>
    </>
  );
};

export default ListeVentes;