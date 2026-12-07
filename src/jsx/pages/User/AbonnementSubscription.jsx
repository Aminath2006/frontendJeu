// pages/User/AbonnementSubscription.jsx
import React, { useEffect, useState } from 'react';
import { Modal, ModalHeader, ModalBody, ModalFooter, Button, FormGroup, Label, Input, Alert, Spinner } from 'reactstrap';
import { APIClient } from '../../../services/api_helper';
import { toast } from 'react-toastify';

const AbonnementSubscription = ({ isOpen, toggle, userId, onSuccess }) => {
    const [types, setTypes] = useState([]);
    const [selectedType, setSelectedType] = useState(null);
    const [modePaiement, setModePaiement] = useState('');
    const [loading, setLoading] = useState(false);
    const [loadingTypes, setLoadingTypes] = useState(false);
    const [selectedTypeDetails, setSelectedTypeDetails] = useState(null);

    const apiClient = new APIClient();

    useEffect(() => {
        if (isOpen) {
            loadTypes();
            // Réinitialiser la sélection quand le modal s'ouvre
            setSelectedType(null);
            setModePaiement('');
            setSelectedTypeDetails(null);
        }
    }, [isOpen]);

    const loadTypes = async () => {
        setLoadingTypes(true);
        try {
            const response = await apiClient.get('/abonnement-types/active');
            if (response.success) {
                setTypes(response.data);
            } else {
                toast.error('Erreur lors du chargement des offres');
            }
        } catch (error) {
            console.error('Erreur chargement:', error);
            toast.error('Impossible de charger les offres d\'abonnement');
        } finally {
            setLoadingTypes(false);
        }
    };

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

    const handleSelectType = (type) => {
        setSelectedType(type.id);
        setSelectedTypeDetails(type);
    };
    

    const handleSubscribe = async () => {
        if (!selectedType) {
            toast.error('Veuillez sélectionner une offre');
            return;
        }
        if (!modePaiement) {
            toast.error('Veuillez sélectionner un mode de paiement');
            return;
        }

        setLoading(true);
        try {
            const response = await apiClient.create(`/user-abonnements/subscribe/${userId}`, {
                abonnement_type_id: selectedType,
                mode_paiement: modePaiement
            });
            
            if (response.success) {
                toast.success('Abonnement souscrit avec succès !');
                
                // Afficher un message détaillé
                const abonnement = response.data;
                toast.info(
                    `📅 Début: ${new Date(abonnement.abonnement.date_debut).toLocaleDateString('fr-FR')}\n` +
                    `⏰ Fin: ${new Date(abonnement.abonnement.date_fin).toLocaleDateString('fr-FR')}\n` +
                    `💰 Montant: ${abonnement.abonnement.montant_paye.toLocaleString()} FCFA`,
                    { autoClose: 8000 }
                );
                
                if (onSuccess) onSuccess(response.data);
                toggle();
            }
        } catch (error) {
            console.error('Erreur souscription:', error);
            const errorMessage = error.response?.data?.message || 'Erreur lors de la souscription';
            toast.error(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal isOpen={isOpen} toggle={toggle} size="lg" backdrop="static" className="subscription-modal">
            <ModalHeader toggle={toggle} className="bg-primary text-white">
                <div>
                    <h5 className="mb-0 text-white">
                        <i className="las la-gem me-2"></i> Souscrire un abonnement
                    </h5>
                    <small className="text-white-50">Choisissez l'offre qui vous convient</small>
                </div>
            </ModalHeader>
            <ModalBody>
                <Alert color="info" className="mb-4">
                    <i className="las la-info-circle me-2"></i> 
                    Souscrivez à un abonnement pour accéder à toutes les fonctionnalités premium
                </Alert>

                {loadingTypes ? (
                    <div className="text-center py-5">
                        <Spinner color="primary" style={{ width: '3rem', height: '3rem' }} />
                        <p className="mt-3 text-muted">Chargement des offres disponibles...</p>
                    </div>
                ) : types.length === 0 ? (
                    <Alert color="warning" className="text-center">
                        <i className="las la-exclamation-triangle fa-2x mb-2"></i>
                        <p className="mb-0">Aucune offre disponible pour le moment.</p>
                        <small className="text-muted">Veuillez réessayer plus tard</small>
                    </Alert>
                ) : (
                    <>
                        <div className="row">
                            {types.map((type) => (
                                <div className="col-md-4 mb-4" key={type.id}>
                                    <div 
                                        className={`card h-100 subscription-card ${selectedType === type.id ? 'border-primary shadow-lg selected' : 'border'}`}
                                        style={{ cursor: 'pointer', transition: 'all 0.3s ease' }}
                                        onClick={() => handleSelectType(type)}
                                    >
                                        <div className="card-body text-center">
                                            {selectedType === type.id && (
                                                <div className="position-absolute top-0 end-0 m-2">
                                                    <i className="las la-check-circle text-primary fa-2x"></i>
                                                </div>
                                            )}
                                            <div className="mb-3">
                                                <i className="las la-gem text-primary" style={{ fontSize: '3rem' }}></i>
                                            </div>
                                            <h5 className="card-title fw-bold">{type.nom}</h5>
                                            <h2 className="text-primary mt-3">
                                                {parseInt(type.prix).toLocaleString()} <small className="fs-6">FCFA</small>
                                            </h2>
                                            <p className="text-muted">
                                                <i className="las la-calendar-alt me-1"></i> {getDureeText(type.duree_jours)}
                                            </p>
                                            <hr className="my-3" />
                                            <ul className="list-unstyled text-start small">
                                                <li className="mb-2">
                                                    <i className="las la-check-circle text-success me-2"></i> 
                                                    Accès complet à la plateforme
                                                </li>
                                                <li className="mb-2">
                                                    <i className="las la-check-circle text-success me-2"></i> 
                                                    Support prioritaire 24/7
                                                </li>
                                                <li className="mb-2">
                                                    <i className="las la-check-circle text-success me-2"></i> 
                                                    Mises à jour gratuites
                                                </li>
                                                <li className="mb-2">
                                                    <i className="las la-check-circle text-success me-2"></i> 
                                                    Annulation sans frais
                                                </li>
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {selectedTypeDetails && (
                            <Alert color="success" className="mt-3">
                                <div className="d-flex justify-content-between align-items-center">
                                    <div>
                                        <strong>✓ Offre sélectionnée :</strong> {selectedTypeDetails.nom}
                                        <br />
                                        <small>Prix: {parseInt(selectedTypeDetails.prix).toLocaleString()} FCFA / {getDureeText(selectedTypeDetails.duree_jours)}</small>
                                    </div>
                                    <i className="las la-smile-wink fa-2x"></i>
                                </div>
                            </Alert>
                        )}

                        <FormGroup className="mt-4">
                            <Label className="fw-bold">
                                <i className="las la-credit-card me-1"></i> Mode de paiement
                            </Label>
                            <Input
                                type="select"
                                value={modePaiement}
                                onChange={(e) => setModePaiement(e.target.value)}
                                className="form-select form-select-lg"
                            >
                                <option value="">-- Sélectionner un mode de paiement --</option>
                                <option value="orange_money">📱 Orange Money</option>
                                <option value="mtn_money">📱 MTN Money</option>
                                <option value="wave">🌊 Wave</option>
                                <option value="carte">💳 Carte bancaire (Visa/Mastercard)</option>
                                <option value="paypal">💰 PayPal</option>
                            </Input>
                        </FormGroup>
                    </>
                )}
            </ModalBody>
            <ModalFooter>
                <Button color="light" onClick={toggle} disabled={loading}>
                    <i className="las la-times me-1"></i> Annuler
                </Button>
                <Button 
                    color="primary" 
                    onClick={handleSubscribe} 
                    disabled={loading || !selectedType || !modePaiement || types.length === 0}
                    className="px-4"
                >
                    {loading ? (
                        <>
                            <Spinner size="sm" className="me-2" /> 
                            Souscription en cours...
                        </>
                    ) : (
                        <>
                            <i className="las la-check-circle me-1"></i> 
                            Confirmer et payer
                        </>
                    )}
                </Button>
            </ModalFooter>
        </Modal>
    );
};

export default AbonnementSubscription;