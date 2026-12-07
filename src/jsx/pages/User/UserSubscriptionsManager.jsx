// pages/Admin/UserSubscriptionsManager.jsx (version corrigée)
import React, { useState, useEffect, useRef } from "react";
import {
  Container,
  Table,
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Card,
  CardBody,
  Breadcrumb,
  BreadcrumbItem,
  Input,
  CardTitle,
  Badge,
  Spinner,
  Row,
  Col,
  Alert
} from "reactstrap";
import { Button } from 'react-bootstrap';
import { APIClient } from "../../../services/api_helper";
import { ToastContainer, toast } from "react-toastify";

const UserSubscriptionsManager = () => {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [userHistory, setUserHistory] = useState({ abonnements: [], user: null });
  const [stats, setStats] = useState(null);
  const [loadingHistory, setLoadingHistory] = useState(false);
  
  const apiClient = useRef(new APIClient()).current;

  useEffect(() => {
    loadUsers();
    loadStats();
  }, []);

  useEffect(() => {
    filterUsers();
  }, [searchTerm, users]);

  const loadUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiClient.get("/admin/users-subscriptions");
      
      if (response && response.success) {
        const usersData = Array.isArray(response.data) ? response.data : [];
        setUsers(usersData);
        setFilteredUsers(usersData);
      } else {
        throw new Error("Format de réponse invalide");
      }
    } catch (error) {
      console.error("Erreur:", error);
      setError("Impossible de charger les utilisateurs");
      toast.error("Erreur lors du chargement des utilisateurs");
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const response = await apiClient.get("/admin/subscription-stats");
      if (response && response.success) {
        setStats(response.data);
      }
    } catch (error) {
      console.error("Erreur stats:", error);
    }
  };

  const loadUserHistory = async (userId, userName, userEmail) => {
    setLoadingHistory(true);
    try {
      const response = await apiClient.get(`/admin/user-subscription-history/${userId}`);
      if (response && response.success) {
        setUserHistory({
          abonnements: response.data.abonnements || [],
          user: response.data.user || { name: userName, email: userEmail }
        });
        setSelectedUser({ id: userId, name: userName, email: userEmail });
        setShowHistoryModal(true);
      } else {
        toast.error("Aucun historique trouvé");
      }
    } catch (error) {
      console.error("Erreur détaillée:", error);
      toast.error(error.response?.data?.message || "Erreur lors du chargement de l'historique");
    } finally {
      setLoadingHistory(false);
    }
  };

  const filterUsers = () => {
    if (!searchTerm.trim()) {
      setFilteredUsers(users);
    } else {
      const filtered = users.filter(user =>
        (user.name && user.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (user.email && user.email.toLowerCase().includes(searchTerm.toLowerCase()))
      );
      setFilteredUsers(filtered);
    }
  };

  const formatDate = (date) => {
    if (!date) return "N/A";
    try {
      return new Date(date).toLocaleDateString("fr-FR", {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
    } catch {
      return "N/A";
    }
  };

  const formatPrice = (price) => {
    const num = parseInt(price || 0);
    return num.toLocaleString("fr-FR");
  };

  const getStatutBadge = (statut) => {
    const colors = {
      actif: "success",
      en_attente: "warning",
      expire: "danger",
      annule: "secondary"
    };
    return colors[statut] || "secondary";
  };

  const getStatutText = (statut) => {
    const texts = {
      actif: "✅ Actif",
      en_attente: "⏳ En attente",
      expire: "❌ Expiré",
      annule: "⭕ Annulé"
    };
    return texts[statut] || statut;
  };

  const getModePaiementIcon = (mode) => {
    const icons = {
      fedapay: "fas fa-credit-card",
      orange_money: "fas fa-phone",
      mtn_money: "fas fa-phone",
      carte: "fas fa-credit-card",
      paypal: "fab fa-paypal",
      gratuit: "fas fa-gift"
    };
    return icons[mode] || "fas fa-money-bill-wave";
  };

  const isExpired = (dateFin) => {
    return dateFin && new Date(dateFin) < new Date();
  };

  if (loading) {
    return (
      <Container className="text-center mt-5">
        <Spinner color="primary" />
        <p className="mt-3">Chargement des données...</p>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="mt-5">
        <Alert color="danger">
          <h5>Erreur</h5>
          <p>{error}</p>
          <Button onClick={loadUsers}>Réessayer</Button>
        </Alert>
      </Container>
    );
  }

  return (
    <>
      <ToastContainer />
      <Container fluid className="mt-3">
        {/* Breadcrumb */}
        <div className="bg-white px-4 py-3 rounded-2 shadow-lg d-flex align-items-center mb-4">
          <Breadcrumb listTag="div" className="mb-0 d-flex align-items-center w-100">
            <BreadcrumbItem href="#" tag="a" className="text-secondary text-decoration-none small">
              Dashboard
            </BreadcrumbItem>
            <BreadcrumbItem href="#" tag="a" className="text-secondary text-decoration-none small">
              Administration
            </BreadcrumbItem>
            <BreadcrumbItem active tag="span" className="text-primary fw-bold small ms-1">
              <i className="fas fa-users me-2"></i>
              Abonnements des utilisateurs
            </BreadcrumbItem>
          </Breadcrumb>
        </div>

        {/* Statistiques */}
        {stats && (
          <Row className="mb-4">
            <Col lg={3} md={6} className="mb-3">
              <Card className="border-0 shadow-sm">
                <CardBody className="text-center">
                  <i className="fas fa-users fa-2x text-primary mb-2"></i>
                  <h3 className="mb-0">{stats.total_users || 0}</h3>
                  <small className="text-muted">Total utilisateurs</small>
                </CardBody>
              </Card>
            </Col>
            <Col lg={3} md={6} className="mb-3">
              <Card className="border-0 shadow-sm">
                <CardBody className="text-center">
                  <i className="fas fa-check-circle fa-2x text-success mb-2"></i>
                  <h3 className="mb-0">{stats.users_with_active_subscription || 0}</h3>
                  <small className="text-muted">Avec abonnement actif</small>
                </CardBody>
              </Card>
            </Col>
            <Col lg={3} md={6} className="mb-3">
              <Card className="border-0 shadow-sm">
                <CardBody className="text-center">
                  <i className="fas fa-chart-line fa-2x text-info mb-2"></i>
                  <h3 className="mb-0">{stats.total_active_subscriptions || 0}</h3>
                  <small className="text-muted">Abonnements actifs</small>
                </CardBody>
              </Card>
            </Col>
            <Col lg={3} md={6} className="mb-3">
              <Card className="border-0 shadow-sm">
                <CardBody className="text-center">
                  <i className="fas fa-money-bill-wave fa-2x text-success mb-2"></i>
                  <h3 className="mb-0">{formatPrice(stats.total_revenue)} FCFA</h3>
                  <small className="text-muted">Chiffre d'affaires</small>
                </CardBody>
              </Card>
            </Col>
          </Row>
        )}

        <Card className="my-2 border-0 shadow-lg">
          <CardBody>
            <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
              <CardTitle className="text-decoration-none small mb-0">
                <i className="fas fa-list me-2"></i>
                Liste des utilisateurs et leurs abonnements
              </CardTitle>
              <div style={{ width: "300px" }}>
                <Input
                  type="text"
                  placeholder="Rechercher par nom ou email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="form-control border-2 shadow-none rounded-2"
                />
              </div>
            </div>

            <div className="mt-2">
              <Table bordered hover responsive className="align-middle">
                <thead className="table-light">
                  <tr>
                    <th>#</th>
                    <th>Utilisateur</th>
                    <th>Email</th>
                    <th>Abonnement actuel</th>
                    <th>Statut</th>
                    <th>Expire le</th>
                    <th className="text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="text-center py-5 text-muted">
                        <i className="fas fa-users fa-3x mb-3"></i>
                        <p>Aucun utilisateur trouvé</p>
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((user, index) => {
                      const abonnement = user.current_abonnement;
                      const expired = abonnement && isExpired(abonnement.date_fin);
                      
                      return (
                        <tr key={user.id || index} className={expired ? 'table-danger' : ''}>
                          <td>{index + 1}</td>
                          <td>
                            <div className="d-flex align-items-center">
                              <div className="bg-primary bg-opacity-10 rounded-circle p-2 me-2">
                                <i className="fas fa-user text-primary"></i>
                              </div>
                              <strong>{user.name || 'N/A'}</strong>
                            </div>
                          </td>
                          <td>{user.email || 'N/A'}</td>
                          <td>
                            {abonnement ? (
                              <div>
                                <span className="fw-bold">{abonnement.nom || 'N/A'}</span>
                                <br />
                                <small className="text-muted">
                                  <i className={getModePaiementIcon(abonnement.mode_paiement)}></i>
                                  {' '}{abonnement.montant_paye > 0 ? formatPrice(abonnement.montant_paye) + ' FCFA' : 'Gratuit'}
                                </small>
                              </div>
                            ) : (
                              <span className="text-muted">Aucun abonnement</span>
                            )}
                          </td>
                          <td>
                            {abonnement ? (
                              <Badge color={expired ? 'danger' : getStatutBadge(abonnement.statut)}>
                                {expired ? '❌ Expiré' : getStatutText(abonnement.statut)}
                              </Badge>
                            ) : (
                              <Badge color="secondary">⚪ Aucun</Badge>
                            )}
                          </td>
                          <td className={expired ? 'text-danger fw-bold' : ''}>
                            {abonnement ? formatDate(abonnement.date_fin) : 'N/A'}
                          </td>
                          <td className="text-center">
                            <Button
                              variant="info btn-square"
                              size="sm"
                              onClick={() => loadUserHistory(user.id, user.name, user.email)}
                              title="Voir l'historique"
                            >
                              <i className="fas fa-history"></i>
                            </Button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </Table>
            </div>
          </CardBody>
        </Card>

        {/* Modal Historique des abonnements */}
        <Modal
          isOpen={showHistoryModal}
          toggle={() => setShowHistoryModal(false)}
          size="lg"
          centered
          className="border-0"
          contentClassName="rounded-3 shadow-lg border-0"
        >
          <ModalHeader 
            toggle={() => setShowHistoryModal(false)}
            className="border-bottom-0 pb-0 pt-4 px-4"
          >
            <div>
              <h5 className="fw-bold text-dark mb-0">
                <i className="fas fa-history me-2"></i>
                Historique des abonnements
              </h5>
              <small className="text-muted d-block mt-1">
                {userHistory.user?.name || selectedUser?.name || 'Utilisateur'} - {userHistory.user?.email || selectedUser?.email || ''}
              </small>
            </div>
          </ModalHeader>

          <ModalBody className="px-4 py-4">
            {loadingHistory ? (
              <div className="text-center py-4">
                <Spinner color="primary" />
                <p className="mt-2">Chargement de l'historique...</p>
              </div>
            ) : userHistory.abonnements?.length === 0 ? (
              <div className="text-center py-4">
                <i className="fas fa-inbox fa-3x text-muted mb-3"></i>
                <p>Aucun abonnement trouvé</p>
              </div>
            ) : (
              <Table bordered responsive size="sm">
                <thead className="table-light">
                  <tr>
                    <th>Référence</th>
                    <th>Abonnement</th>
                    <th>Début</th>
                    <th>Fin</th>
                    <th>Montant</th>
                    <th>Paiement</th>
                    <th>Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {userHistory.abonnements?.map((abonnement, idx) => (
                    <tr key={abonnement.id || idx}>
                      <td><code>{abonnement.reference || 'N/A'}</code></td>
                      <td className="fw-bold">{abonnement.abonnement_type || 'N/A'}</td>
                      <td>{formatDate(abonnement.date_debut)}</td>
                      <td className={isExpired(abonnement.date_fin) ? 'text-danger' : ''}>
                        {formatDate(abonnement.date_fin)}
                      </td>
                      <td>
                        {abonnement.montant_paye > 0 ? formatPrice(abonnement.montant_paye) + ' FCFA' : 'Gratuit'}
                      </td>
                      <td>
                        <i className={getModePaiementIcon(abonnement.mode_paiement)}></i>
                        {' '}{abonnement.mode_paiement || 'N/A'}
                      </td>
                      <td>
                        <Badge color={getStatutBadge(abonnement.statut)}>
                          {getStatutText(abonnement.statut)}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="table-light">
                  <tr>
                    <td colSpan="4" className="text-end fw-bold">Total :</td>
                    <td className="fw-bold text-success">
                      {formatPrice(userHistory.abonnements?.reduce((sum, a) => sum + (a.montant_paye || 0), 0))} FCFA
                    </td>
                    <td colSpan="2"></td>
                  </tr>
                </tfoot>
              </Table>
            )}
          </ModalBody>

          <ModalFooter className="border-top-0 pt-0 pb-4 px-4">
            <Button variant="secondary btn-square" onClick={() => setShowHistoryModal(false)}>
              <i className="fas fa-times me-2"></i>
              Fermer
            </Button>
          </ModalFooter>
        </Modal>
      </Container>
    </>
  );
};

export default UserSubscriptionsManager;