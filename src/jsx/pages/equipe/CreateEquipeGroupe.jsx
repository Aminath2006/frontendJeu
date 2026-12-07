import React, { useState, useEffect } from "react";
import { Container, Table, Row, Col, Card, CardBody, Input, Label, CardHeader, Button, Form } from "reactstrap";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import BreadCrumb from "../../Components/BreadCrumb";
import Pagination from "../../Components/Pagination";
import axiosInstance from "../../../services/axiosConfig";
import equipeGroupeService from "../../../services/equipeGroupeService";

const CreateEquipeGroupe = () => {
    document.title = "Affectations | Velzon";

    // --- ÉTATS ---
    const [loading, setLoading] = useState(false);
    const [isUpdate, setIsUpdate] = useState(false);
    const [affectationId, setAffectationId] = useState(null);
    const [formData, setFormData] = useState({
        equipe_id: "",
        groupe_id: "",
        active: true,
    });

    // Listes pour les menus
    const [equipes, setEquipes] = useState([]);
    const [groupes, setGroupes] = useState([]);

    // Liste et pagination
    const [data, setData] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [load, setLoad] = useState(false);
    const [errors, setErrors] = useState({});

    // 1. Charger les listes au démarrage
    useEffect(() => {
        const fetchData = async () => {
            try {
                // Charger les équipes
                const resEquipes = await axiosInstance.get("/equipes?per_page=100");
                setEquipes(resEquipes.data.data || []);

                // Charger les groupes (à adapter à ta route)
                const resGroupes = await axiosInstance.get("/groupes?per_page=100");
                setGroupes(resGroupes.data.data || []);

                getAffectations(currentPage);
            } catch (error) {
                toast.error("Erreur de chargement des données");
            }
        };
        fetchData();
    }, [currentPage]);

    const getAffectations = async (page = 1) => {
        setLoad(false);
        try {
            const result = await equipeGroupeService.getAllAffectations(page);
            if (result.success) {
                setData(result.data);
                if (result.meta) {
                    setCurrentPage(result.meta.current_page);
                    setTotalPages(result.meta.last_page);
                }
            }
        } catch (error) {
            toast.error("Erreur lors du chargement");
        } finally {
            setLoad(true);
        }
    };

    // 2. Gérer les changements
    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
        setErrors(prev => ({ ...prev, [name]: "" }));
    };

    // 3. Soumettre
    const soumettreFormulaire = async (e) => {
        e.preventDefault();
        setLoading(true);
        setErrors({});

        const dataToSend = {
            equipe_id: parseInt(formData.equipe_id),
            groupe_id: parseInt(formData.groupe_id),
            active: formData.active ? 1 : 0,
        };

        try {
            let result;
            if (isUpdate) {
                result = await equipeGroupeService.updateAffectation(affectationId, dataToSend);
            } else {
                result = await equipeGroupeService.createAffectation(dataToSend);
            }

            if (result.success) {
                toast.success(isUpdate ? "Affectation modifiée !" : "Affectation créée !");
                annuler();
                getAffectations(currentPage);
            } else {
                if (result.errors) {
                    setErrors(result.errors);
                    toast.error("Veuillez corriger les erreurs.");
                } else {
                    toast.error(result.message);
                }
            }
        } catch (error) {
            toast.error("Erreur inattendue");
        } finally {
            setLoading(false);
        }
    };

    // 4. Éditer
    const editerAffectation = (affectation) => {
        setFormData({
            equipe_id: affectation.equipe_id || "",
            groupe_id: affectation.groupe_id || "",
            active: affectation.active !== undefined ? affectation.active : true,
        });
        setIsUpdate(true);
        setAffectationId(affectation.id);
    };

    // 5. Annuler
    const annuler = () => {
        setFormData({ equipe_id: "", groupe_id: "", active: true });
        setIsUpdate(false);
        setAffectationId(null);
        setErrors({});
    };

    // 6. Supprimer
    const supprimerAffectation = async (id) => {
        if (window.confirm("Supprimer cette affectation ?")) {
            const result = await equipeGroupeService.deleteAffectation(id);
            if (result.success) {
                toast.success("Affectation supprimée !");
                getAffectations(currentPage);
            } else {
                toast.error(result.message);
            }
        }
    };

    return (
        <div className="page-content">
            <Container fluid={true}>
                <BreadCrumb title="Affectations" breadcrumbItem="Équipes & Groupes" />
                <ToastContainer position="top-right" theme="colored" />
                <Row>
                    {/* FORMULAIRE */}
                    <Col md={5}>
                        <Card>
                            <CardHeader>{isUpdate ? "Modifier" : "Affecter"} une Équipe à un Groupe</CardHeader>
                            <CardBody>
                                <Form onSubmit={soumettreFormulaire}>
                                    <div className="mt-2">
                                        <Label className="form-label">Équipe *</Label>
                                        <Input type="select" name="equipe_id" value={formData.equipe_id} onChange={handleChange}>
                                            <option value="">Sélectionnez une équipe</option>
                                            {equipes.map(e => <option key={e.id} value={e.id}>{e.nom}</option>)}
                                        </Input>
                                        {errors.equipe_id && <div className="text-danger">{errors.equipe_id[0]}</div>}
                                    </div>

                                    <div className="mt-2">
                                        <Label className="form-label">Groupe *</Label>
                                        <Input type="select" name="groupe_id" value={formData.groupe_id} onChange={handleChange}>
                                            <option value="">Sélectionnez un groupe</option>
                                            {groupes.map(g => <option key={g.id} value={g.id}>{g.nom}</option>)}
                                        </Input>
                                        {errors.groupe_id && <div className="text-danger">{errors.groupe_id[0]}</div>}
                                    </div>

                                    <div className="mt-3">
                                        <Label className="form-label d-block">Active</Label>
                                        <div className="form-check form-switch">
                                            <Input type="checkbox" name="active" checked={formData.active} onChange={handleChange} className="form-check-input" />
                                            <Label className="form-check-label">{formData.active ? "Oui" : "Non"}</Label>
                                        </div>
                                    </div>

                                    <div className="mt-3 d-flex">
                                        <Button color="primary" type="submit" disabled={loading}>
                                            {loading ? 'Traitement...' : isUpdate ? 'Mettre à jour' : 'Affecter'}
                                        </Button>
                                        {isUpdate && (
                                            <Button color="warning" className="ms-2" onClick={annuler}>
                                                Annuler
                                            </Button>
                                        )}
                                    </div>
                                </Form>
                            </CardBody>
                        </Card>
                    </Col>

                    {/* LISTE */}
                    <Col md={7}>
                        <Card>
                            <CardHeader>Liste des Affectations</CardHeader>
                            <CardBody>
                                <div className="table-responsive">
                                    <Table className="align-middle table-nowrap mb-0">
                                        <thead className="table-light text-muted">
                                            <tr>
                                                <th>N°</th>
                                                <th>Équipe</th>
                                                <th>Groupe</th>
                                                <th>Active</th>
                                                <th>Action</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {load === false ? (
                                                <tr><td colSpan="5" className="text-center">Chargement...</td></tr>
                                            ) : data.length === 0 ? (
                                                <tr><td colSpan="5" className="text-center">Aucune affectation trouvée.</td></tr>
                                            ) : (
                                                data.map((item, index) => (
                                                    <tr key={index}>
                                                        <td>{index + 1}</td>
                                                        <td>{item.equipe?.nom}</td>
                                                        <td>{item.groupe?.nom}</td>
                                                        <td>{item.active ? 'Oui' : 'Non'}</td>
                                                        <td>
                                                            <Button color="warning" size="sm" onClick={() => editerAffectation(item)}>
                                                                <i className="las la-pen"></i>
                                                            </Button>
                                                            <Button color="danger" size="sm" className="ms-2" onClick={() => supprimerAffectation(item.id)}>
                                                                <i className="las la-trash-alt"></i>
                                                            </Button>
                                                        </td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </Table>
                                </div>

                                {totalPages > 1 && (
                                    <Pagination
                                        currentPage={currentPage}
                                        totalPages={totalPages}
                                        onPageChange={(page) => setCurrentPage(page)}
                                    />
                                )}
                            </CardBody>
                        </Card>
                    </Col>
                </Row>
            </Container>
        </div>
    );
};

export default CreateEquipeGroupe;