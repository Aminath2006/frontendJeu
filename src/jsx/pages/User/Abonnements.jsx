import React, { useEffect, useState, useRef } from 'react';
import {
    Container,
    Row,
    Col,
    Card,
    CardBody,
    CardTitle,
    CardText,
    Spinner,
    Alert,
    Badge,
    Button,
    Breadcrumb,
    BreadcrumbItem
} from 'reactstrap';
import { APIClient } from '../../../services/api_helper';
import { ToastContainer, toast } from 'react-toastify';
import AbonnementSubscription from './AbonnementSubscription';

const Abonnements = () => {
    const [abonnements, setAbonnements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [userId, setUserId] = useState(null);
    const apiClient = useRef(new APIClient()).current;

    useEffect(() => {
        loadCurrentUser();
    }, []);

    const loadCurrentUser = async () => {
        try {
            const response = await apiClient.get('/user');
            console.log("Utilisateur chargé:", response);
            
            if (response && response.id) {
                setUserId(response.id);
                loadUserAbonnements(response.id);
            } else if (response.data && response.data.id) {
                setUserId(response.data.id);
                loadUserAbonnements(response.data.id);
            } else {
                toast.error('Impossible de charger vos informations');
                setLoading(false);
            }
        } catch (error) {
            console.error('Erreur chargement user:', error);
            toast.error('Veuillez vous reconnecter');
            setLoading(false);
        }
    };

    const loadUserAbonnements = async (id) => {
        setLoading(true);
        try {
            const response = await apiClient.get(`/user-abonnements/user/${id}`);
            console.log("Abonnements chargés:", response);
            
            if (response && response.data) {
                setAbonnements(response.data);
            } else if (response && Array.isArray(response)) {
                setAbonnements(response);
            } else {
                setAbonnements([]);
            }
        } catch (error) {
            console.error('Erreur chargement abonnements:', error);
            if (error.response?.status !== 404) {
                toast.error('Impossible de charger vos abonnements');
            }
            setAbonnements([]);
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadge = (statut, dateFin) => {
        const isActif = dateFin ? new Date(dateFin) > new Date() : false;
        
        if (isActif) {
            return <Badge color="success" pill className="px-3 py-2">✅ Actif</Badge>;
        }
        
        switch(statut) {
            case 'expire':
                return <Badge color="danger" pill className="px-3 py-2">⏰ Expiré</Badge>;
            case 'annule':
                return <Badge color="warning" pill className="px-3 py-2">❌ Annulé</Badge>;
            default:
                return <Badge color="secondary" pill className="px-3 py-2">⚪ {statut || 'Inactif'}</Badge>;
        }
    };

    const formatPrice = (price) => {
        return parseInt(price || 0).toLocaleString('fr-FR');
    };

    const formatDate = (date) => {
        if (!date) return "N/A";
        return new Date(date).toLocaleDateString('fr-FR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    };

    const isAbonnementActif = (dateFin) => {
        return dateFin && new Date(dateFin) > new Date();
    };

    if (loading) {
        return (
            <Container className="text-center mt-5">
                <Spinner color="primary" style={{ width: '3rem', height: '3rem' }} />
                <p className="mt-3">Chargement de vos abonnements...</p>
            </Container>
        );
    }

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
                        <BreadcrumbItem active tag="span" className="text-primary fw-bold small ms-1">
                            <i className="fa-solid fa-gem me-2"></i>
                            Mes Abonnements
                        </BreadcrumbItem>
                    </Breadcrumb>
                </div>

                <Card className="my-2 border-0 shadow-lg">
                    <CardBody>
                        <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
                            <div>
                                <CardTitle className="text-decoration-none small mb-0 text-transform-none">
                                    <i className="fa-solid fa-crown me-2"></i>
                                    Gestion des abonnements
                                </CardTitle>
                                <p className="text-muted small mt-1 mb-0">
                                    {abonnements.length > 0 
                                        ? `Vous avez ${abonnements.length} abonnement${abonnements.length > 1 ? 's' : ''} actif${abonnements.length > 1 ? 's' : ''}`
                                        : "Aucun abonnement actif"}
                                </p>
                            </div>
                            <Button 
                                variant="primary btn-square"
                                onClick={() => setModalOpen(true)}
                                className="d-flex align-items-center gap-2"
                            >
                                <i className="fa-solid fa-plus"></i>
                                <span>Nouvel abonnement</span>
                            </Button>
                        </div>

                        {abonnements.length === 0 ? (
                            <div className="text-center py-5">
                                <div className="bg-info bg-opacity-10 rounded-circle p-4 d-inline-block mb-3">
                                    <i className="fa-solid fa-gem fa-3x text-info"></i>
                                </div>
                                <h5 className="fw-bold mt-3">Vous n'avez pas encore d'abonnement</h5>
                                <p className="text-muted">Souscrivez à un abonnement pour profiter de tous nos services</p>
                                <Button 
                                    variant="primary btn-square"
                                    onClick={() => setModalOpen(true)}
                                    className="mt-2"
                                >
                                    <i className="fa-solid fa-plus me-2"></i>
                                    Souscrire maintenant
                                </Button>
                            </div>
                        ) : (
                            <Row>
                                {abonnements.map((abonnement) => {
                                    const actif = isAbonnementActif(abonnement.date_fin);
                                    return (
                                        <Col lg={4} md={6} key={abonnement.id} className="mb-4">
                                            <Card className="h-100 border-0 shadow-lg rounded-3">
                                                <CardBody className="p-4">
                                                    <div className="d-flex justify-content-between align-items-start mb-3">
                                                        <div>
                                                            <div className="bg-primary bg-opacity-10 rounded-circle p-2 d-inline-block mb-2">
                                                                <i className="fa-solid fa-gem text-primary fs-4"></i>
                                                            </div>
                                                            <CardTitle tag="h5" className="mb-0 mt-2">
                                                                {abonnement.abonnement_type?.nom || 'Abonnement'}
                                                            </CardTitle>
                                                        </div>
                                                        {getStatusBadge(abonnement.statut, abonnement.date_fin)}
                                                    </div>
                                                    
                                                    <CardText className="mt-3">
                                                        <div className="border-bottom pb-2 mb-2">
                                                            <div className="d-flex justify-content-between align-items-center">
                                                                <span className="text-muted">
                                                                    <i className="fa-solid fa-money-bill-wave me-2"></i>
                                                                    Montant
                                                                </span>
                                                                <strong className="text-primary fs-5">
                                                                    {formatPrice(abonnement.montant_paye)} FCFA
                                                                </strong>
                                                            </div>
                                                        </div>
                                                        
                                                        <div className="border-bottom pb-2 mb-2">
                                                            <div className="d-flex justify-content-between align-items-center">
                                                                <span className="text-muted">
                                                                    <i className="fa-regular fa-calendar me-2"></i>
                                                                    Date début
                                                                </span>
                                                                <span>{formatDate(abonnement.date_debut)}</span>
                                                            </div>
                                                        </div>
                                                        
                                                        <div className="border-bottom pb-2 mb-2">
                                                            <div className="d-flex justify-content-between align-items-center">
                                                                <span className="text-muted">
                                                                    <i className="fa-regular fa-calendar-check me-2"></i>
                                                                    Date fin
                                                                </span>
                                                                <span className={!actif ? 'text-danger fw-bold' : ''}>
                                                                    {formatDate(abonnement.date_fin)}
                                                                </span>
                                                            </div>
                                                        </div>
                                                        
                                                        {abonnement.mode_paiement && (
                                                            <div className="pb-2">
                                                                <div className="d-flex justify-content-between align-items-center">
                                                                    <span className="text-muted">
                                                                        <i className="fa-solid fa-credit-card me-2"></i>
                                                                        Mode de paiement
                                                                    </span>
                                                                    <span className="text-capitalize">
                                                                        {abonnement.mode_paiement.replace('_', ' ')}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        )}
                                                    </CardText>
                                                    
                                                    {!actif && (
                                                        <Button 
                                                            color="primary" 
                                                            size="sm" 
                                                            block 
                                                            onClick={() => setModalOpen(true)}
                                                            className="mt-3 w-100 d-flex align-items-center justify-content-center gap-2"
                                                        >
                                                            <i className="fa-solid fa-rotate"></i>
                                                            <span>Renouveler</span>
                                                        </Button>
                                                    )}
                                                    
                                                    {actif && (
                                                        <div className="mt-3 bg-success bg-opacity-10 rounded-2 p-2 text-center">
                                                            <i className="fa-solid fa-check-circle text-success me-1"></i>
                                                            <small className="text-success">Abonnement actif</small>
                                                        </div>
                                                    )}
                                                </CardBody>
                                            </Card>
                                        </Col>
                                    );
                                })}
                            </Row>
                        )}
                    </CardBody>
                </Card>

                <AbonnementSubscription
                    isOpen={modalOpen}
                    toggle={() => {
                        setModalOpen(false);
                        if (userId) loadUserAbonnements(userId);
                    }}
                    userId={userId}
                    onSuccess={() => {
                        if (userId) loadUserAbonnements(userId);
                    }}
                />
            </Container>
        </>
    );
};

export default Abonnements;