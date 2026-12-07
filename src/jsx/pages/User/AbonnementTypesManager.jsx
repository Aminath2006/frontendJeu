// pages/Admin/AbonnementTypesManager.jsx
import React, { useEffect, useState, useRef } from 'react';
import {
    Container,
    Table,
    Row,
    Col,
    Card,
    CardBody,
    CardTitle,
    Breadcrumb,
    BreadcrumbItem,
    Input,
    Label,
    Modal,
    ModalHeader,
    ModalBody,
    ModalFooter,
    Form,
    FormGroup,
    Spinner,
    Badge
} from "reactstrap";
import { Button } from 'react-bootstrap';
import { APIClient } from '../../../services/api_helper';
import { ToastContainer, toast } from 'react-toastify';

const AbonnementTypesManager = () => {
    document.title = "Types d'abonnements | Dashboard";

    const [types, setTypes] = useState([]);
    const [loading, setLoading] = useState(false);
    const [actionLoading, setActionLoading] = useState(false);
    const [total, setTotal] = useState(0);
    const [search, setSearch] = useState("");
    
    // États pour le modal
    const [modalOpen, setModalOpen] = useState(false);
    const [editingType, setEditingType] = useState(null);
    const [formData, setFormData] = useState({
        nom: '',
        prix: '',
        duree_jours: ''
    });
    // États pour les modaux de confirmation
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [showStatusModal, setShowStatusModal] = useState(false);
    const [selectedType, setSelectedType] = useState(null);
    const [statusAction, setStatusAction] = useState(null);

    const apiClient = useRef(new APIClient()).current;

    // Charger les types d'abonnements
    const loadTypes = async (searchQuery = "") => {
        setLoading(false);
        try {
            const response = await apiClient.get(`/abonnement-types?search=${searchQuery}`);
            if (response && response.data) {
                setTypes(response.data);
                setTotal(response.data.length);
            } else if (response.success) {
                setTypes(response.data);
                setTotal(response.data.length);
            } else {
                setTypes([]);
                setTotal(0);
            }
            setLoading(true);
        } catch (error) {
            console.error("Erreur chargement:", error);
            toast.error('Erreur lors du chargement des types d\'abonnement');
            setLoading(true);
        }
    };

    // Soumettre le formulaire
    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!formData.nom || !formData.prix || !formData.duree_jours) {
            toast.error('Veuillez remplir tous les champs');
            return;
        }
        
        setActionLoading(true);
        
        try {
            if (editingType) {
                await apiClient.update(`/abonnement-types/${editingType.id}`, formData);
                toast.success('Type d\'abonnement modifié avec succès');
            } else {
                await apiClient.create('/abonnement-types', formData);
                toast.success('Type d\'abonnement créé avec succès');
            }
            setModalOpen(false);
            resetForm();
            loadTypes(search);
        } catch (error) {
            console.error("Erreur:", error);
            toast.error(editingType ? 'Erreur lors de la modification' : 'Erreur lors de la création');
        } finally {
            setActionLoading(false);
        }
    };

    // Supprimer un type
    const handleDelete = async () => {
        if (!selectedType) return;
        
        setActionLoading(true);
        try {
            await apiClient.delete(`/abonnement-types/${selectedType.id}`);
            toast.success('Type d\'abonnement supprimé avec succès');
            setShowDeleteModal(false);
            setSelectedType(null);
            loadTypes(search);
        } catch (error) {
            console.error("Erreur:", error);
            if (error.response && error.response.status === 400) {
                toast.error('Impossible de supprimer ce type car il est utilisé par des abonnements');
            } else {
                toast.error('Erreur lors de la suppression');
            }
        } finally {
            setActionLoading(false);
        }
    };

    // Activer/Désactiver un type
    const handleToggleStatus = async () => {
        if (!selectedType) return;
        
        const action = selectedType.is_active ? 'désactiver' : 'activer';
        
        setActionLoading(true);
        try {
            const response = await apiClient.create(`/abonnement-types/${selectedType.id}/toggle`, {});
            if (response && response.success) {
                toast.success(response.message || `Type ${action} avec succès`);
                setShowStatusModal(false);
                setSelectedType(null);
                setStatusAction(null);
                loadTypes(search);
            }
        } catch (error) {
            console.error("Erreur:", error);
            toast.error('Erreur lors du changement de statut');
        } finally {
            setActionLoading(false);
        }
    };

    // Ouvrir modal de suppression
    const openDeleteModal = (type) => {
        setSelectedType(type);
        setShowDeleteModal(true);
    };

    // Ouvrir modal de changement de statut
    const openStatusModal = (type) => {
        setSelectedType(type);
        setStatusAction(type.is_active ? 'désactiver' : 'activer');
        setShowStatusModal(true);
    };

    // Réinitialiser le formulaire
    const resetForm = () => {
        setFormData({
            nom: '',
            prix: '',
            duree_jours: ''
        });
        setEditingType(null);
    };

    // Modifier un type
    const editType = (type) => {
        setEditingType(type);
        setFormData({
            nom: type.nom,
            prix: type.prix,
            duree_jours: type.duree_jours
        });
        setModalOpen(true);
    };

    // Formater la durée
    const getDureeText = (jours) => {
        if (jours >= 365) {
            const annees = Math.floor(jours / 365);
            return `${annees} an${annees > 1 ? 's' : ''}`;
        } else if (jours >= 30) {
            const mois = Math.floor(jours / 30);
            return `${mois} mois`;
        }
        return `${jours} jours`;
    };

    const formatPrice = (price) => {
        return parseInt(price || 0).toLocaleString('fr-FR');
    };

    // Recherche avec debounce
    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            loadTypes(search);
        }, 300);
        return () => clearTimeout(delayDebounceFn);
    }, [search]);

    // Chargement initial
    useEffect(() => {
        loadTypes();
    }, []);

    return (
        <>
            <ToastContainer 
                position="top-right"
                autoClose={5000}
                hideProgressBar={false}
                newestOnTop={false}
                closeOnClick={false}
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
                theme="colored"
            />
            <Container fluid className="mt-3">
                {/* Breadcrumb stylisé */}
                <div className="bg-white px-4 py-3 rounded-2 shadow-lg d-flex align-items-center mb-4" style={{ minHeight: '50px' }}>
                    <Breadcrumb listTag="div" className="mb-0 d-flex align-items-center w-100">
                        <BreadcrumbItem href="#" tag="a" className="text-secondary text-decoration-none small">
                            Dashboard
                        </BreadcrumbItem>
                        <BreadcrumbItem href="#" tag="a" className="text-secondary text-decoration-none small">
                            Administration
                        </BreadcrumbItem>
                        <BreadcrumbItem active tag="span" className="text-primary fw-bold small ms-1">
                            <i className="fa-solid fa-gem me-2"></i>
                            Types d'abonnements
                        </BreadcrumbItem>
                    </Breadcrumb>
                </div>

                <Card className="my-2 border-0 shadow-lg">
                    <CardBody>
                        <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
                            <div>
                                <CardTitle className="text-decoration-none small mb-0 text-transform-none">
                                    <i className="fa-solid fa-crown me-2"></i>
                                    Gestion des types d'abonnements
                                </CardTitle>
                                <p className="text-muted small mt-1 mb-0">
                                    Gérez les offres d'abonnement disponibles - Total: <strong>{total}</strong> type{total > 1 ? 's' : ''}
                                </p>
                            </div>
                            <div className="d-flex gap-2">
                                <Button 
                                    variant="primary btn-square"
                                    onClick={() => {
                                        resetForm();
                                        setModalOpen(true);
                                    }}
                                    className="d-flex align-items-center gap-2"
                                >
                                    <i className="fa-solid fa-plus"></i>
                                    <span>Nouveau type</span>
                                </Button>
                                <Button 
                                    variant="outline-primary btn-square"
                                    onClick={() => loadTypes(search)}
                                    disabled={!loading}
                                    className="d-flex align-items-center gap-2"
                                >
                                    <i className="fa-solid fa-rotate"></i>
                                    <span>Rafraîchir</span>
                                </Button>
                            </div>
                        </div>

                        {/* Barre de recherche */}
                        <div className="mb-4" style={{ width: "300px" }}>
                            <Label className="form-label fw-semibold text-secondary small mb-1">
                                <i className="fa-solid fa-search me-1"></i>
                                Rechercher
                            </Label>
                            <Input
                                type="text"
                                className="form-control border-2 shadow-none rounded-2"
                                placeholder="Rechercher un type d'abonnement..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                style={{ fontSize: '0.9rem' }}
                            />
                        </div>

                        <div className="mt-2">
                            <Table bordered hover responsive className="align-middle">
                                <thead className="table-light">
                                    <tr>
                                        <th style={{ width: "50px" }}>#</th>
                                        <th>Nom</th>
                                        <th>Prix</th>
                                        <th>Durée</th>
                                        <th>Statut</th>
                                        <th style={{ width: "150px" }} className="text-center">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {!loading ? (
                                        <tr>
                                            <td colSpan={6} className="text-center py-5">
                                                <Spinner color="primary" />
                                                <p className="mt-2 text-muted">Chargement des types d'abonnement...</p>
                                             </td>
                                        </tr>
                                    ) : types.length === 0 ? (
                                        <tr>
                                            <td colSpan={6} className="text-center py-5 text-muted">
                                                <i className="fa-solid fa-gem fa-3x mb-3"></i>
                                                <p>Aucun type d'abonnement trouvé</p>
                                                {search && (
                                                    <Button 
                                                        variant="link" 
                                                        onClick={() => setSearch('')}
                                                        className="mt-2"
                                                    >
                                                        <i className="fa-solid fa-eraser me-2"></i>
                                                        Effacer la recherche
                                                    </Button>
                                                )}
                                             </td>
                                        </tr>
                                    ) : (
                                        types.map((type, index) => (
                                            <tr key={type.id}>
                                                <td className="fw-bold text-primary">{index + 1}</td>
                                                <td>
                                                    <div className="d-flex align-items-center">
                                                        <div className="bg-primary bg-opacity-10 rounded-circle p-2 me-2">
                                                            <i className="fa-solid fa-tag text-primary"></i>
                                                        </div>
                                                        <strong>{type.nom}</strong>
                                                    </div>
                                                </td>
                                                <td>
                                                    <span className="fw-bold text-success">
                                                        {formatPrice(type.prix)} FCFA
                                                    </span>
                                                </td>
                                                <td>
                                                    <Badge color="info" pill className="px-3 py-2">
                                                        <i className="fa-regular fa-clock me-1"></i>
                                                        {getDureeText(type.duree_jours)}
                                                    </Badge>
                                                </td>
                                                <td>
                                                    <span className={`badge ${type.is_active ? 'bg-success' : 'bg-secondary'} px-3 py-2`}>
                                                        {type.is_active ? '✅ Actif' : '⭕ Inactif'}
                                                    </span>
                                                </td>
                                                <td className="text-center">
                                                    <Button
                                                        variant="warning btn-square"
                                                        size="sm"
                                                        onClick={() => editType(type)}
                                                        disabled={actionLoading}
                                                        title="Modifier"
                                                        className="me-1"
                                                    >
                                                        <i className="fa-solid fa-pen"></i>
                                                    </Button>
                                                    <Button
                                                        variant="info btn-square"
                                                        size="sm"
                                                        onClick={() => openStatusModal(type)}
                                                        disabled={actionLoading}
                                                        title={type.is_active ? 'Désactiver' : 'Activer'}
                                                        className="me-1"
                                                    >
                                                        <i className="fa-solid fa-toggle-on"></i>
                                                    </Button>
                                                    <Button
                                                        variant="danger btn-square"
                                                        size="sm"
                                                        onClick={() => openDeleteModal(type)}
                                                        disabled={actionLoading}
                                                        title="Supprimer"
                                                    >
                                                        <i className="fa-solid fa-trash-alt"></i>
                                                    </Button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </Table>
                        </div>
                    </CardBody>
                </Card>
            </Container>

            {/* Modal d'ajout/modification */}
            <Modal 
                isOpen={modalOpen} 
                toggle={() => {
                    setModalOpen(false);
                    resetForm();
                }} 
                centered
                className="border-0"
                contentClassName="rounded-3 shadow-lg border-0"
            >
                <ModalHeader 
                    toggle={() => {
                        setModalOpen(false);
                        resetForm();
                    }}
                    className="border-bottom-0 pb-0 pt-4 px-4"
                >
                    <div>
                        <h5 className="fw-bold text-dark mb-0">
                            <i className="fa-solid fa-gem me-2"></i>
                            {editingType ? 'Modifier le type d\'abonnement' : 'Nouveau type d\'abonnement'}
                        </h5>
                        <small className="text-muted d-block mt-1 fw-normal">
                            {editingType ? 'Modifiez les informations de l\'abonnement' : 'Créez une nouvelle offre d\'abonnement'}
                        </small>
                    </div>
                </ModalHeader>
                <Form onSubmit={handleSubmit}>
                    <ModalBody className="px-4 py-4">
                        <FormGroup className="mb-3">
                            <Label className="form-label fw-semibold text-secondary small mb-1">
                                Nom de l'abonnement <span className="text-danger">*</span>
                            </Label>
                            <Input
                                type="text"
                                placeholder="Ex: Mensuel, Trimestriel, Annuel, Premium..."
                                className="form-control-lg border-2 shadow-none rounded-2"
                                value={formData.nom}
                                onChange={(e) => setFormData({...formData, nom: e.target.value})}
                                required
                            />
                        </FormGroup>
                        <FormGroup className="mb-3">
                            <Label className="form-label fw-semibold text-secondary small mb-1">
                                Prix (FCFA) <span className="text-danger">*</span>
                            </Label>
                            <Input
                                type="number"
                                placeholder="Ex: 5000"
                                className="form-control-lg border-2 shadow-none rounded-2"
                                value={formData.prix}
                                onChange={(e) => setFormData({...formData, prix: e.target.value})}
                                required
                            />
                        </FormGroup>
                        <FormGroup className="mb-3">
                            <Label className="form-label fw-semibold text-secondary small mb-1">
                                Durée (en jours) <span className="text-danger">*</span>
                            </Label>
                            <Input
                                type="number"
                                placeholder="Ex: 30 = 1 mois, 90 = 3 mois, 365 = 1 an"
                                className="form-control-lg border-2 shadow-none rounded-2"
                                value={formData.duree_jours}
                                onChange={(e) => setFormData({...formData, duree_jours: e.target.value})}
                                required
                            />
                            <small className="text-muted">
                                💡 30 jours = 1 mois | 90 jours = 3 mois | 365 jours = 1 an
                            </small>
                        </FormGroup>
                    </ModalBody>
                    <ModalFooter className="border-top-0 pt-0 pb-4 px-4 d-flex justify-content-end gap-2">
                        <Button 
                            variant="danger btn-square" 
                            onClick={() => {
                                setModalOpen(false);
                                resetForm();
                            }}
                        >
                            Annuler
                        </Button>
                        <Button 
                            variant="primary btn-square" 
                            type="submit" 
                            disabled={actionLoading}
                            className="d-flex align-items-center gap-2"
                        >
                            {actionLoading ? (
                                <>
                                    <Spinner size="sm" />
                                    <span>Enregistrement...</span>
                                </>
                            ) : (
                                <>
                                    <i className="fa-solid fa-save"></i>
                                    <span>{editingType ? 'Modifier' : 'Créer'}</span>
                                </>
                            )}
                        </Button>
                    </ModalFooter>
                </Form>
            </Modal>

            {/* Modal de confirmation suppression */}
            <Modal
                isOpen={showDeleteModal}
                toggle={() => setShowDeleteModal(false)}
                centered
                className="border-0"
                contentClassName="rounded-3 shadow-lg border-0"
            >
                <ModalHeader 
                    toggle={() => setShowDeleteModal(false)}
                    className="border-bottom-0 pb-0 pt-4 px-4"
                >
                    <div>
                        <h5 className="fw-bold text-dark mb-0">
                            <i className="fa-solid fa-trash-alt text-danger me-2"></i>
                            Confirmer la suppression
                        </h5>
                        <small className="text-muted d-block mt-1 fw-normal">
                            Cette action est irréversible
                        </small>
                    </div>
                </ModalHeader>
                <ModalBody className="px-4 py-4">
                    <p>Êtes-vous sûr de vouloir supprimer le type d'abonnement <strong className="text-danger">"{selectedType?.nom}"</strong> ?</p>
                    <p className="text-muted small mb-0">Cette action supprimera définitivement ce type d'abonnement.</p>
                </ModalBody>
                <ModalFooter className="border-top-0 pt-0 pb-4 px-4 d-flex justify-content-end gap-2">
                    <Button
                        variant="secondary btn-square"
                        onClick={() => setShowDeleteModal(false)}
                        disabled={actionLoading}
                    >
                        Annuler
                    </Button>
                    <Button
                        variant="danger btn-square"
                        onClick={handleDelete}
                        disabled={actionLoading}
                        className="d-flex align-items-center gap-2"
                    >
                        {actionLoading ? (
                            <>
                                <Spinner size="sm" />
                                <span>Suppression...</span>
                            </>
                        ) : (
                            <>
                                <i className="fa-solid fa-trash-alt"></i>
                                <span>Supprimer</span>
                            </>
                        )}
                    </Button>
                </ModalFooter>
            </Modal>

            {/* Modal de confirmation changement de statut */}
            <Modal
                isOpen={showStatusModal}
                toggle={() => setShowStatusModal(false)}
                centered
                className="border-0"
                contentClassName="rounded-3 shadow-lg border-0"
            >
                <ModalHeader 
                    toggle={() => setShowStatusModal(false)}
                    className="border-bottom-0 pb-0 pt-4 px-4"
                >
                    <div>
                        <h5 className="fw-bold text-dark mb-0">
                            <i className="fa-solid fa-toggle-on me-2"></i>
                            Confirmer le changement de statut
                        </h5>
                        <small className="text-muted d-block mt-1 fw-normal">
                            Modification du statut du type d'abonnement
                        </small>
                    </div>
                </ModalHeader>
                <ModalBody className="px-4 py-4">
                    <p>
                        Êtes-vous sûr de vouloir <strong className={statusAction === 'activer' ? 'text-success' : 'text-danger'}>
                            {statusAction}
                        </strong> le type d'abonnement <strong>"{selectedType?.nom}"</strong> ?
                    </p>
                </ModalBody>
                <ModalFooter className="border-top-0 pt-0 pb-4 px-4 d-flex justify-content-end gap-2">
                    <Button
                        variant="secondary btn-square"
                        onClick={() => setShowStatusModal(false)}
                        disabled={actionLoading}
                    >
                        Annuler
                    </Button>
                    <Button
                        variant={statusAction === 'activer' ? "success" : "warning"}
                        onClick={handleToggleStatus}
                        disabled={actionLoading}
                        className="d-flex align-items-center gap-2"
                    >
                        {actionLoading ? (
                            <>
                                <Spinner size="sm" />
                                <span>Confirmation...</span>
                            </>
                        ) : (
                            <>
                                <i className="fa-solid fa-check"></i>
                                <span>Confirmer</span>
                            </>
                        )}
                    </Button>
                </ModalFooter>
            </Modal>
        </>
    );
};

export default AbonnementTypesManager;