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
  Badge,
  Row,
  Col,
  Spinner
} from "reactstrap";
import { Button } from 'react-bootstrap';
import Select from "react-select";
import { APIClient } from "../../../services/api_helper";
import { ToastContainer, toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const VentesJournalieres = () => {
  const navigate = useNavigate();
  const [ventes, setVentes] = useState([]);
  const [clients, setClients] = useState([]);
  const [selectedClient, setSelectedClient] = useState(null);
  const [totalVentes, setTotalVentes] = useState(0);
  const [totalHT, setTotalHT] = useState(0);
  const [totalTVA, setTotalTVA] = useState(0);
  const [loading, setLoading] = useState(false);
  const [selectedVente, setSelectedVente] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const apiClient = useRef(new APIClient()).current;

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

      const today = new Date().toISOString().split("T")[0];

      // Filtrer les ventes du jour
      let todayVentes = allVentes.filter((v) => {
        const venteDate = v.date_vente?.split("T")[0];
        return venteDate === today;
      });

      // Filtrer par client si sélectionné
      if (selectedClient) {
        todayVentes = todayVentes.filter(v => v.client_id === selectedClient.value);
      }

      // Filtrer par recherche
      if (searchTerm) {
        todayVentes = todayVentes.filter(v =>
          v.numero_vente?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          v.client?.nom?.toLowerCase().includes(searchTerm.toLowerCase())
        );
      }

      setVentes(todayVentes);

      // Calculer les totaux
      const total = todayVentes.reduce((sum, v) => sum + parseFloat(v.total_ttc || 0), 0);
      const totalHt = todayVentes.reduce((sum, v) => sum + parseFloat(v.total_ht || 0), 0);
      const totalTva = todayVentes.reduce((sum, v) => sum + parseFloat(v.tva || 0), 0);
      
      setTotalVentes(total);
      setTotalHT(totalHt);
      setTotalTVA(totalTva);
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
  }, [selectedClient, searchTerm]);

  const clientOptions = clients.map(client => ({
    value: client.id,
    label: `${client.nom} ${client.email ? `(${client.email})` : ''} ${client.telephone ? `- ${client.telephone}` : ''}`
  }));

  const viewDetails = (vente) => {
    setSelectedVente(vente);
    setShowDetailModal(true);
  };

  const formatDate = (date) => {
    if (!date) return "N/A";
    return new Date(date).toLocaleDateString("fr-FR");
  };

  const formatPrice = (price) => {
    return parseFloat(price || 0).toFixed(2);
  };

  const formatTime = (date) => {
    if (!date) return "N/A";
    return new Date(date).toLocaleTimeString("fr-FR");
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

  const today = new Date().toLocaleDateString("fr-FR", {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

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
              Ventes du jour
            </BreadcrumbItem>
          </Breadcrumb>
        </div>

        <Card className="my-2 border-0 shadow-lg">
          <CardBody>
            <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
              <CardTitle className="text-decoration-none small mb-0 text-transform-none">
                <i className="fa-solid fa-calendar-day me-2"></i>
                Ventes du {today}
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

            {/* Cartes de totaux */}
            <Row className="mb-4">
              <Col md="4">
                <div className="bg-primary bg-opacity-10 p-3 rounded-2 text-center">
                  <i className="fa-solid fa-chart-line fa-2x text-primary mb-2"></i>
                  <h6 className="text-muted mb-1">Nombre de ventes</h6>
                  <h3 className="text-primary mb-0 fw-bold">{ventes.length}</h3>
                </div>
              </Col>
              <Col md="4">
                <div className="bg-success bg-opacity-10 p-3 rounded-2 text-center">
                  <i className="fa-solid fa-money-bill-wave fa-2x text-success mb-2"></i>
                  <h6 className="text-muted mb-1">Chiffre d'affaires</h6>
                  <h3 className="text-success mb-0 fw-bold">{formatPrice(totalVentes)} €</h3>
                </div>
              </Col>
              <Col md="4">
                <div className="bg-info bg-opacity-10 p-3 rounded-2 text-center">
                  <i className="fa-solid fa-receipt fa-2x text-info mb-2"></i>
                  <h6 className="text-muted mb-1">Ticket moyen</h6>
                  <h3 className="text-info mb-0 fw-bold">
                    {ventes.length > 0 ? formatPrice(totalVentes / ventes.length) : "0"} €
                  </h3>
                </div>
              </Col>
            </Row>

            {/* Filtres stylisés */}
            <div className="d-flex justify-content-between mb-4 flex-wrap gap-3">
              <div className="d-flex gap-3 align-items-center flex-wrap">
                {/* Filtre par client */}
                <div style={{ width: "300px" }}>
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
                disabled={loading}
                className="d-flex align-items-center gap-2"
              >
                {loading ? (
                  <>
                    <Spinner size="sm" className="me-2" />
                    Chargement...
                  </>
                ) : (
                  <>
                    <i className="fa-solid fa-rotate"></i>
                    <span>Actualiser</span>
                  </>
                )}
              </Button>
            </div>

            {/* Tableau des ventes */}
            <div className="mt-2">
              <Table bordered hover responsive className="align-middle">
                <thead className="table-light">
                  <tr>
                    <th>N° Vente</th>
                    <th>Client</th>
                    <th>Heure</th>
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
                      <td colSpan="8" className="text-center py-5">
                        <Spinner color="primary" />
                        <p className="mt-2 text-muted">Chargement des ventes...</p>
                      </td>
                    </tr>
                  ) : ventes.length === 0 ? (
                    <tr>
                      <td colSpan="8" className="text-center py-5 text-muted">
                        <i className="fa-solid fa-calendar-day fa-3x mb-3"></i>
                        <p>Aucune vente enregistrée aujourd'hui</p>
                        <Button
                          variant="primary btn-square"
                          size="sm"
                          onClick={() => navigate("/vente")}
                        >
                          <i className="fa-solid fa-plus me-2"></i>
                          Créer une vente
                        </Button>
                      </td>
                    </tr>
                  ) : (
                    ventes.map((vente) => (
                      <tr key={vente.id}>
                        <td className="fw-bold">
                          <span className="text-primary">
                            {vente.numero_vente || `VEN-${vente.id}`}
                          </span>
                        </td>
                        <td>{vente.client?.nom || "N/A"}</td>
                        <td>
                          <i className="fa-regular fa-clock me-1"></i>
                          {formatTime(vente.created_at || vente.date_vente)}
                        </td>
                        <td>
                          <Badge color={getStatutBadge(vente.statut_paiement)}>
                            {getStatutText(vente.statut_paiement)}
                          </Badge>
                        </td>
                        <td className="text-end">{formatPrice(vente.total_ht)} €</td>
                        <td className="text-end">{formatPrice(vente.tva)} €</td>
                        <td className="text-end fw-bold text-success">
                          {formatPrice(vente.total_ttc)} €
                        </td>
                        <td className="text-center">
                          <Button
                            variant='info btn-square'
                            size="sm"
                            onClick={() => viewDetails(vente)}
                            title="Détails"
                            className="me-1"
                          >
                            <i className="fa-solid fa-eye"></i>
                          </Button>
                          <Button
                            variant='secondary btn-square'
                            size="sm"
                            onClick={() => navigate(`/recu-vente/${vente.id}`)}
                            title="Voir le reçu"
                          >
                            <i className="fa-solid fa-receipt"></i>
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
                {ventes.length > 0 && (
                  <tfoot className="table-light">
                    <tr className="fw-bold">
                      <td colSpan="4" className="text-end">Totaux :</td>
                      <td className="text-end">{formatPrice(totalHT)} €</td>
                      <td className="text-end">{formatPrice(totalTVA)} €</td>
                      <td className="text-end text-success">{formatPrice(totalVentes)} €</td>
                      <td></td>
                    </tr>
                  </tfoot>
                )}
              </Table>
            </div>
          </CardBody>
        </Card>

        {/* Modal Détails Vente stylisé */}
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
                        Informations vente
                      </h6>
                      <p className="mb-2"><strong>Date:</strong> {formatDate(selectedVente.date_vente)}</p>
                      <p className="mb-2"><strong>Heure:</strong> {formatTime(selectedVente.created_at)}</p>
                      <p className="mb-0">
                        <strong>Statut:</strong>{" "}
                        <Badge color={getStatutBadge(selectedVente.statut_paiement)}>
                          {getStatutText(selectedVente.statut_paiement)}
                        </Badge>
                      </p>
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
                          <td className="text-end">{formatPrice(detail.prix_unitaire_vente || detail.prix_unitaire)} €</td>
                          <td className="text-end fw-bold">
                            {formatPrice(detail.total_ligne || detail.total)} €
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

                {/* Informations de paiement si paiement partiel ou différé */}
                {(selectedVente.statut_paiement === "partiel" || selectedVente.statut_paiement === "en_attente") && (
                  <>
                    <hr className="my-4" />
                    <div className="bg-warning bg-opacity-10 p-3 rounded-2">
                      <h6 className="fw-bold mb-2">
                        <i className="fa-solid fa-clock me-2"></i>
                        Informations de paiement
                      </h6>
                      {selectedVente.montant_recu > 0 && (
                        <p className="mb-1"><strong>Montant reçu:</strong> {formatPrice(selectedVente.montant_recu)} €</p>
                      )}
                      {selectedVente.montant_restant > 0 && (
                        <p className="mb-1"><strong>Reste à payer:</strong> <span className="text-danger">{formatPrice(selectedVente.montant_restant)} €</span></p>
                      )}
                      {selectedVente.date_echeance && (
                        <p className="mb-0"><strong>Date d'échéance:</strong> {formatDate(selectedVente.date_echeance)}</p>
                      )}
                    </div>
                  </>
                )}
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
      </Container>
    </>
  );
};

export default VentesJournalieres;