// pages/PaymentSuccess.jsx
import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const reference = searchParams.get("reference");

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-6">
          <div className="card shadow-lg border-0 text-center">
            <div className="card-body p-5">
              <div className="bg-success bg-opacity-10 rounded-circle p-3 d-inline-block mb-3">
                <i className="fas fa-check-circle fa-3x text-success"></i>
              </div>
              <h4 className="fw-bold">Paiement réussi !</h4>
              <p>Votre abonnement a été activé avec succès.</p>
              <p className="text-muted small">Référence: {reference}</p>
              <Link to="/" className="btn btn-primary mt-3">
                Retour au tableau de bord
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentSuccess;