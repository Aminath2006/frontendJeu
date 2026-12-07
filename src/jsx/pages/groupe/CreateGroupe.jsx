import React, { useState, useEffect } from "react";
import { Container, Table, Row, Col, Card, CardBody, Input, Label, CardHeader, Button, Form } from "reactstrap";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import BreadCrumb from "../../Components/BreadCrumb";
import Pagination from "../../Components/Pagination";
import axiosInstance from "../../../services/axiosConfig"; // Ajouté
import groupeService from "../../../services/groupeService";

const CreateGroupe = () => {
    document.title = "Groupes | Velzon";

    // --- ÉTATS DU FORMULAIRE ---
    const [loading, setLoading] = useState(false);
    const [isUpdate, setIsUpdate] = useState(false);
    const [groupeId, setGroupeId] = useState(null);
    const [etapes, setEtapes] = useState([]); // <-- AJOUTÉ : Pour le menu déroulant
    const [formData, setFormData] = useState({
        etape_id: "", 
        nom: "",
        description: "",
        active: true,
    });
    const [errors, setErrors] = useState({});

    // --- ÉTATS POUR LA LISTE ---
    const [data, setData] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [search, setSearch] = useState("");
    const [load, setLoad] = useState(false);

    // 1. Charger la liste et les étapes
    useEffect(() => {
        // Charger les étapes pour le menu déroulant
        axiosInstance.get("/etapes?per_page=100").then(res => {
            setEtapes(res.data.data || []);
        }).catch(() => toast.error("Erreur chargement des étapes"));

        getGroupes(currentPage, search);
    }, [currentPage, search]);

    const getGroupes = async (page = 1, searchQuery = "") => {
        setLoad(false);
        try {
            const result = await groupeService.getAllGroupes(page, searchQuery);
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
            ...formData,
            etape_id: parseInt(formData.etape_id),
            active: formData.active ? 1 : 0,
        };

        try {
            let result;
            if (isUpdate) {
                result = await groupeService.updateGroupe(groupeId, dataToSend);
            } else {
                result = await groupeService.createGroupe(dataToSend);
            }

            if (result.success) {
                toast.success(isUpdate ? "Groupe modifié !" : "Groupe créé !");
                annuler();
                getGroupes(currentPage, search);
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
    const editerGroupe = (groupe) => {
        setFormData({
            etape_id: groupe.etape_id || "",
            nom: groupe.nom || "",
            description: groupe.description || "",
            active: groupe.active !== undefined ? groupe.active : true,
        });
        setIsUpdate(true);
        setGroupeId(groupe.id);
    };

    // 5. Annuler
    const annuler = () => {
        setFormData({ etape_id: "", nom: "", description: "", active: true });
        setIsUpdate(false);
        setGroupeId(null);
        setErrors({});
    };

    // 6. Supprimer
    const supprimerGroupe = async (id) => {
        if (window.confirm("Supprimer ce groupe ?")) {
            const result = await groupeService.deleteGroupe(id);
            if (result.success) {
                toast.success("Groupe supprimé !");
                getGroupes(currentPage, search);
            } else {
                toast.error(result.message);
            }
        }
    };

    // 7. Recherche
    const handleSearch = (e) => {
        setSearch(e.target.value);
        setCurrentPage(1);
    };

    return (
        <div className="page-content">
            <Container fluid={true}>
                <BreadCrumb title="Groupes" breadcrumbItem="Gestion des groupes" />
                <ToastContainer position="top-right" theme="colored" />
                <Row>
                    {/* FORMULAIRE */}
                    <Col md={5}>
                        <Card>
                            <CardHeader>{isUpdate ? "Modifier" : "Ajouter"} un Groupe</CardHeader>
                            <CardBody>
                                <Form onSubmit={soumettreFormulaire}>
                                    
                                    {/* LE MENU DÉROULANT DES ÉTAPES EST ICI */}
                                    <div className="mt-2">
                                        <Label className="form-label">Étape *</Label>
                                        <Input type="select" name="etape_id" value={formData.etape_id} onChange={handleChange}>
                                            <option value="">Sélectionnez une étape</option>
                                            {etapes.map(e => (
                                                <option key={e.id} value={e.id}>{e.nom}</option>
                                            ))}
                                        </Input>
                                        {errors.etape_id && <div className="text-danger">{errors.etape_id[0]}</div>}
                                    </div>

                                    <div className="mt-2">
                                        <Label className="form-label">Nom du groupe *</Label>
                                        <Input type="text" name="nom" value={formData.nom} onChange={handleChange} />
                                        {errors.nom && <div className="text-danger">{errors.nom[0]}</div>}
                                    </div>

                                    <div className="mt-2">
                                        <Label className="form-label">Description</Label>
                                        <Input type="textarea" name="description" value={formData.description} onChange={handleChange} />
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
                                            {loading ? 'Traitement...' : isUpdate ? 'Mettre à jour' : 'Enregistrer'}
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
                            <CardHeader>Liste des Groupes</CardHeader>
                            <CardBody>
                                <div className="mb-3">
                                    <Input type="text" placeholder="Rechercher un groupe..." value={search} onChange={handleSearch} />
                                </div>

                                <div className="table-responsive">
                                    <Table className="align-middle table-nowrap mb-0">
                                        <thead className="table-light text-muted">
                                            <tr>
                                                <th>N°</th>
                                                <th>Nom</th>
                                                <th>Étape</th>
                                                <th>Active</th>
                                                <th>Action</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {load === false ? (
                                                <tr><td colSpan="5" className="text-center">Chargement...</td></tr>
                                            ) : data.length === 0 ? (
                                                <tr><td colSpan="5" className="text-center">Aucun groupe trouvé.</td></tr>
                                            ) : (
                                                data.map((item, index) => (
                                                    <tr key={index}>
                                                        <td>{index + 1}</td>
                                                        <td>{item.nom}</td>
                                                        {/* Affichage du nom de l'étape liée */}
                                                        <td>{item.etape ? item.etape.nom : '-'}</td>
                                                        <td>{item.active ? 'Oui' : 'Non'}</td>
                                                        <td>
                                                            <Button color="warning" size="sm" onClick={() => editerGroupe(item)}>
                                                                <i className="las la-pen"></i>
                                                            </Button>
                                                            <Button color="danger" size="sm" className="ms-2" onClick={() => supprimerGroupe(item.id)}>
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

export default CreateGroupe;