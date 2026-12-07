import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { IMAGES } from "../content/theme";
import "./register.css";
import authService from "../../services/authService"; 
import { useAuth } from "../../context/AuthContext";

const Register = () => {
    const navigate = useNavigate();
    const { registerSuccess } = useAuth(); 

    const [loading, setLoading] = useState(false);
    const [currentStep, setCurrentStep] = useState(1);

    const [step1Errors, setStep1Errors] = useState({});
    const [step2Errors, setStep2Errors] = useState({});

    // ⚠️ CHAMPS ADAPTÉS AU BACKEND DE TON BINÔME
    const [formData, setFormData] = useState({
        // --- Étape 1 : Structure ---
        nom: "",             // Nom de la structure
        sigle: "",
        description: "",
        adresse: "",
        telephone_structure: "",
        email_structure: "",
        logo: null,
        
        // --- Étape 2 : Utilisateur ---
        name: "",            // Nom du gérant
        prenom: "",          // Prénom du gérant
        email: "",           // Email de connexion
        telephone: "",       // Téléphone du gérant
        password: "",
        password_confirmation: ""
    });

    const [logoPreview, setLogoPreview] = useState(null);
    const [openEye, setOpenEye] = useState(false);
    const [openConfirmEye, setOpenConfirmEye] = useState(false);

    /* ================= HANDLE CHANGE ================= */
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        setStep1Errors((prev) => ({ ...prev, [name]: "" }));
        setStep2Errors((prev) => ({ ...prev, [name]: "" }));
    };

    /* ================= HANDLE LOGO CHANGE ================= */
    const handleLogoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'];
            if (!allowedTypes.includes(file.type)) {
                toast.error("Format non supporté. Utilisez JPG, PNG ou WEBP");
                return;
            }
            if (file.size > 2 * 1024 * 1024) {
                toast.error("L'image ne doit pas dépasser 2MB");
                return;
            }
            setFormData((prev) => ({ ...prev, logo: file }));
            const reader = new FileReader();
            reader.onloadend = () => setLogoPreview(reader.result);
            reader.readAsDataURL(file);
            setStep1Errors((prev) => ({ ...prev, logo: "" }));
        }
    };

    /* ================= VALIDATIONS ================= */
    const validateStep1 = () => {
        const errors = {};
        if (!formData.nom.trim()) errors.nom = "Le nom de la structure est requis";
        // Tu peux ajouter d'autres vérifications si besoin
        return errors;
    };

    const validateStep2 = () => {
        const errors = {};
        if (!formData.name.trim()) errors.name = "Le nom est requis";
        if (!formData.prenom.trim()) errors.prenom = "Le prénom est requis";
        if (!formData.email.trim()) errors.email = "L'email est requis";
        if (!formData.password.trim()) errors.password = "Le mot de passe est requis";
        if (formData.password.length < 8) errors.password = "Le mot de passe doit faire au moins 8 caractères";
        if (formData.password !== formData.password_confirmation) {
            errors.password_confirmation = "Les mots de passe ne correspondent pas";
        }
        return errors;
    };

    /* ================= NAVIGATION ================= */
    const nextStep = () => {
        const errors = validateStep1();
        setStep1Errors(errors);
        if (Object.keys(errors).length === 0) setCurrentStep(2);
    };
    const prevStep = () => setCurrentStep(1);

    /* ================= SUBMIT ================= */
    const submitHandler = async (e) => {
        e.preventDefault();
        const errors = validateStep2();
        setStep2Errors(errors);
        if (Object.keys(errors).length > 0) return;

        setLoading(true);

        try {
            // On prépare le FormData avec les noms EXACTS attendus par Laravel
            const submitData = new FormData();
            
            // Infos Structure
            submitData.append("nom", formData.nom);
            if (formData.sigle) submitData.append("sigle", formData.sigle);
            if (formData.description) submitData.append("description", formData.description);
            if (formData.adresse) submitData.append("adresse", formData.adresse);
            if (formData.telephone_structure) submitData.append("telephone_structure", formData.telephone_structure);
            if (formData.email_structure) submitData.append("email_structure", formData.email_structure);
            if (formData.logo) submitData.append("logo", formData.logo);
            
            // Infos Utilisateur
            submitData.append("name", formData.name);
            submitData.append("prenom", formData.prenom);
            submitData.append("email", formData.email);
            if (formData.telephone) submitData.append("telephone", formData.telephone);
            submitData.append("password", formData.password);
            submitData.append("password_confirmation", formData.password_confirmation);

            const response = await authService.registerStructure(submitData);

            if (response.success) {
                toast.success("Compte créé avec succès !");
                registerSuccess(response.data.user); 
                navigate("/"); 
            } else {
                if (response.errors) {
                    toast.error("Veuillez vérifier vos informations.");
                    // On affiche les erreurs Laravel dans la console pour débugger
                    console.log("Erreurs de validation :", response.errors);
                    console.log("Détail des erreurs :", JSON.stringify(response.errors, null, 2));
                } else {
                    toast.error(response.message);
                }
            }
        } catch (error) {
            toast.error("Erreur lors de l'inscription");
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    /* ================= UI ================= */
    return (
        <>
            <ToastContainer position="top-right" />
            <div className="register-wrapper">
                <div className="register-container">
                    <div className="register-card">
                        <div className="register-header">
                            <Link to="/"><img src={IMAGES.logofull} className="logo-auth" alt="logo" /></Link>
                            <h4>Créer votre compte</h4>
                            <p>Rejoignez-nous et commencez</p>
                        </div>

                        <div className="stepper-wrapper">
                            <div className={`stepper-item ${currentStep >= 1 ? "completed" : ""}`}>
                                <div className="step-counter">1</div>
                                <div className="step-name"><i className="fas fa-building me-2"></i>Structure</div>
                            </div>
                            <div className={`stepper-item ${currentStep >= 2 ? "completed" : ""}`}>
                                <div className="step-counter">2</div>
                                <div className="step-name"><i className="fas fa-user me-2"></i>Gérant</div>
                            </div>
                        </div>

                        <form onSubmit={submitHandler}>
                            {/* ================= ÉTAPE 1 : STRUCTURE ================= */}
                            {currentStep === 1 && (
                                <div className="step-content">
                                    <div className="form-group">
                                        <label><i className="fas fa-building me-2"></i>Nom de la structure *</label>
                                        <input name="nom" className="form-control-modern" value={formData.nom} onChange={handleChange} placeholder="Ex: Mon Entreprise" />
                                        {step1Errors.nom && <small className="text-danger">{step1Errors.nom}</small>}
                                    </div>
                                    <div className="form-group">
                                        <label><i className="fas fa-tag me-2"></i>Sigle <span className="optional-badge">Optionnel</span></label>
                                        <input name="sigle" className="form-control-modern" value={formData.sigle} onChange={handleChange} placeholder="Ex: ME" />
                                    </div>
                                    <div className="form-group">
                                        <label><i className="fas fa-info-circle me-2"></i>Description <span className="optional-badge">Optionnel</span></label>
                                        <textarea name="description" className="form-control-modern textarea" value={formData.description} onChange={handleChange} placeholder="Décrivez votre structure..." rows="2" />
                                    </div>
                                    <div className="form-group">
                                        <label><i className="fas fa-map-marker-alt me-2"></i>Adresse <span className="optional-badge">Optionnel</span></label>
                                        <input name="adresse" className="form-control-modern" value={formData.adresse} onChange={handleChange} placeholder="Adresse" />
                                    </div>
                                    <div className="row">
                                        <div className="col-md-6">
                                            <div className="form-group">
                                                <label><i className="fas fa-phone me-2"></i>Tél. Structure <span className="optional-badge">Optionnel</span></label>
                                                <input name="telephone_structure" className="form-control-modern" value={formData.telephone_structure} onChange={handleChange} placeholder="Téléphone" />
                                            </div>
                                        </div>
                                        <div className="col-md-6">
                                            <div className="form-group">
                                                <label><i className="fas fa-envelope me-2"></i>Email Structure <span className="optional-badge">Optionnel</span></label>
                                                <input name="email_structure" className="form-control-modern" value={formData.email_structure} onChange={handleChange} placeholder="Email" />
                                            </div>
                                        </div>
                                    </div>
                                    <div className="form-group">
                                        <label><i className="fas fa-image me-2"></i>Logo <span className="optional-badge">Optionnel</span></label>
                                        <div className="logo-upload-area">
                                            <input type="file" name="logo" accept="image/jpeg,image/png,image/jpg,image/webp" onChange={handleLogoChange} className="logo-input" id="logo-input" />
                                            <label htmlFor="logo-input" className="logo-label">
                                                <i className="fas fa-cloud-upload-alt"></i>
                                                <span>Cliquez ou glissez votre logo</span>
                                                <small>JPG, PNG, WEBP (max 2MB)</small>
                                            </label>
                                        </div>
                                        {logoPreview && (
                                            <div className="logo-preview">
                                                <img src={logoPreview} alt="Aperçu logo" />
                                                <button type="button" className="remove-logo" onClick={() => { setFormData(prev => ({ ...prev, logo: null })); setLogoPreview(null); }}>
                                                    <i className="fas fa-times"></i>
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* ================= ÉTAPE 2 : UTILISATEUR ================= */}
                            {currentStep === 2 && (
                                <div className="step-content">
                                    <div className="row">
                                        <div className="col-md-6">
                                            <div className="form-group">
                                                <label><i className="fas fa-user me-2"></i>Nom *</label>
                                                <input name="name" className="form-control-modern" value={formData.name} onChange={handleChange} placeholder="Votre nom" />
                                                {step2Errors.name && <small className="text-danger">{step2Errors.name}</small>}
                                            </div>
                                        </div>
                                        <div className="col-md-6">
                                            <div className="form-group">
                                                <label><i className="fas fa-user me-2"></i>Prénom *</label>
                                                <input name="prenom" className="form-control-modern" value={formData.prenom} onChange={handleChange} placeholder="Votre prénom" />
                                                {step2Errors.prenom && <small className="text-danger">{step2Errors.prenom}</small>}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="form-group">
                                        <label><i className="fas fa-envelope me-2"></i>Email *</label>
                                        <input name="email" className="form-control-modern" value={formData.email} onChange={handleChange} placeholder="Email de connexion" />
                                        {step2Errors.email && <small className="text-danger">{step2Errors.email}</small>}
                                    </div>
                                    <div className="form-group">
                                        <label><i className="fas fa-phone me-2"></i>Téléphone personnel <span className="optional-badge">Optionnel</span></label>
                                        <input name="telephone" className="form-control-modern" value={formData.telephone} onChange={handleChange} placeholder="Votre téléphone" />
                                    </div>
                                    <div className="row">
                                        <div className="col-md-6">
                                            <div className="form-group">
                                                <label><i className="fas fa-lock me-2"></i>Mot de passe *</label>
                                                <div className="password-wrapper">
                                                    <input type={openEye ? "text" : "password"} name="password" className="form-control-modern" value={formData.password} onChange={handleChange} placeholder="Mot de passe" />
                                                    <button type="button" className="password-toggle" onClick={() => setOpenEye(!openEye)}>
                                                        <i className={`fas fa-${openEye ? "eye-slash" : "eye"}`}></i>
                                                    </button>
                                                </div>
                                                {step2Errors.password && <small className="text-danger">{step2Errors.password}</small>}
                                            </div>
                                        </div>
                                        <div className="col-md-6">
                                            <div className="form-group">
                                                <label><i className="fas fa-lock me-2"></i>Confirmation *</label>
                                                <div className="password-wrapper">
                                                    <input type={openConfirmEye ? "text" : "password"} name="password_confirmation" className="form-control-modern" value={formData.password_confirmation} onChange={handleChange} placeholder="Confirmer" />
                                                    <button type="button" className="password-toggle" onClick={() => setOpenConfirmEye(!openConfirmEye)}>
                                                        <i className={`fas fa-${openConfirmEye ? "eye-slash" : "eye"}`}></i>
                                                    </button>
                                                </div>
                                                {step2Errors.password_confirmation && <small className="text-danger">{step2Errors.password_confirmation}</small>}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div className="navigation-buttons">
                                {currentStep === 2 && (
                                    <button type="button" className="btn-secondary" onClick={prevStep}>
                                        <i className="fas fa-arrow-left me-1"></i> Retour
                                    </button>
                                )}
                                <div style={{ flex: 1 }} />
                                {currentStep === 1 ? (
                                    <button type="button" className="btn-primary" onClick={nextStep}>
                                        Suivant <i className="fas fa-arrow-right ms-1"></i>
                                    </button>
                                ) : (
                                    <button type="submit" className="btn-success" disabled={loading}>
                                        {loading ? <><i className="fas fa-spinner fa-spin me-1"></i>Chargement...</> : <><i className="fas fa-check me-1"></i>S'inscrire</>}
                                    </button>
                                )}
                            </div>
                        </form>

                        <div className="register-footer">
                            <p>Déjà un compte ? <Link to="/login" className="login-link">Se connecter</Link></p>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Register;