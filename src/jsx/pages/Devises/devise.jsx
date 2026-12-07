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
  Col, Breadcrumb, BreadcrumbItem, Card, CardBody, CardHeader, CardText, CardTitle
} from "reactstrap";
import { Button } from 'react-bootstrap'
import Select from "react-select"; // Ajoute l'import
import { APIClient } from "../../../services/api_helper";
import { ToastContainer, toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import ApercuPDF from "./ApercuPDF";

const DevisManager = () => {
  const [showApercu, setShowApercu] = useState(false);
  const [currentDevisId, setCurrentDevisId] = useState(null);
  const navigate = useNavigate();
  const [produits, setProduits] = useState([]);
  const [clients, setClients] = useState([]);
  const [selectedClient, setSelectedClient] = useState(null); // Changé: string -> object
  const [searchTerm, setSearchTerm] = useState(""); // Pour la recherche
  const [dateDevis, setDateDevis] = useState(new Date().toISOString().split("T")[0]);
  const [showProductModal, setShowProductModal] = useState(false);
  const [showClientModal, setShowClientModal] = useState(false);
  const [newProduct, setNewProduct] = useState({
    nom: "",
    quantite: 1,
    prix_unitaire: 0,
  });
  const [newClient, setNewClient] = useState({
    nom: "",
    email: "",
    telephone: "",
  });

  const apiClient = useRef(new APIClient()).current;

  const totalHT = produits.reduce(
    (sum, p) => sum + p.quantite * p.prix_unitaire,
    0,
  );
  const totalTTC = totalHT * 1.2;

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
    if (!newProduct.nom || newProduct.prix_unitaire <= 0) {
      toast.warning("Nom et prix requis");
      return;
    }
    setProduits([...produits, { ...newProduct, id: Date.now() }]);
    setNewProduct({ nom: "", quantite: 1, prix_unitaire: 0 });
    setShowProductModal(false);
  };

  // Modifier quantité
  const updateQuantity = (id, quantite) => {
    setProduits(
      produits.map((p) =>
        p.id === id ? { ...p, quantite: parseFloat(quantite) || 0 } : p,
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
      // Sélectionner automatiquement le nouveau client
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

  // Sauvegarder devis
  const handleSaveDevis = async () => {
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
      date_devis: dateDevis,
      produits: produits.map((p) => ({
        nom: p.nom,
        quantite: p.quantite,
        prix_unitaire: p.prix_unitaire,
      })),
    };

    const res = await apiClient.create("/devis", data);
    if (res && res.success) {
      setCurrentDevisId(res.data.id);
      setShowApercu(true);
      toast.success("Devis créé avec succès");

      setProduits([]);
      setSelectedClient(null);
    }
  };

  // Récupérer l'utilisateur connecté
  const getCurrentUser = () => {
    const authUser = sessionStorage.getItem("authUser");
    if (authUser) {
      return JSON.parse(authUser);
    }
    return null;
  };

  const currentUser = getCurrentUser();

  
  // Fonction pour réinitialiser le devis
  const resetDevis = () => {
    setProduits([]);
    setSelectedClient(null);
    setCurrentDevisId(null);
    setDateDevis(new Date().toISOString().split("T")[0]);
    toast.info("Nouveau devis prêt");
  };

  // Condition d'affichage
  if (showApercu && currentDevisId) {
    return <ApercuPDF devisId={currentDevisId} onBack={() => setShowApercu(false)} />;
  }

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
              Events
            </BreadcrumbItem>
          </Breadcrumb>
        </div>

        <Card className=" my-2 border-0 shadow-lg" >

          <CardBody >
            <CardTitle className=" text-decoration-none small mb-4 text-transform-none">
              Faire un devis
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
                  <span>  Nouveau client </span>

                </Button>

                <Input
                  type="date"
                  value={dateDevis}
                  onChange={(e) => setDateDevis(e.target.value)}
                  style={{ width: "150px" }}
                />
                <Button
                  className='me-1' variant='primary btn-square'
                  size="md"
                  onClick={() => setShowProductModal(true)}
                >  <i className='fa fa-plus color-info' />
                  <span>  Ajouter produit</span>
                </Button>



              </div>
            </div>

            {/* Tableau produits (identique) */}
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
                          value={p.quantite}
                          onChange={(e) => updateQuantity(p.id, e.target.value)}
                        />
                      </td>
                      <td>{p.prix_unitaire.toFixed(2)} €</td>
                      <td>{(p.quantite * p.prix_unitaire).toFixed(2)} €</td>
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
                    <tr>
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
                onClick={handleSaveDevis}
                disabled={produits.length === 0 || !selectedClient}
              >
                <i className="ri-save-line"></i> Enregistrer Devis
              </Button>
              {/* {currentDevisId && (
                <>
                  <Button color="success" onClick={handleShareWhatsApp}>
                    <i className="ri-whatsapp-line"></i> WhatsApp
                  </Button>
                  <Button color="info" onClick={handleShareEmail}>
                    <i className="ri-mail-line"></i> Email
                  </Button>
                </>
              )} */}
            </div>

          </CardBody>

        </Card>

        {/* Modaux (inchangés) */}
        {/* Modal Ajouter Produit */}
        <Modal
          isOpen={showProductModal}
          toggle={() => setShowProductModal(false)}
          centered
          className="border-0"
          contentClassName="rounded-3 shadow-lg border-0"
        >
          {/* En-tête épuré avec bouton de fermeture natif */}
          <ModalHeader
            toggle={() => setShowProductModal(false)}
            className="border-bottom-0 pb-0 pt-4 px-4"
          >
            <h5 className="fw-bold text-dark mb-0">Ajouter un nouveau produit</h5>
            <small className="text-muted d-block mt-1 fw-normal">Saisissez les informations détaillées du produit</small>
          </ModalHeader>

          {/* Formulaire structuré */}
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
                  placeholder="0"
                  className="form-control-lg border-2 shadow-none rounded-2"
                  style={{ fontSize: '0.95rem' }}
                  value={newProduct.quantite}
                  onChange={(e) =>
                    setNewProduct({
                      ...newProduct,
                      quantite: parseFloat(e.target.value) || '',
                    })
                  }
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
                  onChange={(e) =>
                    setNewProduct({
                      ...newProduct,
                      prix_unitaire: parseFloat(e.target.value) || '',
                    })
                  }
                />
              </div>
            </div>
          </ModalBody>

          {/* Actions alignées et stylisées */}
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
              Ajouter au devis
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
          {/* En-tête épuré avec sous-titre */}
          <ModalHeader
            toggle={() => setShowClientModal(false)}
            className="border-bottom-0 pb-0 pt-4 px-4"
          >
            <h5 className="fw-bold text-dark mb-0">Créer un nouveau client</h5>
            <small className="text-muted d-block mt-1 fw-normal">Renseignez les coordonnées de votre nouveau contact</small>
          </ModalHeader>

          {/* Formulaire structuré */}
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

          {/* Actions alignées */}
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

export default DevisManager;