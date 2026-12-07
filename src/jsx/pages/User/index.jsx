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
    Spinner,
    Modal,
    ModalHeader,
    ModalBody,
    ModalFooter
} from "reactstrap";
import { Button } from 'react-bootstrap';
import { APIClient } from '../../../services/api_helper';
import { ToastContainer, toast } from 'react-toastify';
import { useNavigate } from "react-router-dom";

const UserList = () => {
    document.title = "Utilisateurs | Dashboard";
    const navigate = useNavigate();
    
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [actionLoading, setActionLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [perPage] = useState(10);
    const [totalPages, setTotalPages] = useState(1);
    const [total, setTotal] = useState(0);
    const [search, setSearch] = useState("");
    const [selectedUser, setSelectedUser] = useState(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [showStatusModal, setShowStatusModal] = useState(false);
    const [statusAction, setStatusAction] = useState(null);

    const apiClient = useRef(new APIClient()).current;

    const getUsers = async (page = 1, searchQuery = "") => {
        setLoading(false);
        try {
            const response = await apiClient.get(`/users?page=${page}&per_page=${perPage}&search=${searchQuery}`);
            
            if (response && response.data && response.data.data) {
                setData(response.data.data);
                setCurrentPage(response.data.current_page);
                setTotalPages(response.data.last_page);
                setTotal(response.data.total);
            } else if (response && Array.isArray(response.data)) {
                setData(response.data);
                setTotalPages(1);
                setTotal(response.data.length);
            } else if (response && Array.isArray(response)) {
                setData(response);
                setTotalPages(1);
                setTotal(response.length);
            } else {
                setData([]);
                setTotal(0);
            }
            
            setLoading(true);
        } catch (error) {
            console.error("Erreur chargement:", error);
            toast.error('Erreur lors du chargement des utilisateurs');
            setLoading(true);
        }
    };

    const supprimerUser = async () => {
        if (!selectedUser) return;
        
        setActionLoading(true);
        try {
            await apiClient.delete(`/users/${selectedUser.id}`);
            toast.success('Utilisateur supprimé avec succès');
            setShowDeleteModal(false);
            setSelectedUser(null);
            getUsers(currentPage, search);
        } catch (error) {
            console.error(error);
            if (error.response && error.response.status === 403) {
                toast.error('Impossible de supprimer un administrateur');
            } else {
                toast.error('Erreur lors de la suppression');
            }
        } finally {
            setActionLoading(false);
        }
    };

    const toggleUserStatus = async () => {
        if (!selectedUser) return;
        
        const nouveauStatut = selectedUser.statut === 1 ? 0 : 1;
        const action = nouveauStatut === 1 ? 'activer' : 'désactiver';
        
        setActionLoading(true);
        try {
            await apiClient.create(`/users/toggle-status/${selectedUser.id}`, {
                statut: nouveauStatut
            });
            toast.success(`Utilisateur ${action} avec succès`);
            setShowStatusModal(false);
            setSelectedUser(null);
            setStatusAction(null);
            getUsers(currentPage, search);
        } catch (error) {
            console.error(error);
            if (error.response && error.response.status === 403) {
                toast.error('Impossible de modifier le statut d\'un administrateur');
            } else {
                toast.error(`Erreur lors de la ${action} de l'utilisateur`);
            }
        } finally {
            setActionLoading(false);
        }
    };

    const openDeleteModal = (user) => {
        if (user.roles_id === 1) {
            toast.error('Impossible de supprimer un administrateur');
            return;
        }
        setSelectedUser(user);
        setShowDeleteModal(true);
    };

    const openStatusModal = (user, action) => {
        if (user.roles_id === 1) {
            toast.error('Impossible de modifier le statut d\'un administrateur');
            return;
        }
        setSelectedUser(user);
        setStatusAction(action);
        setShowStatusModal(true);
    };

    const handlePageChange = (page) => {
        setCurrentPage(page);
        getUsers(page, search);
    };

    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            setCurrentPage(1);
            getUsers(1, search);
        }, 300);
        return () => clearTimeout(delayDebounceFn);
    }, [search]);

    useEffect(() => {
        getUsers(currentPage, search);
    }, [currentPage]);

    const formatDate = (date) => {
        if (!date) return "N/A";
        return new Date(date).toLocaleDateString("fr-FR", {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    };

    const getRoleBadge = (roles_id) => {
        if (roles_id === 1) {
            return <span className="badge bg-danger">👑 Administrateur</span>;
        }
        return <span className="badge bg-primary">👤 Utilisateur</span>;
    };

    const getStatusBadge = (statut) => {
        if (statut === 1) {
            return <span className="badge bg-success">✅ Actif</span>;
        }
        return <span className="badge bg-secondary">⭕ Désactivé</span>;
    };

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
                            <i className="fa-solid fa-users me-2"></i>
                            Utilisateurs
                        </BreadcrumbItem>
                    </Breadcrumb>
                </div>

                <Card className="my-2 border-0 shadow-lg">
                    <CardBody>
                        <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
                            <div>
                                <CardTitle className="text-decoration-none small mb-0 text-transform-none">
                                    <i className="fa-solid fa-user-group me-2"></i>
                                    Gestion des utilisateurs
                                </CardTitle>
                                <p className="text-muted small mt-1 mb-0">
                                    Total: <strong>{total}</strong> utilisateur{total > 1 ? 's' : ''}
                                </p>
                            </div>
                            <div className="d-flex gap-2">
                                <Button 
                                    variant="outline-primary btn-square"
                                    onClick={() => getUsers(currentPage, search)} 
                                    disabled={!loading}
                                    className="d-flex align-items-center gap-2"
                                >
                                    <i className="fa-solid fa-rotate"></i>
                                    <span>Rafraîchir</span>
                                </Button>
                                
                            </div>
                        </div>

                        {/* Filtre de recherche */}
                        <div className="mb-4">
                            <div style={{ width: "300px" }}>
                                <Label className="form-label fw-semibold text-secondary small mb-1">
                                    <i className="fa-solid fa-search me-1"></i>
                                    Rechercher
                                </Label>
                                <Input
                                    type="text"
                                    className="form-control border-2 shadow-none rounded-2"
                                    placeholder="Rechercher par nom ou email..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    style={{ fontSize: '0.9rem' }}
                                />
                            </div>
                        </div>

                        <div className="mt-2">
                            <Table bordered hover responsive className="align-middle">
                                <thead className="table-light">
                                    <tr>
                                        <th style={{ width: "50px" }}>#</th>
                                        <th>Nom complet</th>
                                        <th>Email</th>
                                        <th>Rôle</th>
                                        <th>Date d'inscription</th>
                                        <th>Statut</th>
                                        <th style={{ width: "150px" }} className="text-center">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {!loading ? (
                                        <tr>
                                            <td colSpan={7} className="text-center py-5">
                                                <Spinner color="primary" />
                                                <p className="mt-2 text-muted">Chargement des utilisateurs...</p>
                                             </td>
                                        </tr>
                                    ) : data.length === 0 ? (
                                        <tr>
                                            <td colSpan={7} className="text-center py-5 text-muted">
                                                <i className="fa-solid fa-users-slash fa-3x mb-3"></i>
                                                <p>Aucun utilisateur trouvé</p>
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
                                        data.map((item, index) => (
                                            <tr key={item.id}>
                                                <td className="fw-bold text-primary">
                                                    {(currentPage - 1) * perPage + index + 1}
                                                </td>
                                                <td>
                                                    <div className="d-flex align-items-center">
                                                        <div className="bg-primary bg-opacity-10 rounded-circle p-2 me-2">
                                                            <i className="fa-solid fa-user text-primary"></i>
                                                        </div>
                                                        <strong>{item.name}</strong>
                                                    </div>
                                                </td>
                                                <td>
                                                    <i className="fa-solid fa-envelope text-muted me-1"></i>
                                                    {item.email}
                                                </td>
                                                <td>{getRoleBadge(item.roles_id)}</td>
                                                <td>
                                                    <i className="fa-regular fa-calendar me-1"></i>
                                                    {formatDate(item.created_at)}
                                                </td>
                                                <td>
                                                    <div className="form-check form-switch d-flex align-items-center gap-2">
                                                        <input
                                                            className="form-check-input"
                                                            type="checkbox"
                                                            id={`statut-${item.id}`}
                                                            checked={item.statut === 1}
                                                            onChange={() => openStatusModal(item, item.statut === 1 ? 'désactiver' : 'activer')}
                                                            disabled={item.roles_id === 1 || actionLoading}
                                                            style={{ cursor: item.roles_id === 1 ? 'not-allowed' : 'pointer' }}
                                                        />
                                                        {getStatusBadge(item.statut)}
                                                    </div>
                                                </td>
                                                <td className="text-center">
                                                   
                                                    <Button
                                                        variant="danger btn-square"
                                                        size="sm"
                                                        onClick={() => openDeleteModal(item)}
                                                        disabled={item.roles_id === 1}
                                                        title={item.roles_id === 1 ? "Impossible de supprimer un administrateur" : "Supprimer"}
                                                    >
                                                        <i className="fa-solid fa-trash-alt"></i>
                                                    </Button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </Table>

                            {/* Pagination */}
                            {totalPages > 1 && (
                                <div className="d-flex justify-content-between align-items-center mt-3 flex-wrap gap-2">
                                    <div className="text-muted small">
                                        Page {currentPage} sur {totalPages} - {total} utilisateur{total > 1 ? 's' : ''}
                                    </div>
                                    <div className="d-flex gap-1">
                                        <Button
                                            variant="outline-secondary btn-square"
                                            size="sm"
                                            onClick={() => handlePageChange(currentPage - 1)}
                                            disabled={currentPage === 1 || actionLoading}
                                        >
                                            <i className="fa-solid fa-chevron-left"></i>
                                        </Button>
                                        {[...Array(Math.min(5, totalPages))].map((_, i) => {
                                            let pageNum;
                                            if (totalPages <= 5) {
                                                pageNum = i + 1;
                                            } else if (currentPage <= 3) {
                                                pageNum = i + 1;
                                            } else if (currentPage >= totalPages - 2) {
                                                pageNum = totalPages - 4 + i;
                                            } else {
                                                pageNum = currentPage - 2 + i;
                                            }
                                            return (
                                                <Button
                                                    key={pageNum}
                                                    variant={currentPage === pageNum ? "primary btn-square" : "outline-secondary btn-square"}
                                                    size="sm"
                                                    onClick={() => handlePageChange(pageNum)}
                                                    className="fw-bold"
                                                >
                                                    {pageNum}
                                                </Button>
                                            );
                                        })}
                                        <Button
                                            variant="outline-secondary btn-square"
                                            size="sm"
                                            onClick={() => handlePageChange(currentPage + 1)}
                                            disabled={currentPage === totalPages || actionLoading}
                                        >
                                            <i className="fa-solid fa-chevron-right"></i>
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </CardBody>
                </Card>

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
                        <p>Êtes-vous sûr de vouloir supprimer l'utilisateur <strong className="text-danger">"{selectedUser?.name}"</strong> ?</p>
                        <p className="text-muted small mb-0">Cette action supprimera définitivement toutes les données associées à cet utilisateur.</p>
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
                            onClick={supprimerUser}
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

                {/* Modal de confirmation changement statut */}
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
                                Modification du statut de l'utilisateur
                            </small>
                        </div>
                    </ModalHeader>
                    <ModalBody className="px-4 py-4">
                        <p>
                            Êtes-vous sûr de vouloir <strong className={statusAction === 'activer' ? 'text-success' : 'text-danger'}>
                                {statusAction}
                            </strong> l'utilisateur <strong>"{selectedUser?.name}"</strong> ?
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
                            onClick={toggleUserStatus}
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
            </Container>
        </>
    );
};

export default UserList;