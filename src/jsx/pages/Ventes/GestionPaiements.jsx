// GestionPaiements.jsx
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
import { APIClient } from "../../../services/api_helper";
import { ToastContainer, toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const GestionPaiements = () => {
  const navigate = useNavigate();
  const [ventes, setVentes] = useState([]);
  const [filteredVentes, setFilteredVentes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [selectedVente, setSelectedVente] = useState(null);
  const [showPaiementModal, setShowPaiementModal] = useState(false);
  const [showHistoriqueModal, setShowHistoriqueModal] = useState(false);
  const [historique, setHistorique] = useState([]);
  
  // États pour les filtres
  const [searchClient, setSearchClient] = useState("");
  const [searchNumero, setSearchNumero] = useState("");
  
  const [paiementInfo, setPaiementInfo] = useState({
    montant_paye: "",
    mode_paiement: "especes",
    reference_paiement: "",
    date_paiement: new Date().toISOString().split("T")[0],
    notes: ""
  });

  const apiClient = useRef(new APIClient()).current;

  useEffect(() => {
    loadVentes();
  }, []);

  // Filtrer les ventes quand les critères changent
  useEffect(() => {
    filterVentes();
  }, [searchClient, searchNumero, ventes]);

  const filterVentes = () => {
    if (!ventes || ventes.length === 0) {
      setFilteredVentes([]);
      return;
    }
    
    let filtered = [...ventes];
    
    // Filtre par nom de client
    if (searchClient && searchClient.trim() !== "") {
      filtered = filtered.filter(vente => 
        vente.client && vente.client.nom && 
        vente.client.nom.toLowerCase().includes(searchClient.toLowerCase())
      );
    }
    
    // Filtre par numéro de facture
    if (searchNumero && searchNumero.trim() !== "") {
      filtered = filtered.filter(vente => 
        vente.numero_vente && 
        vente.numero_vente.toLowerCase().includes(searchNumero.toLowerCase())
      );
    }
    
    setFilteredVentes(filtered);
  };

  const loadVentes = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get("/paiements/ventes-impayer-partiel");
      if (res && res.success) {
        setVentes(res.data);
        setFilteredVentes(res.data);
      }
    } catch (error) {
      console.error("Erreur:", error);
      toast.error("Erreur de chargement");
    } finally {
      setLoading(false);
    }
  };

  const openPaiementModal = (vente) => {
    setSelectedVente(vente);
    const montantRestant = parseFloat(vente.montant_restant);
    setPaiementInfo({
      montant_paye: montantRestant.toString(),
      mode_paiement: "especes",
      reference_paiement: "",
      date_paiement: new Date().toISOString().split("T")[0],
      notes: ""
    });
    setShowPaiementModal(true);
  };

  const openHistoriqueModal = async (vente) => {
    setSelectedVente(vente);
    setLoading(true);
    try {
      const res = await apiClient.get(`/paiements/historique/${vente.id}`);
      if (res && res.success) {
        setHistorique(res.data);
        setShowHistoriqueModal(true);
      }
    } catch (error) {
      toast.error("Erreur de chargement de l'historique");
    } finally {
      setLoading(false);
    }
  };

  const handleClearFilters = () => {
    setSearchClient("");
    setSearchNumero("");
  };

  const handleEnregistrerPaiement = async () => {
    const montantPaye = parseFloat(paiementInfo.montant_paye);
    const montantRestant = parseFloat(selectedVente.montant_restant);

    if (isNaN(montantPaye) || montantPaye <= 0) {
      toast.warning("Veuillez saisir un montant valide");
      return;
    }

    if (montantPaye > montantRestant) {
      toast.warning(`Le montant ne peut pas dépasser ${montantRestant.toFixed(2)} €`);
      return;
    }

    setSaving(true);

    try {
      const response = await apiClient.create("/paiements/enregistrer", {
        vente_id: selectedVente.id,
        montant_paye: montantPaye,
        mode_paiement: paiementInfo.mode_paiement,
        reference_paiement: paiementInfo.reference_paiement,
        date_paiement: paiementInfo.date_paiement,
        notes: paiementInfo.notes
      });

      if (response && response.success) {
        toast.success("Paiement enregistré avec succès");
        setShowPaiementModal(false);
        await loadVentes();
        
        if (response.data.vente && response.data.vente.id) {
          navigate(`/recu-vente/${response.data.vente.id}`);
        }
      }
    } catch (error) {
      console.error("Erreur:", error);
      toast.error(error.response?.data?.message || "Erreur lors de l'enregistrement");
    } finally {
      setSaving(false);
    }
  };

  const handleMontantChange = (value) => {
    let cleanValue = value.replace(',', '.');
    if (cleanValue === '' || cleanValue === '.') {
      setPaiementInfo({...paiementInfo, montant_paye: ''});
      return;
    }
    const numValue = parseFloat(cleanValue);
    if (!isNaN(numValue)) {
      setPaiementInfo({...paiementInfo, montant_paye: numValue.toString()});
    }
  };

  const formatDate = (date) => {
    if (!date) return "N/A";
    return new Date(date).toLocaleDateString("fr-FR");
  };

  const formatPrice = (price) => {
    const num = parseFloat(price || 0);
    return num.toFixed(2);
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

  // Calculer le total déjà payé pour une vente
  const getTotalDejaPaye = (vente) => {
    if (vente.paiements && vente.paiements.length > 0) {
      return vente.paiements.reduce((sum, p) => sum + parseFloat(p.montant_paye || 0), 0);
    }
    return vente.total_deja_paye || 0;
  };

  return (
    <>
      <ToastContainer />
      <Container fluid className="mt-3">
        <div className="bg-white px-4 py-3 rounded-2 shadow-lg d-flex align-items-center mb-4">
          <Breadcrumb listTag="div" className="mb-0 d-flex align-items-center w-100">
            <BreadcrumbItem href="#" tag="a" className="text-secondary text-decoration-none small">
              Dashboard
            </BreadcrumbItem>
            <BreadcrumbItem active tag="span" className="text-primary fw-bold small ms-1">
              Gestion des paiements
            </BreadcrumbItem>
          </Breadcrumb>
        </div>

        <Card className="my-2 border-0 shadow-lg">
          <CardBody>
            <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
              <CardTitle className="text-decoration-none small mb-0 text-transform-none">
                💰 Ventes avec paiements en attente
              </CardTitle>
              <Button variant="primary btn-square" onClick={loadVentes} disabled={loading}>
                {loading ? (
                  <>
                    <Spinner size="sm" className="me-2" />
                    Chargement...
                  </>
                ) : (
                  <>
                    <i className="fa-solid fa-rotate me-2"></i>
                    Actualiser
                  </>
                )}
              </Button>
            </div>

            {/* Filtres */}
            <div className="row mb-4">
              <div className="col-md-5">
                <Label className="fw-semibold mb-2">
                  <i className="fa-solid fa-user me-2"></i>
                  Filtrer par client
                </Label>
                <Input
                  type="text"
                  placeholder="Rechercher par nom de client..."
                  value={searchClient}
                  onChange={(e) => setSearchClient(e.target.value)}
                  className="form-control border-2 shadow-none rounded-2"
                />
              </div>
              <div className="col-md-5">
                <Label className="fw-semibold mb-2">
                  <i className="fa-solid fa-hashtag me-2"></i>
                  Filtrer par numéro de facture
                </Label>
                <Input
                  type="text"
                  placeholder="Rechercher par numéro de facture..."
                  value={searchNumero}
                  onChange={(e) => setSearchNumero(e.target.value)}
                  className="form-control border-2 shadow-none rounded-2"
                />
              </div>
              <div className="col-md-2 d-flex align-items-end">
                <Button 
                  variant="outline-secondary" 
                  onClick={handleClearFilters}
                  className="w-100"
                >
                  <i className="fa-solid fa-eraser me-2"></i>
                  Effacer
                </Button>
              </div>
            </div>

            {/* Résultat du filtre */}
            {(searchClient || searchNumero) && (
              <div className="mb-3 text-muted">
                <i className="fa-solid fa-filter me-2"></i>
                {filteredVentes.length} résultat(s) trouvé(s)
              </div>
            )}

            <div className="mt-2">
              <Table bordered hover responsive>
                <thead className="table-light">
                  <tr>
                    <th>N° Facture</th>
                    <th>Client</th>
                    <th>Date vente</th>
                    <th>Date échéance</th>
                    <th className="text-end">Total TTC</th>
                    <th className="text-end">Déjà payé</th>
                    <th className="text-end">Reste à payer</th>
                    <th>Statut</th>
                    <th className="text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="9" className="text-center py-5">
                        <Spinner color="primary" />
                        <p className="mt-2">Chargement des ventes...</p>
                      </td>
                    </tr>
                  ) : filteredVentes.length === 0 ? (
                    <tr>
                      <td colSpan="9" className="text-center py-5 text-muted">
                        <i className="fa-solid fa-search fa-3x mb-3"></i>
                        <p>Aucune vente trouvée</p>
                        {(searchClient || searchNumero) && (
                          <Button variant="link" onClick={handleClearFilters}>
                            Effacer les filtres
                          </Button>
                        )}
                      </td>
                    </tr>
                  ) : (
                    filteredVentes.map((vente) => {
                      const totalDejaPaye = getTotalDejaPaye(vente);
                      const resteAPayer = parseFloat(vente.total_ttc) - totalDejaPaye;
                      
                      return (
                        <tr key={vente.id}>
                          <td className="fw-bold">{vente.numero_vente}</td>
                          <td>{vente.client?.nom || "N/A"}</td>
                          <td>{formatDate(vente.date_vente)}</td>
                          <td className={vente.date_echeance && new Date(vente.date_echeance) < new Date() ? "text-danger fw-bold" : ""}>
                            {formatDate(vente.date_echeance)}
                            {vente.date_echeance && new Date(vente.date_echeance) < new Date() && (
                              <i className="fa-solid fa-circle-exclamation ms-2" title="Échéance dépassée"></i>
                            )}
                          </td>
                          <td className="text-end fw-bold">{formatPrice(vente.total_ttc)} €</td>
                          <td className="text-end text-success">{formatPrice(totalDejaPaye)} €</td>
                          <td className="text-end text-danger fw-bold">{formatPrice(resteAPayer)} €</td>
                          <td>
                            <Badge color={getStatutBadge(vente.statut_paiement)}>
                              {getStatutText(vente.statut_paiement)}
                            </Badge>
                          </td>
                          <td className="text-center">
                            <Button
                              variant="success btn-square"
                              size="sm"
                              onClick={() => openPaiementModal(vente)}
                              title="Enregistrer un paiement"
                              className="me-1"
                            >
                              <i className="fa-solid fa-money-bill-wave"></i>
                            </Button>
                            <Button
                              variant="info btn-square"
                              size="sm"
                              onClick={() => openHistoriqueModal(vente)}
                              title="Historique des paiements"
                            >
                              <i className="fa-solid fa-clock-rotate-left"></i>
                            </Button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
                {filteredVentes.length > 0 && (
                  <tfoot className="table-light">
                    <tr>
                      <td colSpan="4" className="text-end fw-bold">Totaux:</td>
                      <td className="text-end fw-bold">
                        {formatPrice(filteredVentes.reduce((sum, v) => sum + parseFloat(v.total_ttc || 0), 0))} €
                      </td>
                      <td className="text-end fw-bold text-success">
                        {formatPrice(filteredVentes.reduce((sum, v) => sum + getTotalDejaPaye(v), 0))} €
                      </td>
                      <td className="text-end fw-bold text-danger">
                        {formatPrice(filteredVentes.reduce((sum, v) => sum + (parseFloat(v.total_ttc || 0) - getTotalDejaPaye(v)), 0))} €
                      </td>
                      <td colSpan="2"></td>
                    </tr>
                  </tfoot>
                )}
              </Table>
            </div>
          </CardBody>
        </Card>

        {/* Modal d'enregistrement de paiement - inchangé */}
        <Modal
          isOpen={showPaiementModal}
          toggle={() => setShowPaiementModal(false)}
          size="md"
          centered
        >
          <ModalHeader toggle={() => setShowPaiementModal(false)}>
            <div>
              <h5 className="fw-bold mb-0">Enregistrer un paiement</h5>
              <small className="text-muted">
                Facture N° {selectedVente?.numero_vente}
              </small>
            </div>
          </ModalHeader>
          <ModalBody>
            {selectedVente && (
              <>
                <div className="bg-light p-3 rounded-2 mb-4">
                  <Row>
                    <Col md="6">
                      <p className="mb-1"><strong>Client:</strong> {selectedVente.client?.nom}</p>
                      <p className="mb-0"><strong>Total TTC:</strong> {formatPrice(selectedVente.total_ttc)} €</p>
                    </Col>
                    <Col md="6">
                      <p className="mb-1"><strong>Reste à payer:</strong> <span className="text-danger fw-bold">{formatPrice(selectedVente.montant_restant)} €</span></p>
                      <p className="mb-0"><strong>Échéance:</strong> {formatDate(selectedVente.date_echeance)}</p>
                    </Col>
                  </Row>
                </div>

                <div className="mb-3">
                  <Label className="fw-semibold">Montant payé (€)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={paiementInfo.montant_paye}
                    onChange={(e) => handleMontantChange(e.target.value)}
                    className="form-control-lg"
                    placeholder="0.00"
                  />
                  <small className="text-muted">
                    Montant maximum: {formatPrice(selectedVente.montant_restant)} €
                  </small>
                </div>

                <div className="mb-3">
                  <Label className="fw-semibold">Mode de paiement</Label>
                  <select
                    className="form-select form-select-lg"
                    value={paiementInfo.mode_paiement}
                    onChange={(e) => setPaiementInfo({...paiementInfo, mode_paiement: e.target.value})}
                  >
                    <option value="especes">💵 Espèces</option>
                    <option value="carte">💳 Carte bancaire</option>
                    <option value="virement">🏦 Virement</option>
                    <option value="cheque">📝 Chèque</option>
                  </select>
                </div>

                <div className="mb-3">
                  <Label className="fw-semibold">Date du paiement</Label>
                  <Input
                    type="date"
                    value={paiementInfo.date_paiement}
                    onChange={(e) => setPaiementInfo({...paiementInfo, date_paiement: e.target.value})}
                  />
                </div>

                <div className="mb-3">
                  <Label className="fw-semibold">Référence (optionnel)</Label>
                  <Input
                    placeholder="N° chèque, référence virement..."
                    value={paiementInfo.reference_paiement}
                    onChange={(e) => setPaiementInfo({...paiementInfo, reference_paiement: e.target.value})}
                  />
                </div>

                <div className="mb-3">
                  <Label className="fw-semibold">Notes (optionnel)</Label>
                  <Input
                    type="textarea"
                    rows="2"
                    placeholder="Informations complémentaires..."
                    value={paiementInfo.notes}
                    onChange={(e) => setPaiementInfo({...paiementInfo, notes: e.target.value})}
                  />
                </div>
              </>
            )}
          </ModalBody>
          <ModalFooter>
            <Button variant="danger" onClick={() => setShowPaiementModal(false)} disabled={saving}>
              Annuler
            </Button>
            <Button variant="success" onClick={handleEnregistrerPaiement} disabled={saving}>
              {saving ? (
                <>
                  <Spinner size="sm" className="me-2" />
                  Enregistrement...
                </>
              ) : (
                <>
                  <i className="fa-solid fa-check me-2"></i>
                  Enregistrer le paiement
                </>
              )}
            </Button>
          </ModalFooter>
        </Modal>

        {/* Modal Historique des paiements - inchangé */}
        <Modal
          isOpen={showHistoriqueModal}
          toggle={() => setShowHistoriqueModal(false)}
          size="lg"
          centered
        >
          <ModalHeader toggle={() => setShowHistoriqueModal(false)}>
            <div>
              <h5 className="fw-bold mb-0">Historique des paiements</h5>
              <small className="text-muted">
                Facture N° {selectedVente?.numero_vente}
              </small>
            </div>
          </ModalHeader>
          <ModalBody>
            {historique.length === 0 ? (
              <div className="text-center py-4">
                <i className="fa-solid fa-history fa-3x text-muted mb-3"></i>
                <p>Aucun paiement enregistré</p>
              </div>
            ) : (
              <Table bordered responsive size="sm">
                <thead className="table-light">
                  <tr>
                    <th>Date</th>
                    <th>Montant</th>
                    <th>Mode</th>
                    <th>Référence</th>
                    <th>Reste après</th>
                    <th>Enregistré par</th>
                  </tr>
                </thead>
                <tbody>
                  {historique.map((paiement) => (
                    <tr key={paiement.id}>
                      <td>{formatDate(paiement.date_paiement)}</td>
                      <td className="text-success fw-bold">{formatPrice(paiement.montant_paye)} €</td>
                      <td>{paiement.mode_paiement}</td>
                      <td>{paiement.reference_paiement || "-"}</td>
                      <td>{formatPrice(paiement.montant_restant_apres)} €</td>
                      <td>{paiement.created_by?.name || "N/A"}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="table-light">
                  <tr>
                    <td colSpan="5" className="text-end fw-bold">Total payé:</td>
                    <td className="text-success fw-bold">
                      {formatPrice(historique.reduce((sum, p) => sum + parseFloat(p.montant_paye), 0))} €
                    </td>
                  </tr>
                </tfoot>
              </Table>
            )}
          </ModalBody>
          <ModalFooter>
            <Button variant="secondary" onClick={() => setShowHistoriqueModal(false)}>
              Fermer
            </Button>
          </ModalFooter>
        </Modal>
      </Container>
    </>
  );
};

export default GestionPaiements;