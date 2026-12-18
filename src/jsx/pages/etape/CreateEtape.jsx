import React, { useState, useEffect, useRef } from "react";
import {
  Container,
  Table,
  Row,
  Col,
  Card,
  CardBody,
  Input,
  Label,
  CardHeader,
  Button,
  Form,
} from "reactstrap";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import BreadCrumb from "../../Components/BreadCrumb";
import Pagination from "../../Components/Pagination";
import axiosInstance from "../../../services/axiosConfig"; // Ajouté pour charger les jeux
import etapeService from "../../../services/etapeService";

const CreateEtape = () => {
  document.title = "Étapes | Velzon";

  // --- ÉTATS DU FORMULAIRE ---
  const [loading, setLoading] = useState(false);
  const [isUpdate, setIsUpdate] = useState(false);
  const [etapeId, setEtapeId] = useState(null); // Corrigé : equipeId -> etapeId
  const [jeux, setJeux] = useState([]); // Ajouté pour le menu déroulant
  const [formData, setFormData] = useState({
    nom: "",
    jeu_id: "",
    description: "",
    numero_ordre: "",
    type_etape: "",
    date_debut: "",
    date_fin: "",
    active: true,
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

  // 1. Charger la liste et les jeux
  useEffect(() => {
    // Charger les jeux pour le menu déroulant
    axiosInstance
      .get("/jeus?per_page=100")
      .then((res) => {
        setJeux(res.data.data || []);
      })
      .catch(() => toast.error("Erreur chargement des jeux"));

    getEtapes(currentPage, search);
  }, [currentPage, search]);

  const getEtapes = async (page = 1, searchQuery = "") => {
    setLoad(false);
    try {
      const result = await etapeService.getAllEtapes(page, searchQuery);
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
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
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
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // 4. Soumettre
  const soumettreFormulaire = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});

    const submitData = new FormData();
    submitData.append("nom", formData.nom);
    submitData.append("jeu_id", formData.jeu_id);
    if (formData.description)
      submitData.append("description", formData.description);
    submitData.append("numero_ordre", formData.numero_ordre);
    submitData.append("type_etape", formData.type_etape);
    submitData.append("date_debut", formData.date_debut);
    submitData.append("date_fin", formData.date_fin);
    submitData.append("active", formData.active ? 1 : 0);
    if (logo) submitData.append("logo", logo);

    try {
      let result;
      if (isUpdate) {
        result = await etapeService.updateEtape(etapeId, submitData);
      } else {
        result = await etapeService.createEtape(submitData);
      }

      if (result.success) {
        toast.success(isUpdate ? "Étape modifiée !" : "Étape créée !");
        annuler();
        getEtapes(currentPage, search);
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
  const editerEtape = (etape) => {
    setFormData({
      nom: etape.nom,
      jeu_id: etape.jeu_id,
      description: etape.description || "",
      numero_ordre: etape.numero_ordre,
      type_etape: etape.type_etape,
      // Correction pour les dates
      date_debut: etape.date_debut ? etape.date_debut.split("T")[0] : "",
      date_fin: etape.date_fin ? etape.date_fin.split("T")[0] : "",
      active: etape.active !== undefined ? etape.active : true,
    });
    setIsUpdate(true);
    setEtapeId(etape.id);
    if (etape.logo) {
      setLogoPreview(`http://localhost:8000/storage/${etape.logo}`);
    }
  };

  // 6. Annuler
  const annuler = () => {
    setFormData({
      nom: "",
      jeu_id: "",
      description: "",
      numero_ordre: "",
      type_etape: "",
      date_debut: "",
      date_fin: "",
      active: true,
    });
    setIsUpdate(false);
    setEtapeId(null);
    setLogo(null);
    setLogoPreview(null);
    setErrors({});
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // 7. Supprimer
  const supprimerEtape = async (id) => {
    if (window.confirm("Supprimer cette étape ?")) {
      const result = await etapeService.deleteEtape(id);
      if (result.success) {
        toast.success("Étape supprimée !");
        getEtapes(currentPage, search);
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
        <ToastContainer position="top-right" theme="colored" />
        <Row>
          {/* FORMULAIRE */}
          <Col md={5}>
            <Card>
              <CardHeader>
                {isUpdate ? "Modifier" : "Ajouter"} une Étape
              </CardHeader>
              <CardBody>
                <Form onSubmit={soumettreFormulaire}>
                  <div className="mt-2">
                    <Label className="form-label">Nom *</Label>
                    <Input
                      type="text"
                      name="nom"
                      value={formData.nom}
                      onChange={handleChange}
                    />
                    {errors.nom && (
                      <div className="text-danger">{errors.nom[0]}</div>
                    )}
                  </div>

                  <div className="mt-2">
                    <Label className="form-label">Jeu *</Label>
                    {/* CORRIGÉ : Ajout de la boucle map */}
                    <Input
                      type="select"
                      name="jeu_id"
                      value={formData.jeu_id}
                      onChange={handleChange}
                    >
                      <option value="">Sélectionnez un jeu</option>
                      {jeux.map((j) => (
                        <option key={j.id} value={j.id}>
                          {j.nom}
                        </option>
                      ))}
                    </Input>
                    {errors.jeu_id && (
                      <div className="text-danger">{errors.jeu_id[0]}</div>
                    )}
                  </div>

                  <div className="mt-2">
                    <Label className="form-label">Description</Label>
                    <Input
                      type="textarea"
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="mt-2">
                    <Label className="form-label">Numéro d'ordre *</Label>
                    <Input
                      type="number"
                      name="numero_ordre"
                      value={formData.numero_ordre}
                      onChange={handleChange}
                    />
                    {errors.numero_ordre && (
                      <div className="text-danger">
                        {errors.numero_ordre[0]}
                      </div>
                    )}
                  </div>

                  <div className="mt-2">
                    <Label className="form-label">Type d'étape *</Label>
                    <Input
                      type="text"
                      name="type_etape"
                      value={formData.type_etape}
                      onChange={handleChange}
                    />
                    {errors.type_etape && (
                      <div className="text-danger">{errors.type_etape[0]}</div>
                    )}
                  </div>

                  <div className="mt-2">
                    <Label className="form-label">Date de début *</Label>
                    <Input
                      type="date"
                      name="date_debut"
                      value={formData.date_debut}
                      onChange={handleChange}
                    />
                    {errors.date_debut && (
                      <div className="text-danger">{errors.date_debut[0]}</div>
                    )}
                  </div>
                  <div className="mt-2">
                    <Label className="form-label">Date de fin *</Label>
                    <Input
                      type="date"
                      name="date_fin"
                      value={formData.date_fin}
                      onChange={handleChange}
                    />
                    {errors.date_fin && (
                      <div className="text-danger">{errors.date_fin[0]}</div>
                    )}
                  </div>

                  <div className="mt-2">
                    <Label className="form-label">Statut</Label>
                    <Input
                      type="select"
                      name="statut"
                      value={formData.statut}
                      onChange={handleChange}
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </Input>
                  </div>

                  <div className="mt-2">
                    <Label className="form-label">Logo</Label>
                    <input
                      type="file"
                      className="form-control"
                      ref={fileInputRef}
                      onChange={handleLogoChange}
                    />
                  </div>

                  {logoPreview && (
                    <div className="mt-2 d-flex align-items-center">
                      <img
                        src={logoPreview}
                        alt="Aperçu"
                        style={{ width: 80, height: 80, objectFit: "cover" }}
                        className="rounded"
                      />
                      <Button
                        color="danger"
                        size="sm"
                        className="ms-2"
                        onClick={deletedLogo}
                      >
                        <i className="las la-trash-alt"></i>
                      </Button>
                    </div>
                  )}

                  <div className="mt-3">
                    <Label className="form-label d-block">Active</Label>
                    <div className="form-check form-switch">
                      <Input
                        type="checkbox"
                        name="active"
                        checked={formData.active}
                        onChange={handleChange}
                        className="form-check-input"
                      />
                      <Label className="form-check-label">
                        {formData.active ? "Oui" : "Non"}
                      </Label>
                    </div>
                  </div>

                  <div className="mt-3 d-flex">
                    <Button color="primary" type="submit" disabled={loading}>
                      {loading
                        ? "Traitement..."
                        : isUpdate
                          ? "Mettre à jour"
                          : "Enregistrer"}
                    </Button>
                    {isUpdate && (
                      <Button
                        color="warning"
                        className="ms-2"
                        onClick={annuler}
                      >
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
              <CardHeader>Liste des Étapes</CardHeader>
              <CardBody>
                <div className="mb-3">
                  <Input
                    type="text"
                    placeholder="Rechercher une étape..."
                    value={search}
                    onChange={handleSearch}
                  />
                </div>

                <div className="table-responsive">
                  <Table className="align-middle table-nowrap mb-0 text-center">
                    <thead className="table-light text-muted">
                      <tr>
                        <th className="text-center">N°</th>
                        <th className="text-center">Nom</th>
                        <th className="text-center">Jeu</th>
                        <th className="text-center">Ordre</th>
                        <th className="text-center">Début</th>
                        <th className="text-center">Fin</th>
                        <th className="text-center">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {load === false ? (
                        <tr>
                          <td colSpan="8" className="text-center">
                            Chargement...
                          </td>
                        </tr>
                      ) : data.length === 0 ? (
                        <tr>
                          <td colSpan="8" className="text-center">
                            Aucune étape trouvée.
                          </td>
                        </tr>
                      ) : (
                        data.map((item, index) => (
                          <tr key={index}>
                            <td className="text-center">{index + 1}</td>
                            <td className="text-center">{item.nom}</td>
                            <td className="text-center">
                              {item.jeu ? item.jeu.nom : "-"}
                            </td>
                            <td className="text-center">{item.numero_ordre}</td>
                            <td className="text-center">
                              {item.date_debut
                                ? new Date(item.date_debut).toLocaleDateString(
                                    "fr-FR",
                                  )
                                : "-"}
                            </td>
                            <td className="text-center">
                              {item.date_fin
                                ? new Date(item.date_fin).toLocaleDateString(
                                    "fr-FR",
                                  )
                                : "-"}
                            </td>
                            <td className="text-center">
                              <div className="d-flex justify-content-center gap-1">
                                <Button
                                  color="warning"
                                  size="sm"
                                  onClick={() => editerEtape(item)}
                                >
                                  <i className="las la-pen"></i>
                                </Button>
                                <Button
                                  color="danger"
                                  size="sm"
                                  onClick={() => supprimerEtape(item.id)}
                                >
                                  <i className="las la-trash-alt"></i>
                                </Button>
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

export default CreateEtape;
