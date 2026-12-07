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
  Row,
  Col,
  Breadcrumb,
  BreadcrumbItem,
  Card,
  CardBody,
  CardTitle
} from "reactstrap";
import { Button } from 'react-bootstrap'
import Select from "react-select";
import { APIClient } from "../../../services/api_helper";
import { ToastContainer, toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const FactureManager = () => {
  const [showApercu, setShowApercu] = useState(false);
  const [currentFactureId, setCurrentFactureId] = useState(null);
  const navigate = useNavigate();
  const [produits, setProduits] = useState([]);
  const [clients, setClients] = useState([]);
  const [selectedClient, setSelectedClient] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [dateFacture, setDateFacture] = useState(new Date().toISOString().split("T")[0]);
  const [dateEcheance, setDateEcheance] = useState("");
  const [notes, setNotes] = useState("");
  const [showProductModal, setShowProductModal] = useState(false);
  const [showClientModal, setShowClientModal] = useState(false);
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

  const apiClient = useRef(new APIClient()).current;

  // Calcul des totaux avec gestion des valeurs vides
  const totalHT = produits.reduce((sum, p) => {
    const quantite = Number(p.quantite) || 0;
    const prix = Number(p.prix_unitaire) || 0;
    return sum + (quantite * prix);
  }, 0);
  const totalTTC = totalHT * 1.2;

  // Charger clients
  useEffect(() => {
    loadClients();
  }, []);

  const loadClients = async () => {
    const res = await apiClient.get("/clients");
    if (res && res.data) setClients(res.data);
  };

  // Ajouter produit - Version corrigée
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
    toast.success("Produit ajouté à la facture");
  };

  // Modifier quantité - Version corrigée (permet de vider le champ)
  const updateQuantity = (id, value) => {
    setProduits(
      produits.map((p) =>
        p.id === id ? { ...p, quantite: value } : p,
      ),
    );
  };

  // Modifier prix - Version corrigée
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

  // Options pour le select
  const clientOptions = clients.map(client => ({
    value: client.id,
    label: `${client.nom} ${client.email ? `(${client.email})` : ''} ${client.telephone ? `- ${client.telephone}` : ''}`
  }));

  // Sauvegarder facture
  const handleSaveFacture = async () => {
    if (!selectedClient) {
      toast.warning("Sélectionnez un client");
      return;
    }

    if (produits.length === 0) {
      toast.warning("Ajoutez des produits");
      return;
    }

    const data = {
      client_id: selectedClient.value,
      user_id: 1,
      date_facture: dateFacture,
      date_echeance: dateEcheance,
      notes: notes,
      produits: produits.map((p) => ({
        nom: p.nom,
        quantite: Number(p.quantite),
        prix_unitaire: Number(p.prix_unitaire),
      })),
    };

    const res = await apiClient.create("/factures", data);
    if (res && res.success) {
      toast.success("Facture créée avec succès");
      setProduits([]);
      setSelectedClient(null);
      setNotes("");
      setDateEcheance("");
      navigate(`/apercu-facture/${res.data.id}`);
    }
  };

  // Fonction pour réinitialiser la facture
  const resetFacture = () => {
    setProduits([]);
    setSelectedClient(null);
    setCurrentFactureId(null);
    setDateFacture(new Date().toISOString().split("T")[0]);
    setDateEcheance("");
    setNotes("");
    toast.info("Nouvelle facture prête");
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
              Factures
            </BreadcrumbItem>
          </Breadcrumb>
        </div>

        <Card className="my-2 border-0 shadow-lg">

          <CardBody>
            <CardTitle className="text-decoration-none small mb-4 text-transform-none">
              Créer une facture
            </CardTitle>

            <div className="d-flex justify-content-between mb-4">
              <div className="d-flex gap-3 align-items-center">
                {/* Recherche client avec Select */}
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
                  className='me-1' variant='success btn-square'
                  size="md"
                  onClick={() => setShowClientModal(true)}
                >
                  <i className='fa fa-plus color-info' />
                  <span> Nouveau client</span>
                </Button>

                <Input
                  type="date"
                  value={dateFacture}
                  onChange={(e) => setDateFacture(e.target.value)}
                  style={{ width: "150px" }}
                />

                <Input
                  type="date"
                  value={dateEcheance}
                  onChange={(e) => setDateEcheance(e.target.value)}
                  style={{ width: "150px" }}
                  placeholder="Date échéance"
                />

                <Button
                  className='me-1' variant='primary btn-square'
                  size="md"
                  onClick={() => setShowProductModal(true)}
                >
                  <i className='fa fa-plus color-info' />
                  <span> Ajouter produit</span>
                </Button>
              </div>
            </div>

            {/* Notes */}
            <div className="mb-3">
              <Input
                type="textarea"
                rows="2"
                placeholder="Notes (optionnel)..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                style={{ width: "100%" }}
              />
            </div>

            {/* Tableau produits - Version corrigée */}
            <div className="mt-2">
              <Table bordered hover responsive>
                <thead className="table-light">
                  <tr>
                    <th>Produit</th>
                    <th>Quantité</th>
                    <th>Prix U.</th>
                    <th>Total</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {produits.map((p) => (
                    <tr key={p.id}>
                      <td className="fw-bold">{p.nom}</td>
                      <td style={{ width: "100px" }}>
                        <Input
                          type="number"
                          value={p.quantite === 0 ? '' : p.quantite}
                          onChange={(e) => updateQuantity(p.id, e.target.value)}
                          placeholder="0"
                        />
                      </td>
                      <td style={{ width: "120px" }}>
                        <Input
                          type="number"
                          step="0.01"
                          value={p.prix_unitaire === 0 ? '' : p.prix_unitaire}
                          onChange={(e) => updatePrice(p.id, e.target.value)}
                          placeholder="0.00"
                        />
                      </td>
                      <td className="fw-bold text-primary">
                        {((Number(p.quantite) || 0) * (Number(p.prix_unitaire) || 0)).toFixed(2)} €
                      </td>
                      <td className="text-center">
                        <Button
                          variant='danger btn-square'
                          size="sm"
                          onClick={() => deleteProduct(p.id)}
                        >
                          <i className="las la-trash-alt"></i>
                        </Button>
                      </td>
                    </tr>
                  ))}
                  {produits.length === 0 && (
                    <tr>
                      <td colSpan="5" className="text-center">
                        Aucun produit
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
                      <td colSpan="2">
                        <strong>{totalHT.toFixed(2)} €</strong>
                      </td>
                    </tr>
                    <tr className="table-light">
                      <td colSpan="3" className="text-end fw-bold">
                        TVA (20%) :
                      </td>
                      <td colSpan="2">
                        <strong>{(totalHT * 0.2).toFixed(2)} €</strong>
                      </td>
                    </tr>
                    <tr className="table-active">
                      <td colSpan="3" className="text-end fw-bold">
                        Total TTC :
                      </td>
                      <td colSpan="2">
                        <strong className="text-success">{totalTTC.toFixed(2)} €</strong>
                      </td>
                    </tr>
                  </tfoot>
                )}
              </Table>
            </div>

            <div className="d-flex justify-content-end gap-3 mt-3">
              <Button
                color="primary"
                onClick={handleSaveFacture}
                disabled={produits.length === 0 || !selectedClient}
              >
                <i className="ri-save-line"></i> Enregistrer Facture
              </Button>
            </div>

          </CardBody>

        </Card>

        {/* Modal Ajouter Produit - Version corrigée */}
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
            <h5 className="fw-bold text-dark mb-0">Ajouter un nouveau produit</h5>
            <small className="text-muted d-block mt-1 fw-normal">Saisissez les informations détaillées du produit</small>
          </ModalHeader>

          <ModalBody className="px-4 py-4">
            <div className="mb-3">
              <Label className="form-label fw-semibold text-secondary small mb-1">
                Nom du produit
              </Label>
              <Input
                placeholder="Ex: Ordinateur portable HP"
                className="form-control-lg border-2 shadow-none rounded-2"
                style={{ fontSize: '0.95rem' }}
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
                  style={{ fontSize: '0.95rem' }}
                  value={newProduct.quantite}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value === '') {
                      setNewProduct({ ...newProduct, quantite: '' });
                    } else {
                      const numValue = parseFloat(value);
                      setNewProduct({ ...newProduct, quantite: isNaN(numValue) ? '' : numValue });
                    }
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
                  style={{ fontSize: '0.95rem' }}
                  value={newProduct.prix_unitaire}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value === '') {
                      setNewProduct({ ...newProduct, prix_unitaire: '' });
                    } else {
                      const numValue = parseFloat(value);
                      setNewProduct({ ...newProduct, prix_unitaire: isNaN(numValue) ? '' : numValue });
                    }
                  }}
                  min="0"
                />
              </div>
            </div>
          </ModalBody>

          <ModalFooter className="border-top-0 pt-0 pb-4 px-4 d-flex justify-content-end gap-2">
            <Button
              variant="danger btn-square"
              className="px-4 py-2 fw-semibold border rounded-2 d-inline-flex align-items-center"
              style={{ fontSize: '0.9rem' }}
              onClick={() => setShowProductModal(false)}
            >
              <i className="fa-solid fa-xmark me-2"></i>
              Annuler
            </Button>

            <Button
              color="primary"
              className="px-4 py-2 fw-semibold rounded-2 shadow-sm d-inline-flex align-items-center"
              style={{ fontSize: '0.9rem' }}
              onClick={handleAddProduct}
            >
              <i className="fa-solid fa-cart-plus me-2"></i>
              Ajouter à la facture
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
            <h5 className="fw-bold text-dark mb-0">Créer un nouveau client</h5>
            <small className="text-muted d-block mt-1 fw-normal">Renseignez les coordonnées de votre nouveau contact</small>
          </ModalHeader>

          <ModalBody className="px-4 py-4">
            <div className="mb-3">
              <Label className="form-label fw-semibold text-secondary small mb-1">
                Nom complet
              </Label>
              <Input
                placeholder="Ex: Jean Dupont ou Entreprise XYZ"
                className="form-control-lg border-2 shadow-none rounded-2"
                style={{ fontSize: '0.95rem' }}
                value={newClient.nom}
                onChange={(e) =>
                  setNewClient({ ...newClient, nom: e.target.value })
                }
              />
            </div>

            <div className="row g-3">
              <div className="col-12 col-md-6">
                <Label className="form-label fw-semibold text-secondary small mb-1">
                  Adresse Email
                </Label>
                <Input
                  type="email"
                  placeholder="jean.dupont@example.com"
                  className="form-control-lg border-2 shadow-none rounded-2"
                  style={{ fontSize: '0.95rem' }}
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
                  type="tel"
                  placeholder="+33 6 12 34 56 78"
                  className="form-control-lg border-2 shadow-none rounded-2"
                  style={{ fontSize: '0.95rem' }}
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
              className="px-4 py-2 fw-semibold border rounded-2 d-inline-flex align-items-center"
              style={{ fontSize: '0.9rem' }}
              onClick={() => setShowClientModal(false)}
            >
              <i className="fa-solid fa-xmark me-2"></i>
              Annuler
            </Button>

            <Button
              color="primary"
              className="px-4 py-2 fw-semibold rounded-2 shadow-sm d-inline-flex align-items-center"
              style={{ fontSize: '0.9rem' }}
              onClick={handleCreateClient}
            >
              <i className="fa-solid fa-user-plus me-2"></i>
              Créer le client
            </Button>
          </ModalFooter>
        </Modal>

      </Container>
    </>
  );
};

export default FactureManager;