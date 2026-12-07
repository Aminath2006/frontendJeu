import React, { useState, useEffect } from "react";
import { Container, Table, Row, Col, Card, CardBody, Input, Label, CardHeader, Button, Form } from "reactstrap";
import { useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import BreadCrumb from "../../Components/BreadCrumb";
import axiosInstance from "../../../services/axiosConfig";
import evenementService from "../../../services/evenementService";
import Pagination from '../../Components/Pagination';

const CreateEvenement = () => {
    const navigate = useNavigate();
    
    // --- ÉTATS POUR LE FORMULAIRE ---
    const [structures, setStructures] = useState([]);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({}); // <-- AJOUTÉ pour éviter le crash
    const [formData, setFormData] = useState({
        structure_id: "",
        titre: "",
        description: "", 
        lieu: "",
        date_debut: "", 
        date_fin: "",
        statut: "en_attente", 
        active: true
    });

    // --- PAGINATION ET RECHERCHE (AJOUTÉ) ---
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [search, setSearch] = useState("");

    // --- ÉTATS POUR LA LISTE ---
    const [data, setData] = useState([]);
    const [load, setLoad] = useState(false);

    // 1. Charger les structures et la liste des événements au démarrage
    useEffect(() => {
        const fetchData = async () => {
            try {
                const resStruct = await axiosInstance.get("/structures");
                setStructures(resStruct.data.data || []);
                
                if (resStruct.data.data && resStruct.data.data.length === 1) {
                    setFormData(prev => ({ ...prev, structure_id: resStruct.data.data[0].id }));
                }
                
                // On lance la récupération avec la page et la recherche actuelles
                getEvenements(currentPage, search);
            } catch (error) {
                toast.error("Erreur de chargement des données");
            }
        };
        fetchData();
    }, [currentPage, search]); // <-- MODIFIÉ : Se relance si on change de page ou tape dans la recherche

    // 2. Récupérer la liste des événements
    // MODIFIÉ : Accepte maintenant la page et la recherche en paramètres
    const getEvenements = async (page = 1, searchQuery = "") => {
        setLoad(false);
        try {
            const response = await evenementService.getAllEvenements(page, searchQuery);
            if (response.success) {
                setData(response.data);
                if (response.meta) {
                    setCurrentPage(response.meta.current_page);
                    setTotalPages(response.meta.last_page);
                }
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoad(true);
        }
    };

    // 3. Gérer les changements
    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
        setErrors(prev => ({ ...prev, [name]: "" }));
    };

    // 4. Soumettre (Créer)
    const soumettreFormulaire = async (e) => {
        e.preventDefault();
        setLoading(true);
        setErrors({});

        const dataToSend = {
            ...formData,
            structure_id: parseInt(formData.structure_id)
        };
        if (!dataToSend.date_fin) delete dataToSend.date_fin;

        try {
            const result = await evenementService.createEvenement(dataToSend);
            if (result.success) {
                toast.success("Événement créé avec succès !");
                setFormData({ // Reset
                    structure_id: structures.length === 1 ? structures[0].id : "", 
                    titre: "", description: "", lieu: "",
                    date_debut: "", date_fin: "", statut: "en_attente", active: true
                });
                getEvenements(currentPage, search); // Rafraîchir la liste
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

    // 5. Recherche (AJOUTÉ)
    const handleSearch = (e) => {
        setSearch(e.target.value);
        setCurrentPage(1); // On revient toujours à la page 1 lors d'une nouvelle recherche
    };

    return (
        <div className="page-content">
            <Container fluid={true}>
                <BreadCrumb title="Événements" breadcrumbItem="Gestion des événements" />
                <ToastContainer position="top-right" theme="colored" />
                <Row>
                    {/* --- FORMULAIRE (GAUCHE) --- */}
                    <Col md={5}>
                        <Card>
                            <CardHeader>Ajouter un événement</CardHeader>
                            <CardBody>
                                <Form onSubmit={soumettreFormulaire}>
                                    <div className="mt-2">
                                        <Label className="form-label">Structure *</Label>
                                        <Input type="select" name="structure_id" value={formData.structure_id} onChange={handleChange}>
                                            <option value="">Sélectionnez</option>
                                            {structures.map(s => <option key={s.id} value={s.id}>{s.nom}</option>)}
                                        </Input>
                                        {errors.structure_id && <div className="text-danger">{errors.structure_id[0]}</div>}
                                    </div>

                                    <div className="mt-2">
                                        <Label className="form-label">Titre *</Label>
                                        <Input type="text" name="titre" value={formData.titre} onChange={handleChange} />
                                        {errors.titre && <div className="text-danger">{errors.titre[0]}</div>}
                                    </div>

                                    <div className="mt-2">
                                        <Label className="form-label">Lieu *</Label>
                                        <Input type="text" name="lieu" value={formData.lieu} onChange={handleChange} />
                                        {errors.lieu && <div className="text-danger">{errors.lieu[0]}</div>}
                                    </div>

                                    <div className="mt-2">
                                        <Label className="form-label">Date de début *</Label>
                                        <Input type="datetime-local" name="date_debut" value={formData.date_debut} onChange={handleChange} />
                                        {errors.date_debut && <div className="text-danger">{errors.date_debut[0]}</div>}
                                    </div>

                                    <div className="mt-2">
                                        <Label className="form-label">Date de fin</Label>
                                        <Input type="datetime-local" name="date_fin" value={formData.date_fin} onChange={handleChange} />
                                    </div>

                                    <div className="mt-2">
                                        <Label className="form-label">Statut</Label>
                                        <Input type="select" name="statut" value={formData.statut} onChange={handleChange}>
                                            <option value="en_attente">En attente</option>
                                            <option value="publie">Publié</option>
                                            <option value="termine">Terminé</option>
                                            <option value="annule">Annulé</option>
                                        </Input>
                                    </div>

                                    <div className="mt-2">
                                        <Label className="form-label">Description</Label>
                                        <Input type="textarea" name="description" value={formData.description} onChange={handleChange} rows="2" />
                                    </div>

                                    <div className="mt-3">
                                        <Button color="primary" type="submit" disabled={loading}>
                                            {loading ? 'Création...' : 'Enregistrer'}
                                        </Button>
                                    </div>
                                </Form>
                            </CardBody>
                        </Card>
                    </Col>

                    {/* --- LISTE (DROITE) --- */}
                    <Col md={7}>
                        <Card>
                            <CardHeader>Liste des Événements</CardHeader>
                            <CardBody>
                                {/* AJOUTÉ : Barre de recherche */}
                                <div className="mb-3">
                                    <Input 
                                        type="text" 
                                        placeholder="Rechercher un événement..." 
                                        value={search}
                                        onChange={handleSearch}
                                    />
                                </div>

                                <div className="table-responsive">
                                    <Table className="align-middle table-nowrap mb-0">
                                        <thead className="table-light text-muted">
                                            <tr>
                                                <th scope="col">Titre</th>
                                                <th scope="col">Lieu</th>
                                                <th scope="col">Date</th>
                                                <th scope="col">Statut</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {load === false ? (
                                                <tr><td colSpan="4" className="text-center">Chargement...</td></tr>
                                            ) : data.length === 0 ? (
                                                <tr><td colSpan="4" className="text-center">Aucun événement trouvé.</td></tr>
                                            ) : (
                                                data.map((item, index) => (
                                                    <tr key={index}>
                                                        <td>{item.titre}</td>
                                                        <td>{item.lieu}</td>
                                                        <td>{item.date_debut}</td>
                                                        <td>
                                                            <span className={`badge bg-${item.statut === 'publie' ? 'success' : 'warning'}`}>
                                                                {item.statut}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </Table>
                                </div>

                                {/* AJOUTÉ : Pagination */}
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

export default CreateEvenement;