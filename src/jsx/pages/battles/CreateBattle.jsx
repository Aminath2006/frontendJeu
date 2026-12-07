import React, { useState, useEffect } from "react";
import { Container, Table, Row, Col, Card, CardBody, Input, Label, CardHeader, Button, Form } from "reactstrap";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import BreadCrumb from "../../Components/BreadCrumb";
import Pagination from "../../Components/Pagination";
import axiosInstance from "../../../services/axiosConfig";
import battleService from "../../../services/battleService";

const CreateBattle = () => {
    document.title = "Battles | Velzon";

    // --- ÉTATS DU FORMULAIRE ---
    const [loading, setLoading] = useState(false);
    const [isUpdate, setIsUpdate] = useState(false);
    const [battleId, setBattleId] = useState(null);
    
    const [formData, setFormData] = useState({
        jeu_id: "",
        etape_id: "",
        type: "individuelle", // par défaut
        joueur_1_id: "",
        joueur_2_id: "",
        equipe_1_id: "",
        equipe_2_id: "",
        date_battle: "",
        statut: "en_attente",
        active: true,
    });
    const [errors, setErrors] = useState({});

    // --- LISTES POUR LES MENUS DÉROULANTS ---
    const [jeux, setJeux] = useState([]);
    const [etapes, setEtapes] = useState([]);
    const [joueurs, setJoueurs] = useState([]);
    const [equipes, setEquipes] = useState([]);

    // --- ÉTATS POUR LA LISTE ---
    const [data, setData] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [search, setSearch] = useState("");
    const [load, setLoad] = useState(false);

    // 1. Charger les données au démarrage
    useEffect(() => {
        const fetchData = async () => {
            try {
                // On charge toutes les listes en parallèle
                const [resJeux, resEtapes, resJoueurs, resEquipes] = await Promise.all([
                    axiosInstance.get("/jeus?per_page=100"),
                    axiosInstance.get("/etapes?per_page=100"),
                    axiosInstance.get("/joueurs?per_page=100").catch(() => ({ data: { data: [] } })), // Si la route n'existe pas
                    axiosInstance.get("/equipes?per_page=100")
                ]);
                
                setJeux(resJeux.data.data || []);
                setEtapes(resEtapes.data.data || []);
                setJoueurs(resJoueurs.data.data || []);
                setEquipes(resEquipes.data.data || []);
                
            } catch (error) {
                toast.error("Erreur de chargement des données");
            }
        };
        fetchData();
        getBattles(currentPage, search);
    }, [currentPage, search]);

    const getBattles = async (page = 1, searchQuery = "") => {
        setLoad(false);
        try {
            const result = await battleService.getAllBattles(page, searchQuery);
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

        // On prépare les données en fonction du type
        const dataToSend = { ...formData };
        
        // On convertit les ID en entiers
        if (dataToSend.jeu_id) dataToSend.jeu_id = parseInt(dataToSend.jeu_id);
        if (dataToSend.etape_id) dataToSend.etape_id = parseInt(dataToSend.etape_id);
        
        if (dataToSend.type === "individuelle") {
            dataToSend.joueur_1_id = parseInt(dataToSend.joueur_1_id);
            dataToSend.joueur_2_id = parseInt(dataToSend.joueur_2_id);
            // On nettoie les champs inutiles
            delete dataToSend.equipe_1_id;
            delete dataToSend.equipe_2_id;
        } else {
            dataToSend.equipe_1_id = parseInt(dataToSend.equipe_1_id);
            dataToSend.equipe_2_id = parseInt(dataToSend.equipe_2_id);
            delete dataToSend.joueur_1_id;
            delete dataToSend.joueur_2_id;
        }

        // Nettoyage des champs vides
        if (!dataToSend.etape_id) delete dataToSend.etape_id;
        if (!dataToSend.date_battle) delete dataToSend.date_battle;

        try {
            let result;
            if (isUpdate) {
                // Le backend n'accepte que le statut, la date et active pour la modif
                result = await battleService.updateBattle(battleId, {
                    date_battle: dataToSend.date_battle,
                    statut: dataToSend.statut,
                    active: dataToSend.active
                });
            } else {
                result = await battleService.createBattle(dataToSend);
            }

            if (result.success) {
                toast.success(isUpdate ? "Battle modifiée !" : "Battle créée !");
                annuler();
                getBattles(currentPage, search);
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
    const editerBattle = (battle) => {
        setFormData({
            jeu_id: battle.jeu_id || "",
            etape_id: battle.etape_id || "",
            type: battle.type || "individuelle",
            joueur_1_id: battle.joueur_1_id || "",
            joueur_2_id: battle.joueur_2_id || "",
            equipe_1_id: battle.equipe_1_id || "",
            equipe_2_id: battle.equipe_2_id || "",
            date_battle: battle.date_battle ? battle.date_battle.split('T')[0] : "",
            statut: battle.statut || "en_attente",
            active: battle.active !== undefined ? battle.active : true,
        });
        setIsUpdate(true);
        setBattleId(battle.id);
    };

    // 5. Annuler
    const annuler = () => {
        setFormData({
            jeu_id: "", etape_id: "", type: "individuelle",
            joueur_1_id: "", joueur_2_id: "", equipe_1_id: "", equipe_2_id: "",
            date_battle: "", statut: "en_attente", active: true,
        });
        setIsUpdate(false);
        setBattleId(null);
        setErrors({});
    };

    // 6. Supprimer
    const supprimerBattle = async (id) => {
        if (window.confirm("Supprimer cette battle ?")) {
            const result = await battleService.deleteBattle(id);
            if (result.success) {
                toast.success("Battle supprimée !");
                getBattles(currentPage, search);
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
                <BreadCrumb title="Battles" breadcrumbItem="Gestion des battles" />
                <ToastContainer position="top-right" theme="colored" />
                <Row>
                    {/* FORMULAIRE */}
                    <Col md={5}>
                        <Card>
                            <CardHeader>{isUpdate ? "Modifier" : "Ajouter"} une Battle</CardHeader>
                            <CardBody>
                                <Form onSubmit={soumettreFormulaire}>
                                    
                                    {/* Jeu (toujours obligatoire) */}
                                    <div className="mt-2">
                                        <Label className="form-label">Jeu *</Label>
                                        <Input type="select" name="jeu_id" value={formData.jeu_id} onChange={handleChange} disabled={isUpdate}>
                                            <option value="">Sélectionnez un jeu</option>
                                            {jeux.map(j => <option key={j.id} value={j.id}>{j.nom}</option>)}
                                        </Input>
                                        {errors.jeu_id && <div className="text-danger">{errors.jeu_id[0]}</div>}
                                    </div>

                                    {/* Type (individuelle ou equipe) */}
                                    <div className="mt-2">
                                        <Label className="form-label">Type de battle *</Label>
                                        <Input type="select" name="type" value={formData.type} onChange={handleChange} disabled={isUpdate}>
                                            <option value="individuelle">Individuelle</option>
                                            <option value="equipe">Par équipe</option>
                                        </Input>
                                    </div>

                                    {/* Étape (optionnelle) */}
                                    <div className="mt-2">
                                        <Label className="form-label">Étape</Label>
                                        <Input type="select" name="etape_id" value={formData.etape_id} onChange={handleChange}>
                                            <option value="">Aucune étape</option>
                                            {etapes.map(e => <option key={e.id} value={e.id}>{e.nom}</option>)}
                                        </Input>
                                    </div>

                                    {/* SI INDIVIDUELLE : Joueurs */}
                                    {formData.type === "individuelle" && (
                                        <>
                                            <div className="mt-2">
                                                <Label className="form-label">Joueur 1 *</Label>
                                                <Input type="select" name="joueur_1_id" value={formData.joueur_1_id} onChange={handleChange}>
                                                    <option value="">Sélectionnez</option>
                                                    {joueurs.map(j => <option key={j.id} value={j.id}>{j.nom} {j.prenom}</option>)}
                                                </Input>
                                                {errors.joueur_1_id && <div className="text-danger">{errors.joueur_1_id[0]}</div>}
                                            </div>
                                            <div className="mt-2">
                                                <Label className="form-label">Joueur 2 *</Label>
                                                <Input type="select" name="joueur_2_id" value={formData.joueur_2_id} onChange={handleChange}>
                                                    <option value="">Sélectionnez</option>
                                                    {joueurs.map(j => <option key={j.id} value={j.id}>{j.nom} {j.prenom}</option>)}
                                                </Input>
                                                {errors.joueur_2_id && <div className="text-danger">{errors.joueur_2_id[0]}</div>}
                                            </div>
                                        </>
                                    )}

                                    {/* SI ÉQUIPE : Équipes */}
                                    {formData.type === "equipe" && (
                                        <>
                                            <div className="mt-2">
                                                <Label className="form-label">Équipe 1 *</Label>
                                                <Input type="select" name="equipe_1_id" value={formData.equipe_1_id} onChange={handleChange}>
                                                    <option value="">Sélectionnez</option>
                                                    {equipes.map(e => <option key={e.id} value={e.id}>{e.nom}</option>)}
                                                </Input>
                                                {errors.equipe_1_id && <div className="text-danger">{errors.equipe_1_id[0]}</div>}
                                            </div>
                                            <div className="mt-2">
                                                <Label className="form-label">Équipe 2 *</Label>
                                                <Input type="select" name="equipe_2_id" value={formData.equipe_2_id} onChange={handleChange}>
                                                    <option value="">Sélectionnez</option>
                                                    {equipes.map(e => <option key={e.id} value={e.id}>{e.nom}</option>)}
                                                </Input>
                                                {errors.equipe_2_id && <div className="text-danger">{errors.equipe_2_id[0]}</div>}
                                            </div>
                                        </>
                                    )}

                                    {/* Date */}
                                    <div className="mt-2">
                                        <Label className="form-label">Date de la battle</Label>
                                        <Input type="date" name="date_battle" value={formData.date_battle} onChange={handleChange} />
                                    </div>

                                    {/* Statut (seulement en mode modification) */}
                                    {isUpdate && (
                                        <div className="mt-2">
                                            <Label className="form-label">Statut</Label>
                                            <Input type="select" name="statut" value={formData.statut} onChange={handleChange}>
                                                <option value="en_attente">En attente</option>
                                                <option value="en_cours">En cours</option>
                                                <option value="terminee">Terminée</option>
                                            </Input>
                                        </div>
                                    )}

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
                            <CardHeader>Liste des Battles</CardHeader>
                            <CardBody>
                                <div className="mb-3">
                                    <Input type="text" placeholder="Rechercher une battle..." value={search} onChange={handleSearch} />
                                </div>

                                <div className="table-responsive">
                                    <Table className="align-middle table-nowrap mb-0">
                                        <thead className="table-light text-muted">
                                            <tr>
                                                <th>N°</th>
                                                <th>Type</th>
                                                <th>Jeu</th>
                                                <th>Adversaires</th>
                                                <th>Statut</th>
                                                <th>Action</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {load === false ? (
                                                <tr><td colSpan="6" className="text-center">Chargement...</td></tr>
                                            ) : data.length === 0 ? (
                                                <tr><td colSpan="6" className="text-center">Aucune battle trouvée.</td></tr>
                                            ) : (
                                                data.map((item, index) => (
                                                    <tr key={index}>
                                                        <td>{index + 1}</td>
                                                        <td>
                                                            <span className={`badge bg-${item.type === 'equipe' ? 'info' : 'primary'}`}>
                                                                {item.type}
                                                            </span>
                                                        </td>
                                                        <td>{item.jeu?.nom}</td>
                                                        <td>
                                                            {item.type === 'individuelle' 
                                                                ? `${item.joueur_1?.nom} vs ${item.joueur_2?.nom}`
                                                                : `${item.equipe_1?.nom} vs ${item.equipe_2?.nom}`
                                                            }
                                                        </td>
                                                        <td>{item.statut}</td>
                                                        <td>
                                                            <Button color="warning" size="sm" onClick={() => editerBattle(item)}>
                                                                <i className="las la-pen"></i>
                                                            </Button>
                                                            <Button color="danger" size="sm" className="ms-2" onClick={() => supprimerBattle(item.id)}>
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

export default CreateBattle;