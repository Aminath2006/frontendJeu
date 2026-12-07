import React, { useState, useEffect, useRef } from "react";
import { Container, Table, Row, Col, Card, CardBody, Input, Label, CardHeader, Button, Form } from "reactstrap";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import BreadCrumb from "../../Components/BreadCrumb";
import Pagination from "../../Components/Pagination";
import equipeService from "../../../services/equipeService";

const CreateEquipe = () => {
    document.title = "Équipes | Velzon";

    // --- ÉTATS DU FORMULAIRE ---
    const [loading, setLoading] = useState(false);
    const [isUpdate, setIsUpdate] = useState(false);
    const [equipeId, setEquipeId] = useState(null);
    const [formData, setFormData] = useState({
        nom: "",
        description: "",
        statut: "active",
        active: true,
        logo: null,
    });
    const [logo, setLogo] = useState(null);
    const [logoPreview, setLogoPreview] = useState(null);
    const [errors, setErrors] = useState({});
    const fileInputRef = useRef(null);

    // --- ÉTATS POUR LA LISTE ---
    const [data, setData] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [search, setSearch] = useState("");
    const [load, setLoad] = useState(false);

    // 1. Charger la liste
    useEffect(() => {
        getEquipes(currentPage, search);
    }, [currentPage, search]);

    const getEquipes = async (page = 1, searchQuery = "") => {
        setLoad(false);
        try {
            const result = await equipeService.getAllEquipes(page, searchQuery);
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

    // 2. Gérer les champs
    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
        setErrors(prev => ({ ...prev, [name]: "" }));
    };

    // 3. Gérer le logo
    const handleLogoChange = (event) => {
        const file = event.target.files[0];
        if (file) {
            setLogo(file);
            setLogoPreview(URL.createObjectURL(file));
        }
    };

    const deletedLogo = (e) => {
        e.preventDefault();
        setLogo(null);
        setLogoPreview(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    // 4. Soumettre
    const soumettreFormulaire = async (e) => {
        e.preventDefault();
        setLoading(true);
        setErrors({});

        const submitData = new FormData();
        submitData.append("nom", formData.nom);
        if (formData.description) submitData.append("description", formData.description);
        submitData.append("statut", formData.statut);
        submitData.append("active", formData.active ? 1 : 0);
        if (logo) submitData.append("logo", logo);

        try {
            let result;
            if (isUpdate) {
                result = await equipeService.updateEquipe(equipeId, submitData);
            } else {
                result = await equipeService.createEquipe(submitData);
            }

            if (result.success) {
                toast.success(isUpdate ? "Équipe modifiée !" : "Équipe créée !");
                annuler();
                getEquipes(currentPage, search);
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

    // 5. Éditer
    const editerEquipe = (equipe) => {
        setFormData({
            nom: equipe.nom,
            description: equipe.description || "",
            statut: equipe.statut || "active",
            active: equipe.active !== undefined ? equipe.active : true,
        });
        setIsUpdate(true);
        setEquipeId(equipe.id);
        if (equipe.logo) {
            setLogoPreview(`http://localhost:8000/storage/${equipe.logo}`);
        }
    };

    // 6. Annuler
    const annuler = () => {
        setFormData({ nom: "", description: "", statut: "active", active: true });
        setIsUpdate(false);
        setEquipeId(null);
        setLogo(null);
        setLogoPreview(null);
        setErrors({});
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    // 7. Supprimer
    const supprimerEquipe = async (id) => {
        if (window.confirm("Supprimer cette équipe ?")) {
            const result = await equipeService.deleteEquipe(id);
            if (result.success) {
                toast.success("Équipe supprimée !");
                getEquipes(currentPage, search);
            } else {
                toast.error(result.message);
            }
        }
    };

    // 8. Recherche
    const handleSearch = (e) => {
        setSearch(e.target.value);
        setCurrentPage(1);
    };

    return (
        <div className="page-content">
            <Container fluid={true}>
                <BreadCrumb title="Équipes" breadcrumbItem="Gestion des équipes" />
                <ToastContainer position="top-right" theme="colored" />
                <Row>
                    {/* FORMULAIRE */}
                    <Col md={5}>
                        <Card>
                            <CardHeader>{isUpdate ? "Modifier" : "Ajouter"} une Équipe</CardHeader>
                            <CardBody>
                                <Form onSubmit={soumettreFormulaire}>
                                    <div className="mt-2">
                                        <Label className="form-label">Nom *</Label>
                                        <Input type="text" name="nom" value={formData.nom} onChange={handleChange} />
                                        {errors.nom && <div className="text-danger">{errors.nom[0]}</div>}
                                    </div>

                                    <div className="mt-2">
                                        <Label className="form-label">Description</Label>
                                        <Input type="textarea" name="description" value={formData.description} onChange={handleChange} />
                                    </div>

                                    <div className="mt-2">
                                        <Label className="form-label">Statut</Label>
                                        <Input type="select" name="statut" value={formData.statut} onChange={handleChange}>
                                            <option value="active">Active</option>
                                            <option value="inactive">Inactive</option>
                                        </Input>
                                    </div>

                                    <div className="mt-2">
                                        <Label className="form-label">Logo</Label>
                                        <input type="file" className="form-control" ref={fileInputRef} onChange={handleLogoChange} />
                                    </div>

                                    {logoPreview && (
                                        <div className="mt-2 d-flex align-items-center">
                                            <img src={logoPreview} alt="Aperçu" style={{ width: 80, height: 80, objectFit: "cover" }} className="rounded" />
                                            <Button color="danger" size="sm" className="ms-2" onClick={deletedLogo}>
                                                <i className="las la-trash-alt"></i>
                                            </Button>
                                        </div>
                                    )}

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
                            <CardHeader>Liste des Équipes</CardHeader>
                            <CardBody>
                                <div className="mb-3">
                                    <Input 
                                        type="text" 
                                        placeholder="Rechercher une équipe..." 
                                        value={search}
                                        onChange={handleSearch}
                                    />
                                </div>

                                <div className="table-responsive">
                                    <Table className="align-middle table-nowrap mb-0">
                                        <thead className="table-light text-muted">
                                            <tr>
                                                <th>N°</th>
                                                <th>Nom</th>
                                                <th>Statut</th>
                                                <th>Active</th>
                                                <th>Logo</th>
                                                <th>Action</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {load === false ? (
                                                <tr><td colSpan="6" className="text-center">Chargement...</td></tr>
                                            ) : data.length === 0 ? (
                                                <tr><td colSpan="6" className="text-center">Aucune équipe trouvée.</td></tr>
                                            ) : (
                                                data.map((item, index) => (
                                                    <tr key={index}>
                                                        <td>{index + 1}</td>
                                                        <td>{item.nom}</td>
                                                        <td>{item.statut}</td>
                                                        <td>{item.active ? 'Oui' : 'Non'}</td>
                                                        <td>
                                                            {item.logo ? (
                                                                <img src={`http://localhost:8000/storage/${item.logo}`} alt="" style={{ width: 40, height: 40, objectFit: "cover" }} className="rounded" />
                                                            ) : '-'}
                                                        </td>
                                                        <td>
                                                            <Button color="warning" size="sm" onClick={() => editerEquipe(item)}>
                                                                <i className="las la-pen"></i>
                                                            </Button>
                                                            <Button color="danger" size="sm" className="ms-2" onClick={() => supprimerEquipe(item.id)}>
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

export default CreateEquipe;