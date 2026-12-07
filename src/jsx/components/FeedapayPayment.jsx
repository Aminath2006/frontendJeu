// components/FeedapayPayment.jsx
import React, { useState } from 'react';
import { Modal, ModalHeader, ModalBody, ModalFooter, Button, Spinner, Alert } from 'reactstrap';
import feedapayService from '../../services/feedapay';

const FeedapayPayment = ({ isOpen, toggle, amount, description, onSuccess, onError, userEmail, userPhone, userName }) => {
    const [loading, setLoading] = useState(false);
    const [paymentUrl, setPaymentUrl] = useState(null);
    const [step, setStep] = useState('form'); // form, payment, success
    const [selectedMethod, setSelectedMethod] = useState('orange_money');

    const paymentMethods = [
        { id: 'orange_money', name: 'Orange Money', icon: 'fa-solid fa-phone', color: '#fd7e14', bgColor: '#fff5f0' },
        { id: 'mtn_money', name: 'MTN Money', icon: 'fa-solid fa-phone', color: '#ffc107', bgColor: '#fffef5' },
        { id: 'wave', name: 'Wave', icon: 'fa-solid fa-wifi', color: '#00a2ff', bgColor: '#f0f9ff' },
        { id: 'carte', name: 'Carte bancaire', icon: 'fa-solid fa-credit-card', color: '#4e73df', bgColor: '#f8f9fc' }
    ];

    const initializePayment = async () => {
        setLoading(true);
        try {
            const paymentData = {
                amount: amount,
                currency: 'XOF',
                description: description,
                customer: {
                    name: userName,
                    email: userEmail,
                    phone: userPhone
                },
                payment_method: selectedMethod,
                callback_url: window.location.origin + '/payment-callback',
                return_url: window.location.origin + '/payment-success'
            };

            const response = await feedapayService.initializePayment(paymentData);
            
            if (response && response.payment_url) {
                setPaymentUrl(response.payment_url);
                setStep('payment');
                
                // Ouvrir la fenêtre de paiement
                const paymentWindow = window.open(response.payment_url, '_blank', 'width=800,height=600');
                
                // Vérifier périodiquement le statut du paiement
                const interval = setInterval(async () => {
                    const status = await feedapayService.checkPaymentStatus(response.transaction_id);
                    if (status.status === 'completed') {
                        clearInterval(interval);
                        setStep('success');
                        onSuccess(status);
                        setTimeout(() => {
                            toggle();
                            window.location.reload();
                        }, 3000);
                    } else if (status.status === 'failed') {
                        clearInterval(interval);
                        onError('Le paiement a échoué');
                        setStep('form');
                    }
                }, 5000);
            }
        } catch (error) {
            console.error('Payment error:', error);
            onError('Erreur lors de l\'initialisation du paiement');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal isOpen={isOpen} toggle={toggle} centered size="md" className="border-0">
            <ModalHeader toggle={toggle} className="border-bottom-0 pb-0 pt-4 px-4">
                <div>
                    <h5 className="fw-bold text-dark mb-0">
                        <i className="fa-solid fa-credit-card me-2"></i>
                        Paiement par Feedapay
                    </h5>
                    <small className="text-muted d-block mt-1">
                        Montant à payer: <strong className="text-primary">{amount.toLocaleString()} FCFA</strong>
                    </small>
                </div>
            </ModalHeader>
            
            <ModalBody className="px-4 py-4">
                {step === 'form' && (
                    <>
                        <div className="mb-4">
                            <label className="form-label fw-semibold mb-3">Choisissez votre moyen de paiement</label>
                            <div className="row">
                                {paymentMethods.map((method) => (
                                    <div className="col-6 mb-2" key={method.id}>
                                        <div
                                            className={`payment-method-card ${selectedMethod === method.id ? 'selected' : ''}`}
                                            onClick={() => setSelectedMethod(method.id)}
                                            style={{
                                                cursor: 'pointer',
                                                border: selectedMethod === method.id ? `2px solid ${method.color}` : '1px solid #e9ecef',
                                                borderRadius: '10px',
                                                padding: '12px',
                                                textAlign: 'center',
                                                transition: 'all 0.3s ease',
                                                backgroundColor: selectedMethod === method.id ? method.bgColor : '#fff'
                                            }}
                                        >
                                            <i className={`${method.icon} fa-2x mb-2`} style={{ color: method.color }}></i>
                                            <div>
                                                <small className="fw-bold">{method.name}</small>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="alert alert-info">
                            <i className="fa-solid fa-info-circle me-2"></i>
                            <small>
                                Vous serez redirigé vers la plateforme sécurisée Feedapay pour effectuer votre paiement.
                                Après validation, votre abonnement sera automatiquement activé.
                            </small>
                        </div>
                    </>
                )}

                {step === 'payment' && (
                    <div className="text-center py-4">
                        <Spinner color="primary" />
                        <p className="mt-3">Redirection vers la plateforme de paiement...</p>
                        <small className="text-muted">Veuillez patienter quelques instants</small>
                    </div>
                )}

                {step === 'success' && (
                    <div className="text-center py-4">
                        <div className="bg-success bg-opacity-10 rounded-circle p-3 d-inline-block mb-3">
                            <i className="fa-solid fa-check-circle fa-3x text-success"></i>
                        </div>
                        <h5 className="fw-bold">Paiement réussi !</h5>
                        <p>Votre abonnement a été activé avec succès.</p>
                        <p className="text-muted">Redirection en cours...</p>
                    </div>
                )}
            </ModalBody>

            <ModalFooter className="border-top-0 pt-0 pb-4 px-4">
                {step === 'form' && (
                    <div className="w-100">
                        <button
                            className="btn btn-primary w-100"
                            onClick={initializePayment}
                            disabled={loading}
                            style={{ padding: '12px', borderRadius: '10px' }}
                        >
                            {loading ? (
                                <>
                                    <Spinner size="sm" className="me-2" />
                                    Initialisation...
                                </>
                            ) : (
                                <>
                                    <i className="fa-solid fa-lock me-2"></i>
                                    Payer {amount.toLocaleString()} FCFA
                                </>
                            )}
                        </button>
                        <p className="text-center text-muted small mt-3 mb-0">
                            <i className="fa-solid fa-shield-alt me-1"></i>
                            Paiement sécurisé par Feedapay
                        </p>
                    </div>
                )}
            </ModalFooter>

            <style jsx>{`
                .payment-method-card {
                    transition: all 0.3s ease;
                }
                .payment-method-card:hover {
                    transform: translateY(-3px);
                    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
                }
                .payment-method-card.selected {
                    transform: translateY(-2px);
                    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
                }
            `}</style>
        </Modal>
    );
};

export default FeedapayPayment;