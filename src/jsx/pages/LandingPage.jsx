// pages/LandingPage.jsx
import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Container, Row, Col, Card, CardBody, Button, Modal, ModalHeader, ModalBody, ModalFooter, Input, Label } from "reactstrap";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import authService from "../../services/authService";

const LandingPage = () => {
  const navigate = useNavigate();
  const [subscriptions, setSubscriptions] = useState([]);
  const [showContactModal, setShowContactModal] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    message: ""
  });
  const [sending, setSending] = useState(false);

  useEffect(() => {
    // Vérifier si l'utilisateur est déjà connecté
    // if (authService.isAuthenticated()) {
    //   navigate("/");
    // }
  }, [navigate]);

  const handleContactSubmit = async () => {
    if (!contactForm.name || !contactForm.email || !contactForm.message) {
      toast.warning("Veuillez remplir tous les champs");
      return;
    }

    setSending(true);
    // Simuler l'envoi (à remplacer par votre API)
    setTimeout(() => {
      toast.success("Message envoyé ! Nous vous contacterons rapidement.");
      setShowContactModal(false);
      setContactForm({ name: "", email: "", message: "" });
      setSending(false);
    }, 1500);
  };

  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
      setIsMenuOpen(false);
    }
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  return (
    <>
      <ToastContainer />
      
      {/* Navigation responsive - version améliorée */}
      <nav className="navbar-landing">
        <Container>
          <div className="navbar-container">
            <Link className="navbar-brand" to="#">
              <i className="fas fa-file-invoice me-2"></i>
              Billo
            </Link>
            
            <button 
              className={`navbar-toggler ${isMenuOpen ? 'active' : ''}`} 
              onClick={toggleMenu}
              aria-label="Toggle navigation"
            >
              <span className="toggler-icon"></span>
              <span className="toggler-icon"></span>
              <span className="toggler-icon"></span>
            </button>
            
            <div className={`navbar-menu ${isMenuOpen ? 'show' : ''}`}>
              <ul className="navbar-nav">
                <li className="nav-item">
                  <Link className="nav-link" to="#" onClick={() => scrollToSection("home")}>Accueil</Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="#" onClick={() => scrollToSection("services")}>Services</Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="#" onClick={() => scrollToSection("pricing")}>Tarifs</Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="#" onClick={() => scrollToSection("contact")}>Contact</Link>
                </li>
                <li className="nav-item">
                  <Button color="primary" className="btn-login" onClick={() => navigate("/login")}>
                    <i className="fas fa-sign-in-alt me-2"></i>
                    Connexion
                  </Button>
                </li>
              </ul>
            </div>
          </div>
        </Container>
      </nav>

      {/* Hero Section - inchangé */}
      <section id="home" className="hero-section" style={{ 
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        color: "white",
        padding: "150px 0 100px 0",
        marginTop: "0"
      }}>
        <Container>
          <Row className="align-items-center">
            <Col lg={6} className="mb-5 mb-lg-0">
              <h1 className="display-3 fw-bold mb-4">
                Gérez vos factures et devis en toute simplicité
              </h1>
              <p className="lead mb-4 opacity-90">
                Billo vous aide à créer des devis, factures et reçus professionnels en quelques clics. 
                Gérez vos paiements et abonnements facilement.
              </p>
              <div className="d-flex gap-3">
                <Button color="light" size="lg" onClick={() => navigate("/page-register")}>
                  <i className="fas fa-user-plus me-2"></i>
                  S'inscrire gratuitement
                </Button>
                <Button outline color="light" size="lg" onClick={() => scrollToSection("services")}>
                  <i className="fas fa-play me-2"></i>
                  Découvrir
                </Button>
              </div>
            </Col>
            <Col lg={6}>
              <div className="text-center">
                <i className="fas fa-file-invoice-dollar fa-8x opacity-75"></i>
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Services Section - inchangé */}
      <section id="services" className="py-5">
        <Container>
          <div className="text-center mb-5">
            <h2 className="fw-bold mb-3">Nos services</h2>
            <p className="text-muted fs-5">Des outils complets pour gérer votre activité</p>
          </div>
          <Row>
            <Col lg={3} md={6} className="mb-4">
              <Card className="h-100 shadow-sm border-0 text-center">
                <CardBody className="p-4">
                  <div className="bg-primary bg-opacity-10 rounded-circle p-3 d-inline-block mb-3">
                    <i className="fas fa-file-alt fa-3x text-primary"></i>
                  </div>
                  <h5 className="fw-bold">Devis</h5>
                  <p className="text-muted small">
                    Créez des devis professionnels en quelques minutes. Personnalisez-les et envoyez-les à vos clients.
                  </p>
                </CardBody>
              </Card>
            </Col>
            <Col lg={3} md={6} className="mb-4">
              <Card className="h-100 shadow-sm border-0 text-center">
                <CardBody className="p-4">
                  <div className="bg-success bg-opacity-10 rounded-circle p-3 d-inline-block mb-3">
                    <i className="fas fa-file-invoice fa-3x text-success"></i>
                  </div>
                  <h5 className="fw-bold">Factures</h5>
                  <p className="text-muted small">
                    Générez des factures automatiquement à partir de vos devis. Suivez les paiements facilement.
                  </p>
                </CardBody>
              </Card>
            </Col>
            <Col lg={3} md={6} className="mb-4">
              <Card className="h-100 shadow-sm border-0 text-center">
                <CardBody className="p-4">
                  <div className="bg-info bg-opacity-10 rounded-circle p-3 d-inline-block mb-3">
                    <i className="fas fa-receipt fa-3x text-info"></i>
                  </div>
                  <h5 className="fw-bold">Reçus</h5>
                  <p className="text-muted small">
                    Émettez des reçus instantanément après chaque paiement. Impression et partage par email/WhatsApp.
                  </p>
                </CardBody>
              </Card>
            </Col>
            <Col lg={3} md={6} className="mb-4">
              <Card className="h-100 shadow-sm border-0 text-center">
                <CardBody className="p-4">
                  <div className="bg-warning bg-opacity-10 rounded-circle p-3 d-inline-block mb-3">
                    <i className="fas fa-credit-card fa-3x text-warning"></i>
                  </div>
                  <h5 className="fw-bold">Gestion des paiements</h5>
                  <p className="text-muted small">
                    Suivez les paiements, gérez les acomptes et les paiements différés. Relances automatiques.
                  </p>
                </CardBody>
              </Card>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Avantages Section - inchangé */}
      <section className="py-5 bg-light">
        <Container>
          <Row className="align-items-center">
            <Col lg={6} className="mb-4 mb-lg-0">
              <img 
                src="https://placehold.co/600x400/4e73df/white?text=Dashboard+Preview" 
                alt="Dashboard" 
                className="img-fluid rounded-3 shadow"
              />
            </Col>
            <Col lg={6}>
              <h3 className="fw-bold mb-3">Pourquoi choisir Billo ?</h3>
              <div className="mb-3">
                <div className="d-flex align-items-center mb-3">
                  <i className="fas fa-check-circle text-success fa-2x me-3"></i>
                  <div>
                    <h6 className="fw-bold mb-0">100% en ligne</h6>
                    <small className="text-muted">Accédez à vos documents partout, tout le temps</small>
                  </div>
                </div>
                <div className="d-flex align-items-center mb-3">
                  <i className="fas fa-lock text-primary fa-2x me-3"></i>
                  <div>
                    <h6 className="fw-bold mb-0">Sécurisé</h6>
                    <small className="text-muted">Vos données sont protégées et confidentielles</small>
                  </div>
                </div>
                <div className="d-flex align-items-center mb-3">
                  <i className="fas fa-chart-line text-info fa-2x me-3"></i>
                  <div>
                    <h6 className="fw-bold mb-0">Statistiques</h6>
                    <small className="text-muted">Analysez vos ventes et votre chiffre d'affaires</small>
                  </div>
                </div>
                <div className="d-flex align-items-center">
                  <i className="fas fa-headset text-warning fa-2x me-3"></i>
                  <div>
                    <h6 className="fw-bold mb-0">Support 24/7</h6>
                    <small className="text-muted">Une équipe à votre écoute en permanence</small>
                  </div>
                </div>
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Tarifs Section - inchangé */}
      <section id="pricing" className="py-5">
        <Container>
          <div className="text-center mb-5">
            <h2 className="fw-bold mb-3">Nos offres d'abonnement</h2>
            <p className="text-muted fs-5">Choisissez la formule qui vous correspond</p>
          </div>
          <Row className="justify-content-center">
            <Col lg={4} md={6} className="mb-4">
              <Card className="h-100 shadow-sm border-0 text-center">
                <CardBody className="p-4">
                  <div className="bg-light rounded-circle p-3 d-inline-block mb-3">
                    <i className="fas fa-gem fa-2x text-primary"></i>
                  </div>
                  <h4 className="fw-bold">Gratuit</h4>
                  <h2 className="text-primary fw-bold">0 FCFA</h2>
                  <p className="text-muted small">/ mois</p>
                  <hr />
                  <ul className="list-unstyled text-start">
                    <li className="mb-2"><i className="fas fa-check text-success me-2"></i> 5 devis par mois</li>
                    <li className="mb-2"><i className="fas fa-check text-success me-2"></i> 5 factures par mois</li>
                    <li className="mb-2"><i className="fas fa-check text-success me-2"></i> Support email</li>
                    <li className="text-muted"><i className="fas fa-times text-danger me-2"></i> Statisques avancées</li>
                  </ul>
                  <Button outline color="primary" className="mt-3 w-100" onClick={() => navigate("/page-register")}>
                    Commencer
                  </Button>
                </CardBody>
              </Card>
            </Col>
            <Col lg={4} md={6} className="mb-4">
              <Card className="h-100 shadow border-0 text-center border-primary">
                <CardBody className="p-4">
                  <div className="bg-primary bg-opacity-10 rounded-circle p-3 d-inline-block mb-3">
                    <i className="fas fa-crown fa-2x text-primary"></i>
                  </div>
                  <h4 className="fw-bold">Premium</h4>
                  <h2 className="text-primary fw-bold">5 000 FCFA</h2>
                  <p className="text-muted small">/ mois</p>
                  <hr />
                  <ul className="list-unstyled text-start">
                    <li className="mb-2"><i className="fas fa-check text-success me-2"></i> Devis illimités</li>
                    <li className="mb-2"><i className="fas fa-check text-success me-2"></i> Factures illimitées</li>
                    <li className="mb-2"><i className="fas fa-check text-success me-2"></i> Gestion des paiements</li>
                    <li className="mb-2"><i className="fas fa-check text-success me-2"></i> Statistiques avancées</li>
                    <li className="mb-2"><i className="fas fa-check text-success me-2"></i> Support prioritaire</li>
                  </ul>
                  <Button color="primary" className="mt-3 w-100" onClick={() => navigate("/page-register")}>
                    Souscrire
                  </Button>
                </CardBody>
              </Card>
            </Col>
            <Col lg={4} md={6} className="mb-4">
              <Card className="h-100 shadow-sm border-0 text-center">
                <CardBody className="p-4">
                  <div className="bg-info bg-opacity-10 rounded-circle p-3 d-inline-block mb-3">
                    <i className="fas fa-building fa-2x text-info"></i>
                  </div>
                  <h4 className="fw-bold">Entreprise</h4>
                  <h2 className="text-info fw-bold">15 000 FCFA</h2>
                  <p className="text-muted small">/ mois</p>
                  <hr />
                  <ul className="list-unstyled text-start">
                    <li className="mb-2"><i className="fas fa-check text-success me-2"></i> Tout Premium</li>
                    <li className="mb-2"><i className="fas fa-check text-success me-2"></i> Multi-utilisateurs</li>
                    <li className="mb-2"><i className="fas fa-check text-success me-2"></i> API dédiée</li>
                    <li className="mb-2"><i className="fas fa-check text-success me-2"></i> Formation incluse</li>
                    <li className="mb-2"><i className="fas fa-check text-success me-2"></i> Support dédié</li>
                  </ul>
                  <Button outline color="info" className="mt-3 w-100" onClick={() => navigate("/page-register")}>
                    Nous contacter
                  </Button>
                </CardBody>
              </Card>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Contact Section - inchangé */}
      <section id="contact" className="py-5 bg-light">
        <Container>
          <Row className="justify-content-center">
            <Col lg={8} className="text-center">
              <h2 className="fw-bold mb-3">Une question ?</h2>
              <p className="text-muted mb-4">
                Notre équipe technique est à votre disposition pour répondre à toutes vos questions.
              </p>
              <Button color="primary" size="lg" onClick={() => setShowContactModal(true)}>
                <i className="fas fa-envelope me-2"></i>
                Contacter l'équipe technique
              </Button>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Footer - inchangé */}
      <footer className="bg-dark text-white py-4">
        <Container>
          <Row>
            <Col md={4} className="mb-3 mb-md-0">
              <h5 className="fw-bold mb-3">
                <i className="fas fa-file-invoice me-2"></i>
                Billo
              </h5>
              <p className="small opacity-75">
                La solution complète pour la gestion de vos devis, factures et paiements.
              </p>
            </Col>
            <Col md={4} className="mb-3 mb-md-0">
              <h6 className="fw-bold mb-3">Liens utiles</h6>
              <ul className="list-unstyled small">
                <li className="mb-2"><Link to="#" className="text-white text-decoration-none opacity-75" onClick={() => scrollToSection("home")}>Accueil</Link></li>
                <li className="mb-2"><Link to="#" className="text-white text-decoration-none opacity-75" onClick={() => scrollToSection("services")}>Services</Link></li>
                <li className="mb-2"><Link to="#" className="text-white text-decoration-none opacity-75" onClick={() => scrollToSection("pricing")}>Tarifs</Link></li>
                <li className="mb-2"><Link to="/login" className="text-white text-decoration-none opacity-75">Connexion</Link></li>
              </ul>
            </Col>
            <Col md={4}>
              <h6 className="fw-bold mb-3">Contact</h6>
              <ul className="list-unstyled small">
                <li className="mb-2"><i className="fas fa-envelope me-2"></i> support@billo.com</li>
                <li className="mb-2"><i className="fas fa-phone me-2"></i> +229 01 23 45 67</li>
                <li className="mb-2"><i className="fab fa-whatsapp me-2"></i> +229 01 23 45 67</li>
              </ul>
            </Col>
          </Row>
          <hr className="opacity-25" />
          <div className="text-center small opacity-50">
            &copy; {new Date().getFullYear()} Billo. Tous droits réservés.
          </div>
        </Container>
      </footer>

      {/* Modal Contact - inchangé */}
      <Modal isOpen={showContactModal} toggle={() => setShowContactModal(false)} centered size="md">
        <ModalHeader toggle={() => setShowContactModal(false)}>
          <i className="fas fa-headset me-2 text-primary"></i>
          Contacter l'équipe technique
        </ModalHeader>
        <ModalBody>
          <div className="mb-3">
            <Label className="fw-semibold">Nom complet</Label>
            <Input
              type="text"
              placeholder="Votre nom"
              value={contactForm.name}
              onChange={(e) => setContactForm({...contactForm, name: e.target.value})}
            />
          </div>
          <div className="mb-3">
            <Label className="fw-semibold">Email</Label>
            <Input
              type="email"
              placeholder="votre@email.com"
              value={contactForm.email}
              onChange={(e) => setContactForm({...contactForm, email: e.target.value})}
            />
          </div>
          <div className="mb-3">
            <Label className="fw-semibold">Message</Label>
            <Input
              type="textarea"
              rows={4}
              placeholder="Décrivez votre demande..."
              value={contactForm.message}
              onChange={(e) => setContactForm({...contactForm, message: e.target.value})}
            />
          </div>
        </ModalBody>
        <ModalFooter>
          <Button color="secondary" onClick={() => setShowContactModal(false)}>Annuler</Button>
          <Button color="primary" onClick={handleContactSubmit} disabled={sending}>
            {sending ? "Envoi en cours..." : "Envoyer"}
          </Button>
        </ModalFooter>
      </Modal>

      <style>{`
        /* Styles pour la navbar responsive */
        .navbar-landing {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          background-color: white;
          box-shadow: 0 2px 20px rgba(0,0,0,0.1);
          z-index: 1030;
          padding: 0.8rem 0;
        }
        
        .navbar-container {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
        }
        
        .navbar-brand {
          font-size: 1.8rem;
          font-weight: bold;
          color: #333;
          text-decoration: none;
          transition: color 0.3s ease;
        }
        
        .navbar-brand:hover {
          color: #4e73df;
        }
        
        .navbar-brand i {
          color: #4e73df;
        }
        
        /* Bouton hamburger */
        .navbar-toggler {
          display: none;
          background: none;
          border: none;
          cursor: pointer;
          padding: 0.5rem;
          z-index: 1040;
        }
        
        .toggler-icon {
          display: block;
          width: 25px;
          height: 3px;
          margin: 5px auto;
          background-color: #333;
          transition: all 0.3s ease;
        }
        
        .navbar-toggler.active .toggler-icon:nth-child(1) {
          transform: rotate(45deg) translate(6px, 6px);
        }
        
        .navbar-toggler.active .toggler-icon:nth-child(2) {
          opacity: 0;
        }
        
        .navbar-toggler.active .toggler-icon:nth-child(3) {
          transform: rotate(-45deg) translate(6px, -6px);
        }
        
        /* Menu */
        .navbar-menu {
          display: flex;
          align-items: center;
        }
        
        .navbar-nav {
          display: flex;
          list-style: none;
          margin: 0;
          padding: 0;
          gap: 1rem;
          align-items: center;
        }
        
        .nav-item {
          list-style: none;
        }
        
        .nav-link {
          color: #333;
          font-weight: 500;
          text-decoration: none;
          padding: 0.5rem 1rem;
          transition: color 0.3s ease;
          display: inline-block;
        }
        
        .nav-link:hover {
          color: #4e73df;
        }
        
        .btn-login {
          white-space: nowrap;
        }
        
        /* Desktop */
        @media (min-width: 992px) {
          .navbar-toggler {
            display: none;
          }
          
          .navbar-menu {
            display: flex !important;
          }
        }
        
        /* Mobile et tablette */
        @media (max-width: 991px) {
          .navbar-toggler {
            display: block;
          }
          
          .navbar-menu {
            position: absolute;
            top: 100%;
            left: 0;
            right: 0;
            background: white;
            padding: 1rem;
            border-radius: 0 0 10px 10px;
            box-shadow: 0 10px 20px rgba(0,0,0,0.1);
            transform: translateY(-100%);
            opacity: 0;
            visibility: hidden;
            transition: all 0.3s ease;
          }
          
          .navbar-menu.show {
            transform: translateY(0);
            opacity: 1;
            visibility: visible;
          }
          
          .navbar-nav {
            flex-direction: column;
            align-items: stretch;
            gap: 0.5rem;
          }
          
          .nav-link {
            display: block;
            padding: 0.75rem 1rem;
            text-align: center;
          }
          
          .btn-login {
            width: 100%;
            margin-top: 0.5rem;
          }
        }
        
        .hero-section {
          margin-top: 0;
        }
        
        @media (max-width: 768px) {
          .hero-section {
            padding: 120px 0 60px 0;
          }
          .display-3 {
            font-size: 2rem;
          }
          .hero-section .d-flex {
            flex-direction: column;
            gap: 1rem !important;
          }
          .hero-section .btn {
            width: 100%;
          }
        }
      `}</style>
    </>
  );
};

export default LandingPage;