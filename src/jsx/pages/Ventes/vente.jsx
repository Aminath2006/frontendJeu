import React, { useState, useRef, useEffect } from "react";
import {
  Container,
  Table,
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Input,
  Label,
  Card,
  CardBody,
  CardTitle,
  Breadcrumb,
  BreadcrumbItem,
} from "reactstrap";
import { Button } from 'react-bootstrap';
import Select from "react-select";
import { APIClient } from "../../../services/api_helper";
import { ToastContainer, toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const VenteManager = () => {
  const navigate = useNavigate();
  const [produits, setProduits] = useState([]);
  const [clients, setClients] = useState([]);
  const [selectedClient, setSelectedClient] = useState(null);
  const [dateVente, setDateVente] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [showProductModal, setShowProductModal] = useState(false);
  const [showClientModal, setShowClientModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [newProduct, setNewProduct] = useState({
    nom: "",
    quantite: "",
    prix_unitaire: "",
  });
  const [newClient, setNewClient] = useState({
    nom: "",
    email: "",
    telephone: "",
  });
  const [paymentInfo, setPaymentInfo] = useState({
    typePaiement: "",
    montantRecu: "",
    dateEcheance: "",
    montantRestant: 0,
  });
  const [loading, setLoading] = useState(false);

  const apiClient = useRef(new APIClient()).current;

  // Calcul des totaux avec gestion des valeurs vides
  const totalHT = produits.reduce((sum, p) => {
    const quantite = Number(p.quantite) || 0;
    const prix = Number(p.prix_unitaire) || 0;
    return sum + (quantite * prix);
  }, 0);
  
  const totalTTC = totalHT * 1.2;
  const montantRecu = Number(paymentInfo.montantRecu) || 0;
  const monnaie = montantRecu - totalTTC;
  const montantRestant = totalTTC - montantRecu;

  // Charger clients
  useEffect(() => {
    loadClients();
  }, []);

  const loadClients = async () => {
    const res = await apiClient.get("/clients");
    if (res && res.data) setClients(res.data);
  };

  // Ajouter produit
  const handleAddProduct = () => {
    if (!newProduct.nom) {
      toast.warning("Nom du produit requis");
      return;
    }
    
    const quantite = Number(newProduct.quantite);
    const prix = Number(newProduct.prix_unitaire);
    
    if (isNaN(quantite) || quantite <= 0) {
      toast.warning("Quantité valide requise");
      return;
    }
    
    if (isNaN(prix) || prix <= 0) {
      toast.warning("Prix unitaire valide requis");
      return;
    }
    
    setProduits([...produits, { 
      ...newProduct, 
      id: Date.now(),
      quantite: quantite,
      prix_unitaire: prix
    }]);
    setNewProduct({ nom: "", quantite: "", prix_unitaire: "" });
    setShowProductModal(false);
    toast.success("Produit ajouté au panier");
  };

  // Modifier quantité
  const updateQuantity = (id, value) => {
    setProduits(
      produits.map((p) =>
        p.id === id ? { ...p, quantite: value } : p,
      ),
    );
  };

  // Modifier prix
  const updatePrice = (id, value) => {
    setProduits(
      produits.map((p) =>
        p.id === id ? { ...p, prix_unitaire: value } : p,
      ),
    );
  };

  // Supprimer produit
  const deleteProduct = (id) => {
    setProduits(produits.filter((p) => p.id !== id));
  };

  // Créer client
  const handleCreateClient = async () => {
    if (!newClient.nom) {
      toast.warning("Nom du client requis");
      return;
    }
    const res = await apiClient.create("/clients", newClient);
    if (res && res.success) {
      toast.success("Client créé");
      loadClients();
      setSelectedClient({ value: res.data.id, label: res.data.nom });
      setShowClientModal(false);
      setNewClient({ nom: "", email: "", telephone: "" });
    }
  };

  // Options pour le select client
  const clientOptions = clients.map((client) => ({
    value: client.id,
    label: `${client.nom} ${client.email ? `(${client.email})` : ''} ${client.telephone ? `- ${client.telephone}` : ''}`,
  }));

  // Gérer le changement de type de paiement
  const handleTypePaiementChange = (value) => {
    setPaymentInfo({
      typePaiement: value,
      montantRecu: "",
      dateEcheance: "",
      montantRestant: 0,
    });
  };

  // Ouvrir modal de paiement
  const handleSaveVente = () => {
    if (!selectedClient) {
      toast.warning("Sélectionnez un client");
      return;
    }

    if (produits.length === 0) {
      toast.warning("Ajoutez des produits");
      return;
    }

    setShowPaymentModal(true);
  };

  // Valider la vente selon le type de paiement
  const confirmVente = async () => {
    if (!paymentInfo.typePaiement) {
      toast.warning("Sélectionnez un mode de paiement");
      return;
    }

    // Validation selon le type de paiement
    if (paymentInfo.typePaiement === "paiement_total") {
      if (montantRecu < totalTTC) {
        toast.warning("Le montant reçu doit être égal au total TTC");
        return;
      }
    } else if (paymentInfo.typePaiement === "paiement_partiel") {
      if (montantRecu <= 0 || montantRecu >= totalTTC) {
        toast.warning("Le montant de l'acompte doit être supérieur à 0 et inférieur au total");
        return;
      }
      if (!paymentInfo.dateEcheance) {
        toast.warning("Veuillez sélectionner une date d'échéance pour le paiement du reste");
        return;
      }
    } else if (paymentInfo.typePaiement === "paiement_differe") {
      if (!paymentInfo.dateEcheance) {
        toast.warning("Veuillez sélectionner une date d'échéance");
        return;
      }
    }

    if (!selectedClient || !selectedClient.value) {
      toast.warning("Veuillez sélectionner un client");
      setShowPaymentModal(false);
      return;
    }

    setLoading(true);

    const data = {
      date_vente: dateVente,
      produits: produits.map((p) => ({
        nom: p.nom,
        quantite: Number(p.quantite),
        prix_unitaire: Number(p.prix_unitaire),
      })),
      client_id: selectedClient.value,
      type_paiement: paymentInfo.typePaiement,
      montant_recu: paymentInfo.typePaiement === "paiement_differe" ? 0 : montantRecu,
      date_echeance: paymentInfo.dateEcheance || null,
      montant_restant: paymentInfo.typePaiement === "paiement_partiel" ? montantRestant : 
                      paymentInfo.typePaiement === "paiement_differe" ? totalTTC : 0,
      statut_paiement: paymentInfo.typePaiement === "paiement_total" ? "paye" : "en_attente"
    };

    try {
      const res = await apiClient.create("/ventes", data);
      if (res && res.success) {
        toast.success("Vente enregistrée avec succès");
        setShowPaymentModal(false);
        resetVente();
        navigate(`/recu-vente/${res.data.id}`);
      } else {
        toast.error(res?.message || "Erreur lors de l'enregistrement");
      }
    } catch (error) {
      console.error("Erreur:", error);
      toast.error(error.response?.data?.message || "Erreur lors de l'enregistrement");
    } finally {
      setLoading(false);
    }
  };

  // Réinitialiser la vente
  const resetVente = () => {
    setProduits([]);
    setSelectedClient(null);
    setPaymentInfo({
      typePaiement: "",
      montantRecu: "",
      dateEcheance: "",
      montantRestant: 0,
    });
    setDateVente(new Date().toISOString().split("T")[0]);
  };

  // Rendu conditionnel du formulaire de paiement
  const renderPaymentForm = () => {
    switch(paymentInfo.typePaiement) {
      case "paiement_total":
        return (
          <>
            <div className="mb-3">
              <Label className="form-label fw-semibold text-secondary small mb-1">
                Montant reçu
              </Label>
              <Input
                type="number"
                step="0.01"
                placeholder="0.00"
                className="form-control-lg border-2 shadow-none rounded-2"
                value={paymentInfo.montantRecu}
                onChange={(e) => {
                  setPaymentInfo({ ...paymentInfo, montantRecu: e.target.value });
                }}
              />
              {montantRecu < totalTTC && montantRecu > 0 && (
                <small className="text-danger">
                  Il manque {(totalTTC - montantRecu).toFixed(2)} €
                </small>
              )}
            </div>

            {montantRecu >= totalTTC && montantRecu > 0 && (
              <div className="alert alert-success">
                <i className="fa fa-money-bill-wave me-2"></i>
                <strong>Monnaie à rendre :</strong> {monnaie.toFixed(2)} €
              </div>
            )}
          </>
        );

      case "paiement_partiel":
        return (
          <>
            <div className="mb-3">
              <Label className="form-label fw-semibold text-secondary small mb-1">
                Montant de l'acompte
              </Label>
              <Input
                type="number"
                step="0.01"
                placeholder="0.00"
                className="form-control-lg border-2 shadow-none rounded-2"
                value={paymentInfo.montantRecu}
                onChange={(e) => {
                  setPaymentInfo({ ...paymentInfo, montantRecu: e.target.value });
                }}
              />
            </div>

            <div className="mb-3">
              <Label className="form-label fw-semibold text-secondary small mb-1">
                Date d'échéance pour le reste du paiement
              </Label>
              <Input
                type="date"
                className="form-control-lg border-2 shadow-none rounded-2"
                value={paymentInfo.dateEcheance}
                onChange={(e) => {
                  setPaymentInfo({ ...paymentInfo, dateEcheance: e.target.value });
                }}
                min={new Date().toISOString().split("T")[0]}
              />
              <small className="text-muted">
                Le client devra payer le reste avant cette date
              </small>
            </div>

            {montantRecu > 0 && montantRecu < totalTTC && (
              <div className="alert alert-info">
                <i className="fa fa-info-circle me-2"></i>
                <strong>Récapitulatif :</strong>
                <br />
                • Acompte payé : {montantRecu.toFixed(2)} €
                <br />
                • Reste à payer : {montantRestant.toFixed(2)} €
                <br />
                • Date limite : {paymentInfo.dateEcheance || "Non définie"}
              </div>
            )}

            {montantRecu >= totalTTC && (
              <div className="alert alert-warning">
                <i className="fa fa-exclamation-triangle me-2"></i>
                Pour un paiement total, veuillez sélectionner "Payer maintenant"
              </div>
            )}
          </>
        );

      case "paiement_differe":
        return (
          <>
            <div className="mb-3">
              <Label className="form-label fw-semibold text-secondary small mb-1">
                Date d'échéance
              </Label>
              <Input
                type="date"
                className="form-control-lg border-2 shadow-none rounded-2"
                value={paymentInfo.dateEcheance}
                onChange={(e) => {
                  setPaymentInfo({ ...paymentInfo, dateEcheance: e.target.value });
                }}
                min={new Date().toISOString().split("T")[0]}
              />
            </div>

            <div className="alert alert-warning">
              <i className="fa fa-clock-o me-2"></i>
              <strong>Paiement différé :</strong> Le client devra payer la totalité 
              de {totalTTC.toFixed(2)} € avant le {paymentInfo.dateEcheance || "..."}
            </div>
          </>
        );

      default:
        return null;
    }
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
              Nouvelle vente
            </BreadcrumbItem>
          </Breadcrumb>
        </div>

        <Card className="my-2 border-0 shadow-lg">
          <CardBody>
            <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
              <CardTitle className="text-decoration-none small mb-0 text-transform-none">
                <i className="fa fa-shopping-cart me-2"></i>
                Nouvelle vente
              </CardTitle>
            </div>

            {/* Informations client */}
            <div className="d-flex justify-content-between mb-4 flex-wrap gap-3">
              <div className="d-flex gap-3 align-items-center flex-wrap">
                <div style={{ width: "300px" }}>
                  <Select
                    options={clientOptions}
                    value={selectedClient}
                    onChange={setSelectedClient}
                    placeholder="Rechercher un client..."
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
                
                <Button
                  variant='success btn-square'
                  
                  onClick={() => setShowClientModal(true)}
                  className="d-flex align-items-center gap-2"
                >
                 <i className="fa-solid fa-plus"></i>
                  <span>Nouveau client</span>
                </Button>

                <Input
                  type="date"
                  value={dateVente}
                  onChange={(e) => setDateVente(e.target.value)}
                  style={{ width: "150px", }}
                  className="form-control border-2 shadow-none rounded-2"
                />

                <Button
                  variant='primary btn-square'
                  
                  onClick={() => setShowProductModal(true)}
                  className="d-flex align-items-center gap-2"
                >
                  <i className="fa-solid fa-plus"></i>
                  <span>Ajouter produit</span>
                </Button>
              </div>
            </div>

            {/* Tableau produits */}
            <div className="mt-2">
              <Table bordered hover responsive>
                <thead className="table-light">
                  <tr>
                    <th>Produit</th>
                    <th className="text-center">Quantité</th>
                    <th className="text-end">Prix U. (€)</th>
                    <th className="text-end">Total (€)</th>
                    <th className="text-center">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {produits.map((p) => (
                    <tr key={p.id}>
                      <td className="fw-bold">{p.nom}</td>
                      <td style={{ width: "120px" }}>
                        <Input
                          type="number"
                          value={p.quantite === 0 ? '' : p.quantite}
                          onChange={(e) => updateQuantity(p.id, e.target.value)}
                          className="text-center"
                          step="1"
                          min="0"
                          placeholder="0"
                        />
                      </td>
                      <td className="text-end">
                        <Input
                          type="number"
                          value={p.prix_unitaire === 0 ? '' : p.prix_unitaire}
                          onChange={(e) => updatePrice(p.id, e.target.value)}
                          style={{ width: "120px", textAlign: "right" }}
                          step="0.01"
                          min="0"
                          placeholder="0.00"
                        />
                      </td>
                      <td className="text-end fw-bold text-primary">
                        {((Number(p.quantite) || 0) * (Number(p.prix_unitaire) || 0)).toFixed(2)} €
                      </td>
                      <td className="text-center">
                        <Button
                          variant='danger btn-square'
                          size="sm"
                          onClick={() => deleteProduct(p.id)}
                        >
                          <i className="fa fa-trash-alt"></i>
                        </Button>
                      </td>
                    </tr>
                  ))}
                  {produits.length === 0 && (
                    <tr>
                      <td colSpan="5" className="text-center py-5 text-muted">
                        <i className="fa fa-inbox fs-1"></i>
                        <p className="mt-2">Aucun produit dans le panier</p>
                      </td>
                    </tr>
                  )}
                </tbody>
                {produits.length > 0 && (
                  <tfoot>
                    <tr className="table-light">
                      <td colSpan="3" className="text-end fw-bold">
                        Total HT :
                      </td>
                      <td colSpan="2" className="text-end fw-bold">
                        {totalHT.toFixed(2)} €
                      </td>
                    </tr>
                    <tr className="table-light">
                      <td colSpan="3" className="text-end fw-bold">
                        TVA (20%) :
                      </td>
                      <td colSpan="2" className="text-end">
                        {(totalHT * 0.2).toFixed(2)} €
                      </td>
                    </tr>
                    <tr className="table-active">
                      <td colSpan="3" className="text-end fw-bold fs-5">
                        Total TTC :
                      </td>
                      <td colSpan="2" className="text-end fw-bold text-success fs-5">
                        {totalTTC.toFixed(2)} €
                      </td>
                    </tr>
                  </tfoot>
                )}
              </Table>
            </div>

            {/* Bouton encaisser */}
            <div className="d-flex justify-content-end gap-3 mt-3">
              <Button
                variant="secondary"
                onClick={() => navigate("/liste-vente")}
              >
                <i className="fa fa-times"></i> Annuler
              </Button>
              <Button
                color="primary"
                onClick={handleSaveVente}
                disabled={produits.length === 0 || !selectedClient}
                className="d-flex align-items-center gap-2"
              >
                <i className="fa fa-cash-register"></i>
                <span>Procéder au paiement</span>
              </Button>
            </div>
          </CardBody>
        </Card>

        {/* Modal Ajouter Produit */}
        <Modal
          isOpen={showProductModal}
          toggle={() => setShowProductModal(false)}
          centered
          className="border-0"
          contentClassName="rounded-3 shadow-lg border-0"
        >
          <ModalHeader
            toggle={() => setShowProductModal(false)}
            className="border-bottom-0 pb-0 pt-4 px-4"
          >
            <h5 className="fw-bold text-dark mb-0">Ajouter un produit</h5>
            <small className="text-muted d-block mt-1 fw-normal">
              Saisissez les informations du produit
            </small>
          </ModalHeader>

          <ModalBody className="px-4 py-4">
            <div className="mb-3">
              <Label className="form-label fw-semibold text-secondary small mb-1">
                Nom du produit
              </Label>
              <Input
                placeholder="Ex: Ordinateur portable"
                className="form-control-lg border-2 shadow-none rounded-2"
                value={newProduct.nom}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, nom: e.target.value })
                }
              />
            </div>

            <div className="row g-3">
              <div className="col-6">
                <Label className="form-label fw-semibold text-secondary small mb-1">
                  Quantité
                </Label>
                <Input
                  type="number"
                  placeholder="1"
                  className="form-control-lg border-2 shadow-none rounded-2"
                  value={newProduct.quantite}
                  onChange={(e) => {
                    setNewProduct({ ...newProduct, quantite: e.target.value });
                  }}
                  min="1"
                  step="1"
                />
              </div>

              <div className="col-6">
                <Label className="form-label fw-semibold text-secondary small mb-1">
                  Prix unitaire (€)
                </Label>
                <Input
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  className="form-control-lg border-2 shadow-none rounded-2"
                  value={newProduct.prix_unitaire}
                  onChange={(e) => {
                    setNewProduct({ ...newProduct, prix_unitaire: e.target.value });
                  }}
                  min="0"
                />
              </div>
            </div>
          </ModalBody>

          <ModalFooter className="border-top-0 pt-0 pb-4 px-4 d-flex justify-content-end gap-2">
            <Button
              variant="danger btn-square"
              onClick={() => setShowProductModal(false)}
            >
              Annuler
            </Button>
            <Button
              color="primary"
              onClick={handleAddProduct}
            >
              <i className="fa fa-cart-plus me-2"></i>
              Ajouter au panier
            </Button>
          </ModalFooter>
        </Modal>

        {/* Modal Nouveau Client */}
        <Modal
          isOpen={showClientModal}
          toggle={() => setShowClientModal(false)}
          centered
          className="border-0"
          contentClassName="rounded-3 shadow-lg border-0"
        >
          <ModalHeader
            toggle={() => setShowClientModal(false)}
            className="border-bottom-0 pb-0 pt-4 px-4"
          >
            <h5 className="fw-bold text-dark mb-0">Nouveau client</h5>
            <small className="text-muted d-block mt-1 fw-normal">
              Renseignez les coordonnées du client
            </small>
          </ModalHeader>

          <ModalBody className="px-4 py-4">
            <div className="mb-3">
              <Label className="form-label fw-semibold text-secondary small mb-1">
                Nom complet
              </Label>
              <Input
                placeholder="Ex: Jean Dupont"
                className="form-control-lg border-2 shadow-none rounded-2"
                value={newClient.nom}
                onChange={(e) =>
                  setNewClient({ ...newClient, nom: e.target.value })
                }
              />
            </div>

            <div className="row g-3">
              <div className="col-12 col-md-6">
                <Label className="form-label fw-semibold text-secondary small mb-1">
                  Email
                </Label>
                <Input
                  type="email"
                  placeholder="jean@example.com"
                  className="form-control-lg border-2 shadow-none rounded-2"
                  value={newClient.email}
                  onChange={(e) =>
                    setNewClient({ ...newClient, email: e.target.value })
                  }
                />
              </div>

              <div className="col-12 col-md-6">
                <Label className="form-label fw-semibold text-secondary small mb-1">
                  Téléphone
                </Label>
                <Input
                  placeholder="+33 6 12 34 56 78"
                  className="form-control-lg border-2 shadow-none rounded-2"
                  value={newClient.telephone}
                  onChange={(e) =>
                    setNewClient({ ...newClient, telephone: e.target.value })
                  }
                />
              </div>
            </div>
          </ModalBody>

          <ModalFooter className="border-top-0 pt-0 pb-4 px-4 d-flex justify-content-end gap-2">
            <Button
              variant="danger btn-square"
              onClick={() => setShowClientModal(false)}
            >
              Annuler
            </Button>
            <Button
              color="primary"
              onClick={handleCreateClient}
            >
              <i className="fa fa-user-plus me-2"></i>
              Créer le client
            </Button>
          </ModalFooter>
        </Modal>

        {/* Modal Paiement - Version avec options de paiement */}
        <Modal
          isOpen={showPaymentModal}
          toggle={() => setShowPaymentModal(false)}
          centered
          className="border-0"
          contentClassName="rounded-3 shadow-lg border-0"
          size="md"
        >
          <ModalHeader
            toggle={() => setShowPaymentModal(false)}
            className="border-bottom-0 pb-0 pt-4 px-4"
          >
            <h5 className="fw-bold text-dark mb-0">Paiement</h5>
            <small className="text-muted d-block mt-1 fw-normal">
              Choisissez le mode de paiement
            </small>
          </ModalHeader>

          <ModalBody className="px-4 py-4">
            <div className="bg-light p-3 rounded-2 mb-4 text-center">
              <Label className="text-muted mb-1">Total à payer</Label>
              <h2 className="text-success mb-0 fw-bold">{totalTTC.toFixed(2)} €</h2>
            </div>

            <div className="mb-3">
              <Label className="form-label fw-semibold text-secondary small mb-1">
                Mode de paiement
              </Label>
              <select
                className="form-select form-select-lg border-2 shadow-none rounded-2"
                value={paymentInfo.typePaiement}
                onChange={(e) => handleTypePaiementChange(e.target.value)}
              >
                <option value="">Sélectionnez un mode</option>
                <option value="paiement_total">💵 Payer maintenant (Totalité)</option>
                <option value="paiement_partiel">💰 Payer une partie (Acompte)</option>
                <option value="paiement_differe">⏰ Payer après (Crédit)</option>
              </select>
            </div>

            {renderPaymentForm()}

            {paymentInfo.typePaiement === "paiement_partiel" && montantRecu > 0 && montantRecu < totalTTC && paymentInfo.dateEcheance && (
              <div className="alert alert-success mt-3">
                <i className="fa fa-check-circle me-2"></i>
                <strong>Récapitulatif du paiement partiel :</strong>
                <br />
                • Acompte payé aujourd'hui : {montantRecu.toFixed(2)} €
                <br />
                • Reste à payer : {montantRestant.toFixed(2)} €
                <br />
                • Date limite de paiement du reste : {new Date(paymentInfo.dateEcheance).toLocaleDateString("fr-FR")}
              </div>
            )}
          </ModalBody>

          <ModalFooter className="border-top-0 pt-0 pb-4 px-4 d-flex justify-content-end gap-2">
            <Button
              variant="danger btn-square"
              onClick={() => setShowPaymentModal(false)}
            >
              Annuler
            </Button>
            <Button
              color="success"
              onClick={confirmVente}
              disabled={
                !paymentInfo.typePaiement || loading ||
                (paymentInfo.typePaiement === "paiement_total" && (montantRecu < totalTTC || !montantRecu)) ||
                (paymentInfo.typePaiement === "paiement_partiel" && (montantRecu <= 0 || montantRecu >= totalTTC || !paymentInfo.dateEcheance)) ||
                (paymentInfo.typePaiement === "paiement_differe" && !paymentInfo.dateEcheance)
              }
              className="d-flex align-items-center gap-2"
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm"></span>
                  <span>Traitement...</span>
                </>
              ) : (
                <>
                  <i className="fa fa-check"></i>
                  <span>Confirmer la vente</span>
                </>
              )}
            </Button>
          </ModalFooter>
        </Modal>
      </Container>
    </>
  );
};

export default VenteManager;