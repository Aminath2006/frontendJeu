import React, { useState, useEffect, useRef } from "react";
import { Container, Table, Row, Col, Card, CardBody, Input, Label, CardHeader, Button, Form } from "reactstrap";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import BreadCrumb from "../../Components/BreadCrumb";
import Pagination from "../../Components/Pagination";
import axiosInstance from "../../../services/axiosConfig";
import joueurService from "../../../services/joueurService";

const CreateJoueur = () => {
    document.title = "Joueurs | Velzon";

    // --- ÉTATS DU FORMULAIRE ---
    const [loading, setLoading] = useState(false);
    const [isUpdate, setIsUpdate] = useState(false);
    const [joueurId, setJoueurId] = useState(null);
    const [equipes, setEquipes] = useState([]); // Pour le menu déroulant
    const [formData, setFormData] = useState({
        equipe_id: "",
        nom: "",
        prenom: "",
        date_naissance: "",
        sexe: "",
        telephone: "",
        date_inscription: "",
        active: true,
    });
    const [photo, setPhoto] = useState(null);
    const [photoPreview, setPhotoPreview] = useState(null);
    const [errors, setErrors] = useState({});
    const fileInputRef = useRef(null);

    // --- ÉTATS POUR LA LISTE ---
    const [data, setData] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [search, setSearch] = useState("");
    const [load, setLoad] = useState(false);

    // 1. Charger la liste et les équipes
    useEffect(() => {
        axiosInstance.get("/equipes?per_page=100").then(res => {
            setEquipes(res.data.data || []);
        }).catch(() => toast.error("Erreur chargement des équipes"));

        getJoueurs(currentPage, search);
    }, [currentPage, search]);

    const getJoueurs = async (page = 1, searchQuery = "") => {
        setLoad(false);
        try {
            const result = await joueurService.getAllJoueurs(page, searchQuery);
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

    // 3. Gérer la photo
    const handlePhotoChange = (event) => {
        const file = event.target.files[0];
        if (file) {
            setPhoto(file);
            setPhotoPreview(URL.createObjectURL(file));
        }
    };

    const deletedPhoto = (e) => {
        e.preventDefault();
        setPhoto(null);
        setPhotoPreview(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    // 4. Soumettre
    const soumettreFormulaire = async (e) => {
        e.preventDefault();
        setLoading(true);
        setErrors({});

        const submitData = new FormData();
        submitData.append("equipe_id", formData.equipe_id);
        submitData.append("nom", formData.nom);
        submitData.append("prenom", formData.prenom);
        if (formData.date_naissance) submitData.append("date_naissance", formData.date_naissance);
        if (formData.sexe) submitData.append("sexe", formData.sexe);
        if (formData.telephone) submitData.append("telephone", formData.telephone);
        if (formData.date_inscription) submitData.append("date_inscription", formData.date_inscription);
        submitData.append("active", formData.active ? 1 : 0);
        if (photo) submitData.append("photo", photo);

        try {
            let result;
            if (isUpdate) {
                result = await joueurService.updateJoueur(joueurId, submitData);
            } else {
                result = await joueurService.createJoueur(submitData);
            }

            if (result.success) {
                toast.success(isUpdate ? "Joueur modifié !" : "Joueur créé !");
                annuler();
                getJoueurs(currentPage, search);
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
    const editerJoueur = (joueur) => {
        setFormData({
            equipe_id: joueur.equipe_id || "",
            nom: joueur.nom || "",
            prenom: joueur.prenom || "",
            date_naissance: joueur.date_naissance || "",
            sexe: joueur.sexe || "",
            telephone: joueur.telephone || "",
            date_inscription: joueur.date_inscription || "",
            active: joueur.active !== undefined ? joueur.active : true,
        });
        setIsUpdate(true);
        setJoueurId(joueur.id);
        if (joueur.photo) {
            setPhotoPreview(`http://localhost:8000/storage/${joueur.photo}`);
        }
    };

    // 6. Annuler
    const annuler = () => {
        setFormData({
            equipe_id: "", nom: "", prenom: "", date_naissance: "",
            sexe: "", telephone: "", date_inscription: "", active: true,
        });
        setIsUpdate(false);
        setJoueurId(null);
        setPhoto(null);
        setPhotoPreview(null);
        setErrors({});
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    // 7. Supprimer
    const supprimerJoueur = async (id) => {
        if (window.confirm("Supprimer ce joueur ?")) {
            const result = await joueurService.deleteJoueur(id);
            if (result.success) {
                toast.success("Joueur supprimé !");
                getJoueurs(currentPage, search);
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
                <BreadCrumb title="Joueurs" breadcrumbItem="Gestion des joueurs" />
                <ToastContainer position="top-right" theme="colored" />
                <Row>
                    {/* FORMULAIRE */}
                    <Col md={5}>
                        <Card>
                            <CardHeader>{isUpdate ? "Modifier" : "Ajouter"} un Joueur</CardHeader>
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
                                        <Label className="form-label">Date de naissance</Label>
                                        <Input type="date" name="date_naissance" value={formData.date_naissance} onChange={handleChange} />
                                    </div>

                                    <div className="mt-2">
                                        <Label className="form-label">Sexe</Label>
                                        <Input type="select" name="sexe" value={formData.sexe} onChange={handleChange}>
                                            <option value="">Sélectionnez</option>
                                            <option value="masculin">Masculin</option>
                                            <option value="feminin">Féminin</option>
                                        </Input>
                                    </div>

                                    <div className="mt-2">
                                        <Label className="form-label">Téléphone</Label>
                                        <Input type="text" name="telephone" value={formData.telephone} onChange={handleChange} />
                                    </div>

                                    <div className="mt-2">
                                        <Label className="form-label">Photo</Label>
                                        <input type="file" className="form-control" ref={fileInputRef} onChange={handlePhotoChange} />
                                    </div>

                                    {photoPreview && (
                                        <div className="mt-2 d-flex align-items-center">
                                            <img src={photoPreview} alt="Aperçu" style={{ width: 80, height: 80, objectFit: "cover" }} className="rounded" />
                                            <Button color="danger" size="sm" className="ms-2" onClick={deletedPhoto}>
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
                            <CardHeader>Liste des Joueurs</CardHeader>
                            <CardBody>
                                <div className="mb-3">
                                    <Input type="text" placeholder="Rechercher un joueur..." value={search} onChange={handleSearch} />
                                </div>

                                <div className="table-responsive">
                                    <Table className="align-middle table-nowrap mb-0">
                                        <thead className="table-light text-muted">
                                            <tr>
                                                <th>N°</th>
                                                <th>Nom & Prénom</th>
                                                <th>Équipe</th>
                                                <th>Sexe</th>
                                                <th>Active</th>
                                                <th>Photo</th>
                                                <th>Action</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {load === false ? (
                                                <tr><td colSpan="7" className="text-center">Chargement...</td></tr>
                                            ) : data.length === 0 ? (
                                                <tr><td colSpan="7" className="text-center">Aucun joueur trouvé.</td></tr>
                                            ) : (
                                                data.map((item, index) => (
                                                    <tr key={index}>
                                                        <td>{index + 1}</td>
                                                        <td>{item.nom} {item.prenom}</td>
                                                        <td>{item.equipe ? item.equipe.nom : '-'}</td>
                                                        <td>{item.sexe}</td>
                                                        <td>{item.active ? 'Oui' : 'Non'}</td>
                                                        <td>
                                                            {item.photo ? (
                                                                <img src={`http://localhost:8000/storage/${item.photo}`} alt="" style={{ width: 40, height: 40, objectFit: "cover" }} className="rounded" />
                                                            ) : '-'}
                                                        </td>
                                                        <td>
                                                            <Button color="warning" size="sm" onClick={() => editerJoueur(item)}>
                                                                <i className="las la-pen"></i>
                                                            </Button>
                                                            <Button color="danger" size="sm" className="ms-2" onClick={() => supprimerJoueur(item.id)}>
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

export default CreateJoueur;