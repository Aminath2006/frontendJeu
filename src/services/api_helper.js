import axios from "axios";

import { ToastContainer, toast } from 'react-toastify';

// default
axios.defaults.baseURL = "http://127.0.0.1:8000/api";
//axios.defaults.baseURL = api.API_URL;
// content type
axios.defaults.headers.post["Content-Type"] = "application/json";

// content type
const token = localStorage.getItem("token") ?? null;
//const token = "1|ZWzxAge9V5tjJtdF8fBMnS2sNrBydlY1CsG9w2CL42d15b4d";
if (token)
  axios.defaults.headers.common["Authorization"] = "Bearer " + token;

// intercepting to capture errors
axios.interceptors.response.use(
  function (response) {
    return response.data ? response.data : response;
  },
  function (error) {
    if (error.response) {
      // Vérifier si c'est une erreur de validation (status 422)
      if (error.response.status === 422) {
        // Récupérer les erreurs de validation du backend
        const validationErrors = error.response.data.errors;
        //let errorMessage = "Les données envoyées ne sont pas valides.";
        
        // Si le backend a des erreurs de validation spécifiques
        if (validationErrors) {
          // Parcours des erreurs de validation et afficher chaque erreur spécifique dans un toast
          Object.values(validationErrors).forEach(errorMessages => {
            errorMessages.forEach(message => {
              toast.error(message); // Afficher chaque message d'erreur de validation spécifique
            });
          });
        }

        // Ne pas afficher de message générique pour les erreurs 422 (erreur de validation)
        return Promise.reject(error.response); // Retourner l'erreur à l'appelant sans message générique
      }

      // Gérer d'autres erreurs serveur comme 500 ou 404
      let message = "Une erreur inconnue est survenue.";
      switch (error.response.status) {
        case 500:
          message = "Erreur interne du serveur.";
          break;
        case 404:
          message = "Données introuvables.";
          break;
        default:
          message = error.response.data.message || message;
          //console.log(error.response.data)
      }
      toast.error(message); // Affiche une erreur générique via Toast
    } else if (error.request) {
      toast.error("Aucune réponse du serveur.");
    } else {
      toast.error("Erreur dans la configuration de la requête.");
    }

    return Promise.reject(error);
  }
);



/**
 * Sets the default authorization
 * @param {*} token
 */
const setAuthorization = (token) => {
  axios.defaults.headers.common["Authorization"] = "Bearer " + token;
};

class APIClient {
  /**
   * Fetches data from given url
   */

  //  get = (url, params) => {
  //   return axios.get(url, params);
  // };
  get = (url, params) => {
    let response;

    let paramKeys = [];

    if (params) {
      Object.keys(params).map(key => {
        paramKeys.push(key + '=' + params[key]);
        return paramKeys;
      });

      const queryString = paramKeys && paramKeys.length ? paramKeys.join('&') : "";
      response = axios.get(`${url}?${queryString}`, params);
    } else {
      response = axios.get(`${url}`, params);
    }

    return response;
  };
  /**
   * post given data to url
   */
  create = (url, data) => {
    return axios.post(url, data);
  };
  /**
   * Updates data
   */
  update = (url, data) => {
    return axios.patch(url, data);
  };

  put = (url, data) => {
    return axios.put(url, data);
  };
  /**
   * Delete
   */
  delete = (url, config) => {
    return axios.delete(url, { ...config });
  };

   sendFormData = async (formData, url) => {
    const config = {
      headers: {
        'Content-Type': 'multipart/form-data',
        Authorization: `Bearer ${token}`,
      },
    };
    return await axios.post(url, formData, config);
    
  };
}
const getLoggedinUser = () => {
  const user = sessionStorage.getItem("authUser");
  if (!user) {
    return null;
  } else {
    return JSON.parse(user);
  }
};

export { APIClient, setAuthorization, getLoggedinUser };