import React, { useEffect, useState } from 'react';
import { Container, Table, Row, Col, Card, CardBody, Input, Label, CardHeader } from "reactstrap";
import BreadCrumb from "../../Components/BreadCrumb";
import { ToastContainer, toast } from 'react-toastify';
import Pagination from '../../Components/Pagination';
import axiosInstance from "../../../services/axiosConfig";
import jeuService from "../../../services/jeuService";

const CreateJeu = () => {
    // États du formulaire
    const [formData, setFormData] = useState({
        evenement_id: "",
        categorie_id: "",
        nom: "",
        description: "",
        nombre_joueurs: "",
        nombre_equipes: "",
        est_payant: false,
        montant_inscription: "",
        mode_competition: "",
        date_demarrage: "",
        date_limite_inscription: "",
        statut: "en_attente",
        active: true
    });

    // Listes pour les menus déroulants
    const [evenements, setEvenements] = useState([]);
    const [categories, setCategories] = useState([]);
    
    // Pagination et recherche
    const [data, setData] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [search, setSearch] = useState("");
    const [load, setLoad] = useState(false);

    // UI
    const [erreurs, setErreurs] = useState({});
    const [chargement, setChargement] = useState(false);
    const [isUpdate, setIsUpdate] = useState(false);
    const [jeuId, setJeuId] = useState(null);

    // 1. Charger les listes au démarrage
    useEffect(() => {
        // Charger les événements
        axiosInstance.get("/evenements?per_page=100").then(res => {
            setEvenements(res.data.data || []);
        }).catch(() => toast.error("Erreur chargement événements"));

        // Charger les catégories
        axiosInstance.get("/categories?per_page=100").then(res => {
            setCategories(res.data.data || []);
        }).catch(() => toast.error("Erreur chargement catégories"));

        getJeux(currentPage, search);
    }, [currentPage, search]);

    // 2. Fonction pour charger les jeux
    const getJeux = async (page = 1, searchQuery = "") => {
        setLoad(false);
        try {
            const result = await jeuService.getAllJeux(page, searchQuery);
            if (result.success) {
                setData(result.data);
                if (result.meta) {
                    setCurrentPage(result.meta.current_page);
                    setTotalPages(result.meta.last_page);
                }
            }
        } catch (error) {
            toast.error('Erreur lors du chargement');
        } finally {
            setLoad(true);
        }
    };

    // 3. Gérer les changements
    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value
        }));
        setErreurs(prev => ({ ...prev, [name]: "" }));
    };

    // 4. Soumettre (Créer / Modifier)
    const soumettreFormulaire = async (e) => {
        e.preventDefault();
        setChargement(true);
        setErreurs({});

        const dataToSend = {
            ...formData,
            evenement_id: parseInt(formData.evenement_id),
            categorie_id: parseInt(formData.categorie_id),
            nombre_joueurs: formData.nombre_joueurs ? parseInt(formData.nombre_joueurs) : null,
            nombre_equipes: formData.nombre_equipes ? parseInt(formData.nombre_equipes) : null,
            montant_inscription: formData.montant_inscription ? parseFloat(formData.montant_inscription) : null
        };

        try {
            let result;
            if (isUpdate) {
                result = await jeuService.updateJeu(jeuId, dataToSend);
            } else {
                result = await jeuService.createJeu(dataToSend);
            }

            if (result.success) {
                toast.success(isUpdate ? 'Jeu modifié !' : 'Jeu créé !');
                annuler();
                getJeux(currentPage, search);
            } else {
                if (result.errors) {
                    setErreurs(result.errors);
                    toast.error("Veuillez corriger les erreurs.");
                } else {
                    toast.error(result.message);
                }
            }
        } catch (error) {
            toast.error("Erreur inattendue");
        } finally {
            setChargement(false);
        }
    };

    // 5. Éditer
    const editerJeu = (jeu) => {
        setFormData({
            evenement_id: jeu.evenement_id || "",
            categorie_id: jeu.categorie_id || "",
            nom: jeu.nom || "",
            description: jeu.description || "",
            nombre_joueurs: jeu.nombre_joueurs || "",
            nombre_equipes: jeu.nombre_equipes || "",
            est_payant: jeu.est_payant || false,
            montant_inscription: jeu.montant_inscription || "",
            mode_competition: jeu.mode_competition || "",
            date_demarrage: jeu.date_demarrage || "",
            date_limite_inscription: jeu.date_limite_inscription || "",
            statut: jeu.statut || "en_attente",
            active: jeu.active !== undefined ? jeu.active : true
        });
        setIsUpdate(true);
        setJeuId(jeu.id);
    };

    // 6. Annuler
    const annuler = () => {
        setFormData({
            evenement_id: "", categorie_id: "", nom: "", description: "",
            nombre_joueurs: "", nombre_equipes: "", est_payant: false,
            montant_inscription: "", mode_competition: "", date_demarrage: "",
            date_limite_inscription: "", statut: "en_attente", active: true
        });
        setIsUpdate(false);
        setJeuId(null);
        setErreurs({});
    };

    // 7. Supprimer
    const supprimerJeu = async (id) => {
        if (window.confirm("Supprimer ce jeu ?")) {
            const result = await jeuService.deleteJeu(id);
            if (result.success) {
                toast.success('Jeu supprimé !');
                getJeux(currentPage, search);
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
                <BreadCrumb title="Jeux" breadcrumbItem="Gestion des jeux" />
                <ToastContainer position="top-right" theme="colored" />
                <Row>
                    {/* FORMULAIRE */}
                    <Col md={5}>
                        <Card>
                            <CardHeader>{isUpdate ? "Modifier" : "Ajouter"} un Jeu</CardHeader>
                            <CardBody>
                                <form onSubmit={soumettreFormulaire}>
                                    <div className='mt-2'>
                                        <Label className="form-label">Événement *</Label>
                                        <Input type="select" name="evenement_id" value={formData.evenement_id} onChange={handleChange}>
                                            <option value="">Sélectionnez</option>
                                            {evenements.map(e => <option key={e.id} value={e.id}>{e.titre}</option>)}
                                        </Input>
                                        {erreurs.evenement_id && <div className="text-danger">{erreurs.evenement_id[0]}</div>}
                                    </div>

                                    <div className='mt-2'>
                                        <Label className="form-label">Catégorie *</Label>
                                        <Input type="select" name="categorie_id" value={formData.categorie_id} onChange={handleChange}>
                                            <option value="">Sélectionnez</option>
                                            {categories.map(c => <option key={c.id} value={c.id}>{c.nom}</option>)}
                                        </Input>
                                        {erreurs.categorie_id && <div className="text-danger">{erreurs.categorie_id[0]}</div>}
                                    </div>

                                    <div className='mt-2'>
                                        <Label className="form-label">Nom *</Label>
                                        <Input type="text" name="nom" value={formData.nom} onChange={handleChange} />
                                        {erreurs.nom && <div className="text-danger">{erreurs.nom[0]}</div>}
                                    </div>

                                    <div className='mt-2'>
                                        <Label className="form-label">Description</Label>
                                        <Input type="textarea" name="description" value={formData.description} onChange={handleChange} />
                                    </div>

                                    <div className='mt-2'>
                                        <Label className="form-label">Nombre de joueurs</Label>
                                        <Input type="number" name="nombre_joueurs" value={formData.nombre_joueurs} onChange={handleChange} />
                                    </div>

                                    <div className='mt-2'>
                                        <Label className="form-label">Mode de compétition</Label>
                                        <Input type="text" name="mode_competition" value={formData.mode_competition} onChange={handleChange} />
                                    </div>

                                    <div className='mt-2'>
                                        <Label className="form-label">Date de démarrage</Label>
                                        <Input type="datetime-local" name="date_demarrage" value={formData.date_demarrage} onChange={handleChange} />
                                    </div>

                                    <div className='mt-2'>
                                        <Label className="form-label">Active</Label>
                                        <Input type="checkbox" name="active" checked={formData.active} onChange={handleChange} />
                                    </div>

                                    <div className="mt-3 d-flex">
                                        <button className="btn btn-primary" type="submit" disabled={chargement}>
                                            {chargement ? 'Chargement...' : isUpdate ? 'Mettre à jour' : 'Enregistrer'}
                                        </button>
                                        {isUpdate && (
                                            <button className="btn btn-warning ms-2" type="button" onClick={annuler}>
                                                Annuler
                                            </button>
                                        )}
                                    </div>
                                </form>
                            </CardBody>
                        </Card>
                    </Col>

                    {/* LISTE */}
                    <Col md={7}>
                        <Card>
                            <CardHeader>Liste des Jeux</CardHeader>
                            <CardBody>
                                <div className="mb-3">
                                    <Input 
                                        type="text" 
                                        placeholder="Rechercher un jeu..." 
                                        value={search}
                                        onChange={handleSearch}
                                    />
                                </div>

                                <div className="table-responsive">
                                    <Table className="align-middle table-nowrap mb-0">
                                        <thead className='table-light text-muted'>
                                            <tr>
                                                <th>N°</th>
                                                <th>Nom</th>
                                                <th>Catégorie</th>
                                                <th>Statut</th>
                                                <th>Active</th>
                                                <th>Action</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {load === false ? (
                                                <tr><td colSpan="6" className="text-center">Chargement...</td></tr>
                                            ) : data.length === 0 ? (
                                                <tr><td colSpan="6" className="text-center">Aucun jeu trouvé.</td></tr>
                                            ) : (
                                                data.map((item, index) => (
                                                    <tr key={index}>
                                                        <td>{index + 1}</td>
                                                        <td>{item.nom}</td>
                                                        <td>{item.categorie?.nom}</td>
                                                        <td>{item.statut}</td>
                                                        <td>{item.active ? 'Oui' : 'Non'}</td>
                                                        <td>
                                                            <button className="btn btn-warning" onClick={() => editerJeu(item)}>
                                                                <i className='las la-pen'></i>
                                                            </button>
                                                            <button className="btn btn-danger ms-2" onClick={() => supprimerJeu(item.id)}>
                                                                <i className='las la-trash-alt'></i>
                                                            </button>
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

export default CreateJeu;