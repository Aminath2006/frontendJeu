import React, { useState, useEffect } from "react";
import { Container, Table, Row, Col, Card, CardBody, Input, Label, CardHeader, Button } from "reactstrap";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import BreadCrumb from "../../Components/BreadCrumb";
import Pagination from "../../Components/Pagination";
import critereService from "../../../services/critereService";
import axiosInstance from "../../../services/axiosConfig";

const CreateCritere = () => {
    document.title = "Critères | Velzon";

    // États
    const [data, setData] = useState([]);
    const [jeux, setJeux] = useState([]);
    const [etapes, setEtapes] = useState([]);
    const [selectedJeu, setSelectedJeu] = useState(""); // Pour filtrer les étapes

    const [formData, setFormData] = useState({
        nom: "",
        description: "",
        coefficient: "",
        etape_id: "",
        active: true,
    });

    // Pagination et recherche
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [search, setSearch] = useState("");

    // UI
    const [erreurs, setErreurs] = useState({});
    const [chargement, setChargement] = useState(false);
    const [isUpdate, setIsUpdate] = useState(false);
    const [critereId, setCritereId] = useState(null);
    const [load, setLoad] = useState(false);

    // 1. Charger les jeux, étapes et critères au démarrage
    useEffect(() => {
        // Charger les jeux
        axiosInstance.get("/jeus?per_page=100").then(res => {
            setJeux(res.data.data || []);
        }).catch(() => toast.error("Erreur chargement des jeux"));

        // Charger toutes les étapes (on filtrera côté React)
        axiosInstance.get("/etapes?per_page=100").then(res => {
            setEtapes(res.data.data || []);
        }).catch(() => toast.error("Erreur chargement des étapes"));

        getCriteres(currentPage, search);
    }, [currentPage, search]);

    // Filtrer les étapes selon le jeu sélectionné
    const etapesFiltrees = etapes.filter(e => e.jeu_id === parseInt(selectedJeu));

    const getCriteres = async (page = 1, searchQuery = "") => {
        setLoad(false);
        try {
            const result = await critereService.getAllCriteres(page, searchQuery);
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
        setErreurs(prev => ({ ...prev, [name]: "" }));
    };

    // 3. Soumettre
    const soumettreFormulaire = async (e) => {
        e.preventDefault();
        setChargement(true);
        setErreurs({});

        const dataToSend = {
            ...formData,
            etape_id: parseInt(formData.etape_id),
            coefficient: formData.coefficient ? parseFloat(formData.coefficient) : null,
            active: formData.active ? 1 : 0,
        };

        try {
            let result;
            if (isUpdate) {
                result = await critereService.updateCritere(critereId, dataToSend);
            } else {
                result = await critereService.createCritere(dataToSend);
            }

            if (result.success) {
                toast.success(isUpdate ? "Critère modifié !" : "Critère créé !");
                annuler();
                getCriteres(currentPage, search);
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

    // 4. Éditer
    const editerCritere = (critere) => {
        // On retrouve le jeu associé à l'étape du critère
        const etape = etapes.find(e => e.id === critere.etape_id);
        setSelectedJeu(etape ? etape.jeu_id : "");

        setFormData({
            nom: critere.nom,
            description: critere.description || "",
            coefficient: critere.coefficient || "",
            etape_id: critere.etape_id || "",
            active: critere.active,
        });
        setIsUpdate(true);
        setCritereId(critere.id);
    };

    // 5. Annuler
    const annuler = () => {
        setFormData({
            nom: "",
            description: "",
            coefficient: "",
            etape_id: "",
            active: true,
        });
        setSelectedJeu("");
        setIsUpdate(false);
        setCritereId(null);
        setErreurs({});
    };

    // 6. Supprimer
    const supprimerCritere = async (id) => {
        if (window.confirm("Supprimer ce critère ?")) {
            const result = await critereService.deleteCritere(id);
            if (result.success) {
                toast.success("Critère supprimé !");
                getCriteres(currentPage, search);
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
                <BreadCrumb title="Critères" breadcrumbItem="Critères" />
                <ToastContainer position="top-right" theme="colored" />
                <Row>
                    {/* FORMULAIRE */}
                    <Col md={5}>
                        <Card>
                            <CardHeader>{isUpdate ? "Modifier" : "Ajouter"} un Critère</CardHeader>
                            <CardBody>
                                <form onSubmit={soumettreFormulaire}>
                                    <div className="mt-2">
                                        <Label className="form-label">Nom *</Label>
                                        <Input type="text" name="nom" value={formData.nom} onChange={handleChange} />
                                        {erreurs.nom && <div className="text-danger">{erreurs.nom[0]}</div>}
                                    </div>

                                    {/* Menu déroulant du Jeu (pour filtrer) */}
                                    <div className="mt-2">
                                        <Label className="form-label">Jeu *</Label>
                                        <Input
                                            type="select"
                                            value={selectedJeu}
                                            onChange={(e) => {
                                                setSelectedJeu(e.target.value);
                                                setFormData(prev => ({ ...prev, etape_id: "" }));
                                            }}
                                        >
                                            <option value="">Sélectionnez un jeu</option>
                                            {jeux.map(j => (
                                                <option key={j.id} value={j.id}>{j.nom}</option>
                                            ))}
                                        </Input>
                                    </div>

                                    {/* Menu déroulant de l'Étape (filtré) */}
                                    <div className="mt-2">
                                        <Label className="form-label">Étape *</Label>
                                        <Input
                                            type="select"
                                            name="etape_id"
                                            value={formData.etape_id}
                                            onChange={handleChange}
                                            disabled={!selectedJeu}
                                        >
                                            <option value="">Sélectionnez une étape</option>
                                            {etapesFiltrees.map(e => (
                                                <option key={e.id} value={e.id}>{e.nom}</option>
                                            ))}
                                        </Input>
                                        {erreurs.etape_id && <div className="text-danger">{erreurs.etape_id[0]}</div>}
                                    </div>

                                    <div className="mt-2">
                                        <Label className="form-label">Description</Label>
                                        <Input type="textarea" name="description" value={formData.description} onChange={handleChange} />
                                    </div>

                                    <div className="mt-2">
                                        <Label className="form-label">Coefficient</Label>
                                        <Input type="number" step="0.1" name="coefficient" value={formData.coefficient} onChange={handleChange} />
                                        {erreurs.coefficient && <div className="text-danger">{erreurs.coefficient[0]}</div>}
                                    </div>

                                    <div className="mt-2">
                                        <Label className="form-label">Active</Label>
                                        <Input type="checkbox" name="active" checked={formData.active} onChange={handleChange} />
                                    </div>

                                    <div className="mt-3 d-flex">
                                        <button className="btn btn-primary" type="submit" disabled={chargement}>
                                            {chargement ? "Chargement..." : isUpdate ? "Mettre à jour" : "Enregistrer"}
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
                            <CardHeader>Liste des Critères</CardHeader>
                            <CardBody>
                                <div className="mb-3">
                                    <Input type="text" placeholder="Rechercher un critère..." value={search} onChange={handleSearch} />
                                </div>

                                <div className="table-responsive">
                                    <Table className="align-middle table-nowrap mb-0 text-center">
                                        <thead className="table-light text-muted">
                                            <tr>
                                                <th>N°</th>
                                                <th>Nom</th>
                                                <th>Coeff.</th>
                                                <th>Étape</th>
                                                <th>Active</th>
                                                <th>Action</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {load === false ? (
                                                <tr><td colSpan="6" className="text-center">Chargement...</td></tr>
                                            ) : data.length === 0 ? (
                                                <tr><td colSpan="6" className="text-center">Aucun critère trouvé.</td></tr>
                                            ) : (
                                                data.map((item, index) => (
                                                    <tr key={index}>
                                                        <td>{index + 1}</td>
                                                        <td>{item.nom}</td>
                                                        <td>{item.coefficient}</td>
                                                        <td>{item.etape ? item.etape.nom : "-"}</td>
                                                        <td>{item.active ? "Oui" : "Non"}</td>
                                                        <td>
                                                            <div className="d-flex justify-content-center gap-1">
                                                                <button className="btn btn-warning btn-sm" onClick={() => editerCritere(item)}>
                                                                    <i className="las la-pen"></i>
                                                                </button>
                                                                <button className="btn btn-danger btn-sm" onClick={() => supprimerCritere(item.id)}>
                                                                    <i className="las la-trash-alt"></i>
                                                                </button>
                                                            </div>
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

export default CreateCritere;