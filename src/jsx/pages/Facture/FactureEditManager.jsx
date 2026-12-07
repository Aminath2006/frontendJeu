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

const FactureEditManager = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showApercu, setShowApercu] = useState(false);
  const [currentFactureId, setCurrentFactureId] = useState(null);
  
  const [produits, setProduits] = useState([]);
  const [clients, setClients] = useState([]);
  const [selectedClient, setSelectedClient] = useState(null);
  const [dateFacture, setDateFacture] = useState("");
  const [dateEcheance, setDateEcheance] = useState("");
  const [notes, setNotes] = useState("");
  const [factureInfo, setFactureInfo] = useState({
    numero_facture: "",
    statut: "",
    total_ht: 0,
    tva: 0,
    total_ttc: 0
  });
  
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
    const qte = parseFloat(p.quantite) || 0;
    const prix = parseFloat(p.prix_unitaire_vente) || 0;
    return sum + (qte * prix);
  }, 0);

  const totalTTC = totalHT * 1.2;

  useEffect(() => {
    if (id) {
      loadFactureData();
    }
  }, [id]);

  useEffect(() => {
    loadClients();
  }, []);

  const loadFactureData = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get(`/factures/${id}`);
      if (res && res.data) {
        const facture = res.data;
        
        setFactureInfo({
          numero_facture: facture.numero_facture,
          statut: facture.statut,
          total_ht: facture.total_ht,
          tva: facture.tva,
          total_ttc: facture.total_ttc
        });
        
        setDateFacture(facture.date_facture);
        setDateEcheance(facture.date_echeance || "");
        setNotes(facture.notes || "");
        
        if (facture.client) {
          setSelectedClient({
            value: facture.client.id,
            label: `${facture.client.nom} ${facture.client.email ? `(${facture.client.email})` : ''}`
          });
        }
        
        if (facture.details && facture.details.length > 0) {
          const productsList = facture.details.map(detail => ({
            id: detail.produit_id,
            detail_id: detail.id,
            nom: detail.produit.nom,
            quantite: detail.quantite.toString(),
            prix_unitaire_vente: detail.prix_unitaire_vente.toString(),
            prix_unitaire: detail.prix_unitaire_vente.toString()
          }));
          setProduits(productsList);
        }
      }
    } catch (error) {
      toast.error("Erreur lors du chargement de la facture");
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
      quantite: quantite.toString(),
      prix_unitaire_vente: prix.toString(),
      prix_unitaire: prix.toString()
    }]);
    setNewProduct({ nom: "", quantite: "", prix_unitaire: "" });
    setShowProductModal(false);
    toast.success("Produit ajouté à la facture");
  };

  // Modifier quantité - Version corrigée (permet de vider)
  const updateQuantity = (id, value) => {
    setProduits(
      produits.map((p) =>
        p.id === id ? { ...p, quantite: value } : p,
      ),
    );
  };

  // Modifier prix unitaire - Version corrigée (permet de vider)
  const updatePrice = (id, value) => {
    setProduits(
      produits.map((p) =>
        p.id === id ? { ...p, prix_unitaire_vente: value, prix_unitaire: value } : p,
      ),
    );
  };

  const deleteProduct = (id) => {
    setProduits(produits.filter((p) => p.id !== id));
  };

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

  const handleUpdateFacture = async () => {
    if (!selectedClient) {
      toast.warning("Sélectionnez un client");
      return;
    }

    if (produits.length === 0) {
      toast.warning("Ajoutez des produits");
      return;
    }

    if (factureInfo.statut && ['payee', 'annulee'].includes(factureInfo.statut)) {
      toast.error(`Cette facture ne peut pas être modifiée car elle est déjà ${factureInfo.statut}`);
      return;
    }

    setSaving(true);

    const data = {
      client_id: selectedClient.value,
      date_facture: dateFacture,
      date_echeance: dateEcheance || null,
      notes: notes || null,
      produits: produits.map((p) => ({
        id: p.detail_id ? p.produit_id : null,
        nom: p.nom,
        quantite: Number(p.quantite),
        prix_unitaire: Number(p.prix_unitaire_vente),
      })),
    };

    try {
      const res = await apiClient.update(`/factures/${id}`, data);
      if (res && res.success) {
        toast.success("Facture mise à jour avec succès");
        navigate(`/apercu-facture/${res.data.id}`);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Erreur lors de la mise à jour");
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  const clientOptions = clients.map(client => ({
    value: client.id,
    label: `${client.nom} ${client.email ? `(${client.email})` : ''} ${client.telephone ? `- ${client.telephone}` : ''}`
  }));

  const getStatutBadge = (statut) => {
    const colors = {
      'brouillon': 'secondary',
      'envoyee': 'info',
      'payee': 'success',
      'annulee': 'danger'
    };
    return colors[statut] || 'secondary';
  };

  const getStatutText = (statut) => {
    const texts = {
      'brouillon': '📝 Brouillon',
      'envoyee': '✉️ Envoyée',
      'payee': '✅ Payée',
      'annulee': '❌ Annulée'
    };
    return texts[statut] || statut;
  };

  if (loading) {
    return (
      <Container className="text-center mt-5">
        <Spinner color="primary" />
        <p className="mt-3">Chargement de la facture...</p>
      </Container>
    );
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
              Factures
            </BreadcrumbItem>
            <BreadcrumbItem active tag="span" className="text-primary fw-bold small ms-1">
              Modifier Facture
            </BreadcrumbItem>
          </Breadcrumb>
        </div>

        <Card className="my-2 border-0 shadow-lg">
          <CardBody>
            <div className="d-flex justify-content-between align-items-start mb-4">
              <div>
                <CardTitle className="text-decoration-none small mb-2 text-transform-none">
                  <i className="fa-solid fa-file-invoice me-2"></i>
                  Modifier la facture
                </CardTitle>
                <div className="d-flex gap-3 align-items-center mt-2">
                  <small className="text-muted">
                    N° {factureInfo.numero_facture}
                  </small>
                  <span className={`badge bg-${getStatutBadge(factureInfo.statut)}`}>
                    {getStatutText(factureInfo.statut)}
                  </span>
                </div>
              </div>
              <Button 
                variant="outline-secondary" 
                onClick={() => navigate('/liste-factures')}
              >
                <i className="ri-arrow-left-line"></i> Retour
              </Button>
            </div>

            <div className="d-flex justify-content-between mb-4">
              <div className="d-flex gap-3 align-items-center flex-wrap">
                <div style={{ width: "300px" }}>
                  <Select
                    options={clientOptions}
                    value={selectedClient}
                    onChange={setSelectedClient}
                    placeholder="Rechercher un client..."
                    isClearable
                    noOptionsMessage={() => "Aucun client trouvé"}
                    isDisabled={factureInfo.statut && ['payee', 'annulee'].includes(factureInfo.statut)}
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
                  disabled={factureInfo.statut && ['payee', 'annulee'].includes(factureInfo.statut)}
                >
                  <i className='fa fa-plus color-info' />
                  <span> Nouveau client</span>
                </Button>

                <Input
                  type="date"
                  value={dateFacture}
                  onChange={(e) => setDateFacture(e.target.value)}
                  style={{ width: "150px" }}
                  disabled={factureInfo.statut && ['payee', 'annulee'].includes(factureInfo.statut)}
                />

                <Input
                  type="date"
                  value={dateEcheance}
                  onChange={(e) => setDateEcheance(e.target.value)}
                  style={{ width: "150px" }}
                  placeholder="Date échéance"
                  disabled={factureInfo.statut && ['payee', 'annulee'].includes(factureInfo.statut)}
                />
                
                <Button
                  variant='primary btn-square'
                  size="md"
                  onClick={() => setShowProductModal(true)}
                  disabled={factureInfo.statut && ['payee', 'annulee'].includes(factureInfo.statut)}
                >
                  <i className='fa fa-plus color-info' />
                  <span> Ajouter produit</span>
                </Button>
              </div>
            </div>

            <div className="mb-3">
              <Input
                type="textarea"
                rows="2"
                placeholder="Notes (optionnel)..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                style={{ width: "100%" }}
                disabled={factureInfo.statut && ['payee', 'annulee'].includes(factureInfo.statut)}
              />
            </div>

            {/* Tableau des produits - Version corrigée */}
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
                          value={p.quantite === "0" ? "" : p.quantite}
                          onChange={(e) => updateQuantity(p.id, e.target.value)}
                          disabled={factureInfo.statut && ['payee', 'annulee'].includes(factureInfo.statut)}
                          placeholder="0"
                        />
                      </td>
                      <td style={{ width: "150px" }}>
                        <Input
                          type="number"
                          step="0.01"
                          value={p.prix_unitaire_vente === "0" ? "" : p.prix_unitaire_vente}
                          onChange={(e) => updatePrice(p.id, e.target.value)}
                          disabled={factureInfo.statut && ['payee', 'annulee'].includes(factureInfo.statut)}
                          placeholder="0.00"
                        />
                      </td>
                      <td className="fw-bold text-primary">
                        {(Number(p.quantite) * Number(p.prix_unitaire_vente)).toFixed(2)} €
                      </td>
                      <td className="text-center">
                        <Button
                          variant='danger btn-square'
                          size="sm"
                          onClick={() => deleteProduct(p.id)}
                          disabled={factureInfo.statut && ['payee', 'annulee'].includes(factureInfo.statut)}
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
                      <td colSpan="3" className="text-end fw-bold">Total HT :</td>
                      <td colSpan="2"><strong>{totalHT.toFixed(2)} €</strong></td>
                    </tr>
                    <tr className="table-light">
                      <td colSpan="3" className="text-end fw-bold">TVA (20%) :</td>
                      <td colSpan="2"><strong>{(totalHT * 0.2).toFixed(2)} €</strong></td>
                    </tr>
                    <tr className="table-active">
                      <td colSpan="3" className="text-end fw-bold">Total TTC :</td>
                      <td colSpan="2"><strong className="text-success fs-5">{totalTTC.toFixed(2)} €</strong></td>
                    </tr>
                  </tfoot>
                )}
              </Table>
            </div>

            {/* Actions du formulaire */}
            <div className="d-flex justify-content-end gap-3 mt-3">
              <Button variant="secondary" onClick={() => navigate('/liste-factures')}>
                <i className="ri-close-line"></i> Annuler
              </Button>
              
              {factureInfo.statut && !['payee', 'annulee'].includes(factureInfo.statut) && (
                <Button
                  color="primary"
                  onClick={handleUpdateFacture}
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
            </div>

            {factureInfo.statut && ['payee', 'annulee'].includes(factureInfo.statut) && (
              <div className="alert alert-warning mt-3">
                <i className="ri-information-line"></i>
                Cette facture est déjà {factureInfo.statut === 'payee' ? 'payée' : 'annulée'} et ne peut plus être modifiée.
              </div>
            )}
          </CardBody>
        </Card>

        {/* Modal Ajouter Produit - Version corrigée */}
        {/* Modal Ajouter Produit - Version corrigée */}
<Modal
  isOpen={showProductModal}
  toggle={() => setShowProductModal(false)}
  centered
  className="border-0"
  contentClassName="rounded-3 shadow-lg border-0"
>
  <ModalHeader toggle={() => setShowProductModal(false)} className="border-bottom-0 pb-0 pt-4 px-4">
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
        onChange={(e) => setNewProduct({ ...newProduct, nom: e.target.value })}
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
    <Button variant="danger btn-square" onClick={() => setShowProductModal(false)}>
      Annuler
    </Button>
    <Button color="primary" onClick={handleAddProduct}>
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
          <ModalHeader toggle={() => setShowClientModal(false)} className="border-bottom-0 pb-0 pt-4 px-4">
            <h5 className="fw-bold text-dark mb-0">Créer un nouveau client</h5>
            <small className="text-muted d-block mt-1 fw-normal">Renseignez les coordonnées de votre nouveau contact</small>
          </ModalHeader>

          <ModalBody className="px-4 py-4">
            <div className="mb-3">
              <Label className="form-label fw-semibold text-secondary small mb-1">Nom complet</Label>
              <Input
                placeholder="Ex: Jean Dupont ou Entreprise XYZ"
                value={newClient.nom}
                onChange={(e) => setNewClient({ ...newClient, nom: e.target.value })}
              />
            </div>

            <div className="row g-3">
              <div className="col-12 col-md-6">
                <Label className="form-label fw-semibold text-secondary small mb-1">Email</Label>
                <Input
                  type="email"
                  placeholder="jean.dupont@example.com"
                  value={newClient.email}
                  onChange={(e) => setNewClient({ ...newClient, email: e.target.value })}
                />
              </div>

              <div className="col-12 col-md-6">
                <Label className="form-label fw-semibold text-secondary small mb-1">Téléphone</Label>
                <Input
                  type="tel"
                  placeholder="+33 6 12 34 56 78"
                  value={newClient.telephone}
                  onChange={(e) => setNewClient({ ...newClient, telephone: e.target.value })}
                />
              </div>
            </div>
          </ModalBody>

          <ModalFooter className="border-top-0 pt-0 pb-4 px-4 d-flex justify-content-end gap-2">
            <Button variant="danger btn-square" onClick={() => setShowClientModal(false)}>Annuler</Button>
            <Button color="primary" onClick={handleCreateClient}>Créer le client</Button>
          </ModalFooter>
        </Modal>
      </Container>
    </>
  );
};

export default FactureEditManager;