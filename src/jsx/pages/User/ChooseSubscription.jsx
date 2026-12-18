// pages/ChooseSubscription.jsx
import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FedaCheckoutButton } from "fedapay-reactjs";
import { APIClient } from "../../../services/api_helper";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const ChooseSubscription = () => {
  const navigate = useNavigate();
  const [subscriptions, setSubscriptions] = useState([]);
  const [selectedSubscription, setSelectedSubscription] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [transactionData, setTransactionData] = useState(null);
  const [showPayment, setShowPayment] = useState(false);
  const apiClient = new APIClient();

  // Clé publique Fedapay (à mettre dans .env)
  const PUBLIC_KEY = "pk_sandbox_viFN8Atam2Rcydprb7ixBgJo";

  useEffect(() => {
    loadSubscriptions();
  }, []);

  const loadSubscriptions = async () => {
    try {
      const response = await apiClient.get("/abonnement-types?active=true");
      if (response && response.data) {
        setSubscriptions(response.data);
        if (response.data.length > 0) {
          setSelectedSubscription(response.data[0]);
        }
      }
    } catch (error) {
      toast.error("Erreur lors du chargement des abonnements");
    } finally {
      setLoading(false);
    }
  };

  // Gestion des abonnements GRATUITS (montant = 0)
  const handleFreeSubscription = async () => {
    if (!selectedSubscription) {
      toast.warning("Veuillez sélectionner un abonnement");
      return;
    }

    setProcessing(true);
    
    try {
      const userResponse = await apiClient.get("/user");
      const userId = userResponse.id || userResponse.data?.id;

      if (!userId) {
        toast.error("Vous devez être connecté");
        navigate("/login");
        return;
      }

      // Appel API pour activer l'abonnement gratuit
      const response = await apiClient.create("/abonnements/gratuit", {
        user_id: userId,
        abonnement_type_id: selectedSubscription.id
      });

      if (response && response.success) {
        toast.success("🎉 Abonnement gratuit activé avec succès !");
        
        // Mettre à jour l'utilisateur dans le localStorage
        const user = await apiClient.get("/user");
        if (user && user.data) {
          localStorage.setItem("user", JSON.stringify(user.data));
        }
        
        setTimeout(() => {
          navigate("/dashboard");
        }, 2000);
      } else {
        toast.error(response?.message || "Erreur lors de l'activation");
      }
    } catch (error) {
      console.error("Erreur:", error);
      toast.error(error.response?.data?.message || "Erreur lors de l'activation");
    } finally {
      setProcessing(false);
    }
  };

  // Gestion des abonnements PAYANTS
  const handlePaidSubscription = async () => {
    if (!selectedSubscription) {
      toast.warning("Veuillez sélectionner un abonnement");
      return;
    }

    setProcessing(true);
    
    try {
      const userResponse = await apiClient.get("/user");
      const userId = userResponse.id || userResponse.data?.id;

      if (!userId) {
        toast.error("Vous devez être connecté");
        navigate("/login");
        return;
      }

      // Créer la transaction côté backend
      const response = await apiClient.create("/fedapay/create-transaction", {
        user_id: userId,
        abonnement_type_id: selectedSubscription.id,
        montant: selectedSubscription.prix,
        description: `Abonnement ${selectedSubscription.nom}`,
        customer_email: userResponse.email,
        customer_name: userResponse.name
      });

      if (response && response.success) {
        setTransactionData({
          amount: response.data.transaction.amount,
          description: response.data.transaction.description,
          reference: response.data.transaction.reference,
          customer: response.data.transaction.customer
        });
        setShowPayment(true);
      } else {
        toast.error("Erreur lors de l'initialisation du paiement");
      }
    } catch (error) {
      console.error("Erreur:", error);
      toast.error(error.response?.data?.message || "Erreur lors de l'initialisation");
    } finally {
      setProcessing(false);
    }
  };

  // Point d'entrée principal : décide si c'est gratuit ou payant
  const handlePaymentInit = async () => {
    if (!selectedSubscription) {
      toast.warning("Veuillez sélectionner un abonnement");
      return;
    }

    // Si l'abonnement est GRATUIT (prix = 0)
    console.log(selectedSubscription.prix)
    if (selectedSubscription.prix == 0) {
      await handleFreeSubscription();
    } 
    // Sinon, c'est un abonnement PAYANT
    else {
      await handlePaidSubscription();
    }
  };

  // Callback après paiement Fedapay (pour les abonnements payants)
  const handlePaymentComplete = async (resp) => {
    const FedaPay = window['FedaPay'];
    
    if (resp.reason === FedaPay.DIALOG_DISMISSED) {
      toast.info("Paiement annulé");
      setShowPayment(false);
      setProcessing(false);
    } else if (resp.transaction?.status === 'approved') {
      // Appel API pour confirmer et activer l'abonnement
      try {
        const confirmationResponse = await apiClient.create("/fedapay/confirm-payment", {
          reference: transactionData?.reference,
          transaction_id: resp.transaction.id
        });
        
        if (confirmationResponse && confirmationResponse.success) {
          toast.success("✅ Paiement réussi ! Abonnement activé");
          setShowPayment(false);
          setProcessing(false);
          
          // Mettre à jour l'utilisateur dans le localStorage
          const user = await apiClient.get("/user");
          if (user && user.data) {
            localStorage.setItem("user", JSON.stringify(user.data));
          }
          
          setTimeout(() => {
            navigate("/dashboard");
          }, 2000);
        } else {
          toast.error("Erreur lors de l'activation de l'abonnement");
          setShowPayment(false);
          setProcessing(false);
        }
      } catch (error) {
        console.error("Erreur activation:", error);
        toast.error("Erreur lors de l'activation de l'abonnement");
        setShowPayment(false);
        setProcessing(false);
      }
    } else {
      toast.error("Le paiement a échoué");
      setShowPayment(false);
      setProcessing(false);
    }
    
    console.log("Transaction terminée:", resp.transaction);
  };

  const formatPrice = (price) => {
    return parseInt(price || 0).toLocaleString("fr-FR");
  };

  const getDureeText = (jours) => {
    if (jours >= 365) return `${Math.floor(jours / 365)} an${Math.floor(jours / 365) > 1 ? "s" : ""}`;
    if (jours >= 30) return `${Math.floor(jours / 30)} mois`;
    return `${jours} jours`;
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Chargement...</span>
        </div>
      </div>
    );
  }

  return (
    <>
      <ToastContainer />
      <div className="container py-5">
        <div className="row justify-content-center">
          <div className="col-lg-10">
            <div className="card shadow-lg border-0">
              <div className="card-body p-4">
                <div className="text-center mb-4">
                  <div className="bg-primary bg-opacity-10 rounded-circle p-3 d-inline-block mb-3">
                    <i className="fas fa-gem fa-3x text-primary"></i>
                  </div>
                  <h4 className="fw-bold">Choisissez votre abonnement</h4>
                  <p className="text-muted">Sélectionnez l'offre qui vous convient le mieux</p>
                </div>

                {/* Cartes d'abonnement */}
                <div className="row mb-4">
                  {subscriptions.map((sub) => (
                    <div className="col-md-4 mb-3" key={sub.id}>
                      <div 
                        className={`card h-100 cursor-pointer ${selectedSubscription?.id === sub.id ? 'border-primary shadow' : ''}`}
                        onClick={() => setSelectedSubscription(sub)}
                        style={{ cursor: 'pointer', transition: 'all 0.3s' }}
                      >
                        <div className="card-body text-center">
                          <div className="bg-primary bg-opacity-10 rounded-circle p-3 d-inline-block mb-3">
                            <i className="fas fa-crown fa-2x text-primary"></i>
                          </div>
                          <h5 className="fw-bold">{sub.nom}</h5>
                          
                          {/* Affichage du prix ou GRATUIT */}
                          {sub.prix === 0 ? (
                            <p className="display-6 fw-bold text-success">GRATUIT</p>
                          ) : (
                            <p className="display-6 fw-bold text-primary">{formatPrice(sub.prix)} FCFA</p>
                          )}
                          
                          <p><i className="far fa-clock me-1"></i> {getDureeText(sub.duree_jours)}</p>
                          
                          {/* Badge GRATUIT pour les offres gratuites */}
                          {sub.prix === 0 && (
                            <span className="badge bg-success px-3 py-2 mt-2">
                              <i className="fas fa-gift me-1"></i> Offre gratuite
                            </span>
                          )}
                          
                          {/* Badge sélectionné pour les offres payantes */}
                          {selectedSubscription?.id === sub.id && sub.prix > 0 && (
                            <span className="badge bg-success px-3 py-2 mt-2">
                              <i className="fas fa-check me-1"></i> Sélectionné
                            </span>
                          )}
                          
                          {/* Badge sélectionné pour les offres gratuites */}
                          {selectedSubscription?.id === sub.id && sub.prix === 0 && (
                            <span className="badge bg-primary px-3 py-2 mt-2">
                              <i className="fas fa-check me-1"></i> Sélectionné
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Récapitulatif */}
                {selectedSubscription && (
                  <div className="bg-light rounded-3 p-3 mb-4">
                    <h6 className="fw-bold mb-3">
                      <i className="fas fa-receipt me-2 text-primary"></i>
                      Récapitulatif
                    </h6>
                    <div className="d-flex justify-content-between mb-2 pb-2 border-bottom">
                      <span className="text-muted">Abonnement :</span>
                      <strong className="text-primary">{selectedSubscription.nom}</strong>
                    </div>
                    <div className="d-flex justify-content-between mb-2 pb-2 border-bottom">
                      <span className="text-muted">Durée :</span>
                      <span>{getDureeText(selectedSubscription.duree_jours)}</span>
                    </div>
                    <div className="d-flex justify-content-between pt-2">
                      <span className="fw-bold">Total à payer :</span>
                      {selectedSubscription.prix === 0 ? (
                        <span className="fw-bold text-success fs-4">GRATUIT</span>
                      ) : (
                        <span className="fw-bold text-success fs-4">
                          {formatPrice(selectedSubscription.prix)} FCFA
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Bouton d'action (FedaPay ou Activation gratuite) */}
                {!showPayment ? (
                  <div className="text-center">
                    <button 
                      className="btn btn-primary btn-lg w-100"
                      onClick={handlePaymentInit}
                      disabled={!selectedSubscription || processing}
                      style={{ padding: '14px', fontSize: '16px', borderRadius: '10px' }}
                    >
                      {processing ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2"></span>
                          Traitement en cours...
                        </>
                      ) : selectedSubscription?.prix === 0 ? (
                        <>
                          <i className="fas fa-gift me-2"></i>
                          Activer l'abonnement gratuit
                        </>
                      ) : (
                        <>
                          <i className="fas fa-credit-card me-2"></i>
                          Payer {formatPrice(selectedSubscription.prix)} FCFA avec Fedapay
                        </>
                      )}
                    </button>
                    
                    <div className="mt-3">
                      <Link to="/" className="text-muted text-decoration-none">
                        <i className="fas fa-arrow-left me-1"></i>
                        Retour au tableau de bord
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div className="payment-container">
                    <h6 className="text-center mb-3">
                      <i className="fas fa-lock me-2"></i>
                      Paiement sécurisé par Fedapay
                    </h6>
                    <FedaCheckoutButton
                      options={{
                        public_key: PUBLIC_KEY,
                        transaction: {
                          amount: transactionData?.amount,
                          description: transactionData?.description,
                          reference: transactionData?.reference,
                          customer: transactionData?.customer
                        },
                        currency: {
                          iso: 'XOF'
                        },
                        button: {
                          class: 'btn btn-success btn-lg w-100',
                          text: `Confirmer le paiement de ${formatPrice(selectedSubscription?.prix)} FCFA`
                        },
                        onComplete: handlePaymentComplete
                      }}
                    />
                    <div className="text-center mt-3">
                      <button 
                        className="btn btn-link text-muted"
                        onClick={() => {
                          setShowPayment(false);
                          setProcessing(false);
                        }}
                      >
                        <i className="fas fa-times me-1"></i>
                        Annuler
                      </button>
                    </div>
                  </div>
                )}

                {/* Sécurisé par Fedapay (visible seulement pour les offres payantes) */}
                {selectedSubscription?.prix > 0 && !showPayment && (
                  <div className="text-center mt-4">
                    <small className="text-muted">
                      <i className="fas fa-shield-alt me-1"></i>
                      Paiement 100% sécurisé par Fedapay
                    </small>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .cursor-pointer {
          cursor: pointer;
        }
        .card {
          transition: all 0.3s ease;
        }
        .card:hover {
          transform: translateY(-5px);
        }
        .payment-container {
          animation: fadeIn 0.3s ease;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </>
  );
};

export default ChooseSubscription;