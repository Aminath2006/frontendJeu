import React, { useState, useEffect } from "react";
import { Container, Table, Row, Col, Card, CardBody, Input, Label, CardHeader, Button, Form } from "reactstrap";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import BreadCrumb from "../../Components/BreadCrumb";
import Pagination from "../../Components/Pagination";
import axiosInstance from "../../../services/axiosConfig";
import juryService from "../../../services/juryService";

const CreateJury = () => {
    document.title = "Jurys | Velzon";

    // --- ÉTATS DU FORMULAIRE ---
    const [loading, setLoading] = useState(false);
    const [isUpdate, setIsUpdate] = useState(false);
    const [juryId, setJuryId] = useState(null);
    const [evenements, setEvenements] = useState([]); // Pour le menu déroulant
    
    const [formData, setFormData] = useState({
        evenement_id: "",
        nom: "",
        prenom: "",
        contact: "",
        email: "",
        password: "",
        active: true,
    });
    const [errors, setErrors] = useState({});

    // --- ÉTATS POUR LA LISTE ---
    const [data, setData] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [search, setSearch] = useState("");
    const [load, setLoad] = useState(false);

    // 1. Charger la liste et les événements
    useEffect(() => {
        axiosInstance.get("/evenements?per_page=100").then(res => {
            setEvenements(res.data.data || []);
        }).catch(() => toast.error("Erreur chargement des événements"));

        getJuries(currentPage, search);
    }, [currentPage, search]);

    const getJuries = async (page = 1, searchQuery = "") => {
        setLoad(false);
        try {
            const result = await juryService.getAllJuries(page, searchQuery);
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

    // 3. Soumettre
    const soumettreFormulaire = async (e) => {
        e.preventDefault();
        setLoading(true);
        setErrors({});

        const dataToSend = {
            ...formData,
            evenement_id: parseInt(formData.evenement_id),
            active: formData.active ? 1 : 0,
        };

        // Si on modifie et qu'on ne change pas le mot de passe, on ne l'envoie pas
        if (isUpdate && !dataToSend.password) {
            delete dataToSend.password;
        }

        try {
            let result;
            if (isUpdate) {
                result = await juryService.updateJury(juryId, dataToSend);
            } else {
                result = await juryService.createJury(dataToSend);
            }

            if (result.success) {
                toast.success(isUpdate ? "Jury modifié !" : "Jury et compte créés !");
                annuler();
                getJuries(currentPage, search);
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
    const editerJury = (jury) => {
        setFormData({
            evenement_id: jury.evenement_id || "",
            nom: jury.nom || "",
            prenom: jury.prenom || "",
            contact: jury.contact || "",
            email: jury.user?.email || "", // On récupère l'email du user lié
            password: "", // On ne pré-remplit jamais le mot de passe
            active: jury.active !== undefined ? jury.active : true,
        });
        setIsUpdate(true);
        setJuryId(jury.id);
    };

    // 5. Annuler
    const annuler = () => {
        setFormData({
            evenement_id: "", nom: "", prenom: "", contact: "", 
            email: "", password: "", active: true,
        });
        setIsUpdate(false);
        setJuryId(null);
        setErrors({});
    };

    // 6. Supprimer
    const supprimerJury = async (id) => {
        if (window.confirm("Supprimer ce jury et son compte utilisateur ?")) {
            const result = await juryService.deleteJury(id);
            if (result.success) {
                toast.success("Jury supprimé !");
                getJuries(currentPage, search);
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
                <BreadCrumb title="Jurys" breadcrumbItem="Gestion des jurys" />
                <ToastContainer position="top-right" theme="colored" />
                <Row>
                    {/* FORMULAIRE */}
                    <Col md={5}>
                        <Card>
                            <CardHeader>{isUpdate ? "Modifier" : "Ajouter"} un Jury</CardHeader>
                            <CardBody>
                                <Form onSubmit={soumettreFormulaire}>
                                    <div className="mt-2">
                                        <Label className="form-label">Événement *</Label>
                                        <Input type="select" name="evenement_id" value={formData.evenement_id} onChange={handleChange}>
                                            <option value="">Sélectionnez un événement</option>
                                            {evenements.map(ev => <option key={ev.id} value={ev.id}>{ev.titre}</option>)}
                                        </Input>
                                        {errors.evenement_id && <div className="text-danger">{errors.evenement_id[0]}</div>}
                                    </div>

                                    <div className="mt-2">
                                        <Label className="form-label">Nom *</Label>
                                        <Input type="text" name="nom" value={formData.nom} onChange={handleChange} />
                                        {errors.nom && <div className="text-danger">{errors.nom[0]}</div>}
                                    </div>

                                    <div className="mt-2">
                                        <Label className="form-label">Prénom *</Label>
                                        <Input type="text" name="prenom" value={formData.prenom} onChange={handleChange} />
                                        {errors.prenom && <div className="text-danger">{errors.prenom[0]}</div>}
                                    </div>

                                    <div className="mt-2">
                                        <Label className="form-label">Contact *</Label>
                                        <Input type="text" name="contact" value={formData.contact} onChange={handleChange} />
                                        {errors.contact && <div className="text-danger">{errors.contact[0]}</div>}
                                    </div>

                                    <div className="mt-2">
                                        <Label className="form-label">Email (Compte) *</Label>
                                        <Input type="email" name="email" value={formData.email} onChange={handleChange} />
                                        {errors.email && <div className="text-danger">{errors.email[0]}</div>}
                                    </div>

                                    <div className="mt-2">
                                        <Label className="form-label">
                                            Mot de passe {isUpdate ? "(Laisser vide pour ne pas changer)" : "*"}
                                        </Label>
                                        <Input type="password" name="password" value={formData.password} onChange={handleChange} />
                                        {errors.password && <div className="text-danger">{errors.password[0]}</div>}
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
                            <CardHeader>Liste des Jurys</CardHeader>
                            <CardBody>
                                <div className="mb-3">
                                    <Input type="text" placeholder="Rechercher un jury..." value={search} onChange={handleSearch} />
                                </div>

                                <div className="table-responsive">
                                    <Table className="align-middle table-nowrap mb-0">
                                        <thead className="table-light text-muted">
                                            <tr>
                                                <th>N°</th>
                                                <th>Nom & Prénom</th>
                                                <th>Événement</th>
                                                <th>Email</th>
                                                <th>Active</th>
                                                <th>Action</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {load === false ? (
                                                <tr><td colSpan="6" className="text-center">Chargement...</td></tr>
                                            ) : data.length === 0 ? (
                                                <tr><td colSpan="6" className="text-center">Aucun jury trouvé.</td></tr>
                                            ) : (
                                                data.map((item, index) => (
                                                    <tr key={index}>
                                                        <td>{index + 1}</td>
                                                        <td>{item.nom} {item.prenom}</td>
                                                        <td>{item.evenement ? item.evenement.titre : '-'}</td>
                                                        <td>{item.user ? item.user.email : '-'}</td>
                                                        <td>{item.active ? 'Oui' : 'Non'}</td>
                                                        <td>
                                                            <Button color="warning" size="sm" onClick={() => editerJury(item)}>
                                                                <i className="las la-pen"></i>
                                                            </Button>
                                                            <Button color="danger" size="sm" className="ms-2" onClick={() => supprimerJury(item.id)}>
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

export default CreateJury;