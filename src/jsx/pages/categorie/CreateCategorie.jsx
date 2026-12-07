import React, { useState, useEffect, useRef } from "react";
import { Container, Table, Row, Col, Card, CardBody, Input, Label, CardHeader, Button, Form } from "reactstrap";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import BreadCrumb from "../../Components/BreadCrumb";
import categorieService from "../../../services/categorieService";

const CreateCategorie = () => {
    // --- ÉTATS POUR LE FORMULAIRE ---
    const [loading, setLoading] = useState(false);
    const [isUpdate, setIsUpdate] = useState(false);
    const [categorieId, setCategorieId] = useState(null);
    const [formData, setFormData] = useState({
        nom: "",
        description: "",
        active: true,

    });
    const [image, setImage] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [errors, setErrors] = useState({});
    const fileInputRef = useRef(null);

    // --- ÉTATS POUR LA LISTE ---
    const [data, setData] = useState([]);
    const [load, setLoad] = useState(false);

    // 1. Charger la liste au démarrage
    useEffect(() => {
        getCategories();
    }, []);

    const getCategories = async () => {
        setLoad(false);
        try {
            const response = await categorieService.getAllCategories();
            if (response.success) {
                setData(response.data);
            }
        } catch (error) {
            console.error(error);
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

    // 3. Gérer l'image
    const handleImageChange = (event) => {
        const file = event.target.files[0];
        if (file) {
            setImage(file);
            setImagePreview(URL.createObjectURL(file));
        }
    };

    const deletedImage = (e) => {
        e.preventDefault();
        setImage(null);
        setImagePreview(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    // 4. Soumettre (Créer ou Modifier)
    const soumettreFormulaire = async (e) => {
        e.preventDefault();
        setLoading(true);
        setErrors({});

        // On utilise FormData car il y a une image
        const submitData = new FormData();
        submitData.append("nom", formData.nom);
        submitData.append("description", formData.description);
        submitData.append("active", formData.active ? 1 : 0);
        if (image) submitData.append("image", image);

        try {
            let result;
            if (isUpdate) {
                result = await categorieService.updateCategorie(categorieId, submitData);
            } else {
                result = await categorieService.createCategorie(submitData);
            }

            if (result.success) {
                toast.success(isUpdate ? "Catégorie modifiée !" : "Catégorie créée !");
                annuler();
                getCategories();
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
    const editerCategorie = (categorie) => {
        setFormData({ nom: categorie.nom, active: categorie.active });
        setIsUpdate(true);
        setCategorieId(categorie.id);
        // Note : Pour l'image, on ne peut pas pré-remplir un input file, 
        // on affiche juste un aperçu si l'API renvoie l'URL de l'image.
        if (categorie.image) {
             // Si ton backend renvoie le chemin de l'image, adapte l'URL ici
            setImagePreview(`http://localhost:8000/storage/${categorie.image}`);
        }
    };

    // 6. Annuler l'édition
    const annuler = () => {
        setFormData({ nom: "", active: true, description: "" });
        setIsUpdate(false);
        setCategorieId(null);
        setImage(null);
        setImagePreview(null);
        setErrors({});
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    // 7. Supprimer
    const supprimerCategorie = async (id) => {
        if (window.confirm("Supprimer cette catégorie ?")) {
            const result = await categorieService.deleteCategorie(id);
            if (result.success) {
                toast.success("Catégorie supprimée !");
                getCategories();
            } else {
                toast.error(result.message);
            }
        }
    };

    return (
        <div className="page-content">
            <Container fluid={true}>
                <BreadCrumb title="Catégories" breadcrumbItem="Gestion des catégories" />
                <ToastContainer position="top-right" theme="colored" />
                <Row>
                    {/* --- FORMULAIRE (GAUCHE) --- */}
                    <Col md={5}>
                        <Card>
                            <CardHeader>{isUpdate ? "Modifier la catégorie" : "Ajouter une catégorie"}</CardHeader>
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
                                        <Label className="form-label">Image</Label>
                                        <input type="file" className="form-control" ref={fileInputRef} onChange={handleImageChange} />
                                    </div>

                                    {imagePreview && (
                                        <div className="mt-2 d-flex align-items-center">
                                            <img src={imagePreview} alt="Aperçu" style={{ width: 80, height: 80, objectFit: "cover" }} className="rounded" />
                                            <Button color="danger" size="sm" className="ms-2" onClick={deletedImage}>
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

                    {/* --- LISTE (DROITE) --- */}
                    <Col md={7}>
                        <Card>
                            <CardHeader>Liste des Catégories</CardHeader>
                            <CardBody>
                                <div className="table-responsive">
                                    <Table className="align-middle table-nowrap mb-0">
                                        <thead className="table-light text-muted">
                                            <tr>
                                                <th scope="col">N°</th>
                                                <th scope="col">Nom</th>
                                                <th scope="col">Active</th>
                                                <th scope="col">Image</th>
                                                <th scope="col">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {load === false ? (
                                                <tr><td colSpan="5" className="text-center">Chargement...</td></tr>
                                            ) : data.length === 0 ? (
                                                <tr><td colSpan="5" className="text-center">Aucune catégorie trouvée.</td></tr>
                                            ) : (
                                                data.map((item, index) => (
                                                    <tr key={index}>
                                                        <td>{index + 1}</td>
                                                        <td>{item.nom}</td>
                                                        <td>{item.active ? 'Oui' : 'Non'}</td>
                                                        <td>
                                                            <p>{item.description}</p></td>
                                                        <td>
                                                            {item.image ? (
                                                                <img src={`http://localhost:8000/storage/${item.image}`} alt="" style={{ width: 40, height: 40, objectFit: "cover" }} className="rounded" />
                                                            ) : '-'}
                                                        </td>
                                                        <td>
                                                            <Button color="warning" size="sm" onClick={() => editerCategorie(item)}>
                                                                <i className="las la-pen"></i>
                                                            </Button>
                                                            <Button color="danger" size="sm" className="ms-2" onClick={() => supprimerCategorie(item.id)}>
                                                                <i className="las la-trash-alt"></i>
                                                            </Button>
                                                        </td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </Table>
                                </div>
                            </CardBody>
                        </Card>
                    </Col>
                </Row>
            </Container>
        </div>
    );
};

export default CreateCategorie;