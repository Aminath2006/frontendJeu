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
  Spinner
} from "reactstrap";
import { Button } from 'react-bootstrap';
import Select from "react-select";
import { APIClient } from "../../../services/api_helper";
import { ToastContainer, toast } from "react-toastify";
import { useNavigate, useParams } from "react-router-dom";
import ApercuPDF from "./ApercuPDF";

const DevisEditManager = () => {
  const { id } = useParams(); // Récupérer l'ID du devis depuis l'URL
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showApercu, setShowApercu] = useState(false);
  const [currentDevisId, setCurrentDevisId] = useState(null);
  
  // États du formulaire
  const [produits, setProduits] = useState([]);
  const [clients, setClients] = useState([]);
  const [selectedClient, setSelectedClient] = useState(null);
  const [dateDevis, setDateDevis] = useState("");
  const [devisInfo, setDevisInfo] = useState({
    numero_devis: "",
    statut: "",
    total_ht: 0,
    tva: 0,
    total_ttc: 0
  });
  
  // États pour les modaux
  const [showProductModal, setShowProductModal] = useState(false);
  const [showClientModal, setShowClientModal] = useState(false);
  
  // États pour les nouveaux éléments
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

  // Calcul des totaux
 const totalHT = produits.reduce((sum, p) => {
  // 1. Force la conversion de la quantité en nombre
  const qte = parseFloat(p.quantite) || 0;
  
  // 2. Choisit le bon prix disponible et le convertit en nombre
  const prixBrut = p.prix_unitaire_vente !== undefined && p.prix_unitaire_vente !== null 
    ? p.prix_unitaire_vente 
    : p.prix_unitaire;
  const prix = parseFloat(prixBrut) || 0;

  // 3. Ajoute le produit au total
  return sum + (qte * prix);
}, 0);

  const totalTTC = totalHT * 1.2;

  // Charger les données du devis
  useEffect(() => {
    if (id) {
      loadDevisData();
    }
  }, [id]);

  // Charger les clients
  useEffect(() => {
    loadClients();
  }, []);

  const loadDevisData = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get(`/devis/${id}`);
      if (res && res.data) {
        const devis = res.data;
        
        // Remplir les informations du devis
        setDevisInfo({
          numero_devis: devis.numero_devis,
          statut: devis.statut,
          total_ht: devis.total_ht,
          tva: devis.tva,
          total_ttc: devis.total_ttc
        });
        
        setDateDevis(devis.date_devis);
        
        // Sélectionner le client
        if (devis.client) {
          setSelectedClient({
            value: devis.client.id,
            label: `${devis.client.nom} ${devis.client.email ? `(${devis.client.email})` : ''}`
          });
        }
        
        // Charger les produits du devis
        if (devis.details && devis.details.length > 0) {
          const productsList = devis.details.map(detail => ({
            id: detail.produit_id,
            detail_id: detail.id,
            nom: detail.produit.nom,
            quantite: detail.quantite,
            prix_unitaire_vente: detail.prix_unitaire_vente,
            prix_unitaire: detail.prix_unitaire_vente // Pour compatibilité
          }));
          setProduits(productsList);
        }
      }
    } catch (error) {
      toast.error("Erreur lors du chargement du devis");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const loadClients = async () => {
    try {
      const res = await apiClient.get("/clients");
      if (res && res.data) setClients(res.data);
    } catch (error) {
      console.error("Erreur chargement clients:", error);
    }
  };

  // Ajouter produit
  const handleAddProduct = () => {
    if (!newProduct.nom || newProduct.prix_unitaire <= 0) {
      toast.warning("Nom et prix requis");
      return;
    }
    setProduits([...produits, { 
      ...newProduct, 
      id: Date.now(),
      prix_unitaire_vente: newProduct.prix_unitaire,
      quantite: newProduct.quantite || 1
    }]);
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

  // Modifier prix unitaire
  const updatePrice = (id, prix) => {
    setProduits(
      produits.map((p) =>
        p.id === id ? { ...p, prix_unitaire_vente: parseFloat(prix) || 0, prix_unitaire: parseFloat(prix) || 0 } : p,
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
    try {
      const res = await apiClient.create("/clients", newClient);
      if (res && res.success) {
        toast.success("Client créé");
        loadClients();
        setSelectedClient({ value: res.data.id, label: res.data.nom });
        setShowClientModal(false);
        setNewClient({ nom: "", email: "", telephone: "" });
      }
    } catch (error) {
      toast.error("Erreur lors de la création du client");
    }
  };

  // Mettre à jour le devis
  const handleUpdateDevis = async () => {
    if (!selectedClient) {
      toast.warning("Sélectionnez un client");
      return;
    }

    if (produits.length === 0) {
      toast.warning("Ajoutez des produits");
      return;
    }

    // Vérifier si le devis est modifiable
    if (devisInfo.statut && ['accepte', 'facture', 'valide'].includes(devisInfo.statut)) {
      toast.error(`Ce devis ne peut pas être modifié car il est déjà ${devisInfo.statut}`);
      return;
    }

    setSaving(true);

    const data = {
      client_id: selectedClient.value,
      date_devis: dateDevis,
      produits: produits.map((p) => ({
        id: p.detail_id ? p.produit_id : null, // Si le produit existe déjà en BD
        nom: p.nom,
        quantite: p.quantite,
        prix_unitaire: p.prix_unitaire_vente,
      })),
    };

    try {
      const res = await apiClient.update(`/devis/${id}`, data);
      if (res && res.success) {
        setCurrentDevisId(res.data.id);
        setShowApercu(true);
        toast.success("Devis mis à jour avec succès");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Erreur lors de la mise à jour");
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  // Options pour le select
  const clientOptions = clients.map(client => ({
    value: client.id,
    label: `${client.nom} ${client.email ? `(${client.email})` : ''} ${client.telephone ? `- ${client.telephone}` : ''}`
  }));

  // Afficher le badge de statut
  const getStatutBadge = (statut) => {
    const colors = {
      'brouillon': 'secondary',
      'envoye': 'info',
      'accepte': 'success',
      'refuse': 'danger',
      'facture': 'primary',
      'valide': 'success'
    };
    return colors[statut] || 'secondary';
  };

  if (loading) {
    return (
      <Container className="text-center mt-5">
        <Spinner color="primary" />
        <p className="mt-3">Chargement du devis...</p>
      </Container>
    );
  }

  if (showApercu && currentDevisId) {
    return <ApercuPDF devisId={currentDevisId} onBack={() => {
      setShowApercu(false);
      loadDevisData(); // Recharger les données après retour
    }} />;
  }

  return (
    <>
      <ToastContainer />
      <Container fluid className="mt-3">
        <div className="bg-white px-4 py-3 rounded-2 shadow-lg d-flex align-items-center mb-4">
          <Breadcrumb listTag="div" className="mb-0 d-flex align-items-center w-100">
            <BreadcrumbItem href="#" tag="a" className="text-secondary text-decoration-none small">
              Dashboard
            </BreadcrumbItem>
            <BreadcrumbItem href="#" tag="a" className="text-secondary text-decoration-none small">
              Devis
            </BreadcrumbItem>
            <BreadcrumbItem active tag="span" className="text-primary fw-bold small ms-1">
              Modifier Devis
            </BreadcrumbItem>
          </Breadcrumb>
        </div>

        <Card className="my-2 border-0 shadow-lg">
          <CardBody>
            <div className="d-flex justify-content-between align-items-start mb-4">
              <div>
                <CardTitle className="text-decoration-none small mb-2 text-transform-none">
                  Modifier le devis
                </CardTitle>
                <div className="d-flex gap-3 align-items-center mt-2">
                  <small className="text-muted">
                    N° {devisInfo.numero_devis}
                  </small>
                  <span className={`badge bg-${getStatutBadge(devisInfo.statut)}`}>
                    {devisInfo.statut?.toUpperCase()}
                  </span>
                </div>
              </div>
              <Button 
                variant="outline-secondary" 
                onClick={() => navigate('/liste-devis')}
              >
                <i className="ri-arrow-left-line"></i> Retour
              </Button>
            </div>

            <div className="d-flex justify-content-between mb-4">
              <div className="d-flex gap-3 align-items-center flex-wrap">
                {/* Sélection client */}
                <div style={{ width: "300px" }}>
                  <Select
                    options={clientOptions}
                    value={selectedClient}
                    onChange={setSelectedClient}
                    placeholder="Rechercher un client..."
                    isClearable
                    noOptionsMessage={() => "Aucun client trouvé"}
                    isDisabled={devisInfo.statut && ['accepte', 'facture', 'valide'].includes(devisInfo.statut)}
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
                  size="md"
                  onClick={() => setShowClientModal(true)}
                  disabled={devisInfo.statut && ['accepte', 'facture', 'valide'].includes(devisInfo.statut)}
                >
                  <i className='fa fa-plus color-info' />
                  <span> Nouveau client</span>
                </Button>

                <Input
                  type="date"
                  value={dateDevis}
                  onChange={(e) => setDateDevis(e.target.value)}
                  style={{ width: "150px" }}
                  disabled={devisInfo.statut && ['accepte', 'facture', 'valide'].includes(devisInfo.statut)}
                />
                
                <Button
                  variant='primary btn-square'
                  size="md"
                  onClick={() => setShowProductModal(true)}
                  disabled={devisInfo.statut && ['accepte', 'facture', 'valide'].includes(devisInfo.statut)}
                >
                  <i className='fa fa-plus color-info' />
                  <span> Ajouter produit</span>
                </Button>
              </div>
            </div>

            {/* Tableau des produits */}
            <div className="mt-2">
              <Table bordered hover responsive>
                <thead className="table-light">
                  <tr>
                    <th>Produit</th>
                    <th>Quantité</th>
                    <th>Prix U. (€)</th>
                    <th>Total (€)</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {produits.map((p) => (
                    <tr key={p.id}>
                      <td className="fw-bold">{p.nom}</td>
                      <td style={{ width: "120px" }}>
                        <Input
                          type="number"
                          value={p.quantite}
                          onChange={(e) => updateQuantity(p.id, e.target.value)}
                          disabled={devisInfo.statut && ['accepte', 'facture', 'valide'].includes(devisInfo.statut)}
                        />
                      </td>
                      <td style={{ width: "150px" }}>
                        <Input
                          type="number"
                          step="0.01"
                          value={p.prix_unitaire_vente}
                          onChange={(e) => updatePrice(p.id, e.target.value)}
                          disabled={devisInfo.statut && ['accepte', 'facture', 'valide'].includes(devisInfo.statut)}
                        />
                      </td>
                      <td>{(p.quantite * p.prix_unitaire_vente).toFixed(2)} €</td>
                      <td className="text-center">
                        <Button
                          variant='danger btn-square'
                          size="sm"
                          onClick={() => deleteProduct(p.id)}
                          disabled={devisInfo.statut && ['accepte', 'facture', 'valide'].includes(devisInfo.statut)}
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
                        <strong className="text-success fs-5">{totalTTC.toFixed(2)} €</strong>
                      </td>
                    </tr>
                  </tfoot>
                )}
              </Table>
            </div>

            {/* Actions du formulaire */}
            <div className="d-flex justify-content-end gap-3 mt-3">
              <Button
                variant="secondary"
                onClick={() => navigate('/devis')}
              >
                <i className="ri-close-line"></i> Annuler
              </Button>
              
              {devisInfo.statut && !['accepte', 'facture', 'valide'].includes(devisInfo.statut) && (
                <Button
                  color="primary"
                  onClick={handleUpdateDevis}
                  disabled={produits.length === 0 || !selectedClient || saving}
                >
                  {saving ? (
                    <>
                      <Spinner size="sm" className="me-2" />
                      Mise à jour...
                    </>
                  ) : (
                    <>
                      <i className="ri-save-line"></i> Mettre à jour
                    </>
                  )}
                </Button>
              )}
              
              {devisInfo.statut && ['accepte', 'facture', 'valide'].includes(devisInfo.statut) && (
                <Button
                  color="info"
                  onClick={() => {
                    setCurrentDevisId(id);
                    setShowApercu(true);
                  }}
                >
                  <i className="ri-printer-line"></i> Voir / Imprimer
                </Button>
              )}
            </div>

            {/* Message d'information si devis non modifiable */}
            {devisInfo.statut && ['accepte', 'facture', 'valide'].includes(devisInfo.statut) && (
              <div className="alert alert-warning mt-3">
                <i className="ri-information-line"></i>
                Ce devis est déjà {devisInfo.statut} et ne peut plus être modifié.
              </div>
            )}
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
                  value={newProduct.quantite}
                  onChange={(e) =>
                    setNewProduct({
                      ...newProduct,
                      quantite: parseFloat(e.target.value) || 0,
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
                  value={newProduct.prix_unitaire}
                  onChange={(e) =>
                    setNewProduct({
                      ...newProduct,
                      prix_unitaire: parseFloat(e.target.value) || 0,
                    })
                  }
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
              Créer le client
            </Button>
          </ModalFooter>
        </Modal>
      </Container>
    </>
  );
};

export default DevisEditManager; 