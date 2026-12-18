import { Fragment, useState, useContext, useEffect } from "react";

/// React router dom
import { Routes, Route, Outlet, Navigate } from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute";
import { useAuth } from "../context/AuthContext";

/// Layout
import Nav from "./layouts/nav";
import Footer from "./layouts/Footer";
import ScrollToTop from "./layouts/ScrollToTop";
import { ThemeContext } from "../context/ThemeContext";

/// Dashboard
import Home from "./components/Dashboard/Home";
import DashboardDark from "./components/Dashboard/DashboardDark";
import Analytics from "./components/Dashboard/Analytics";
import Events from "./components/Dashboard/Events";
import OrderList from "./components/Dashboard/OrderList";
import CustomerList from "./components/Dashboard/CustomerList";
import Reviews from "./components/Dashboard/Reviews";

//CMS
import Content from "./components/Cms/Content";
import Menu from "./components/Cms/Menu";
import EmailTemplate from "./components/Cms/EmailTemplate";
import Blog from "./components/Cms/Blog";
import ContentAdd from "./components/Cms/ContentAdd";
import AddMail from "./components/Cms/AddMail";
import AddBlog from "./components/Cms/AddBlog";
import BlogCategory from "./components/Cms/BlogCategory";

//Profile
import Overview from "./components/Profile/Overview";
import Projects from "./components/Profile/Projects";
import ProjectsDetails from "./components/Profile/ProjectsDetails";
import Campaigns from "./components/Profile/Campaigns";
import Documents from "./components/Profile/Documents";
import Followers from "./components/Profile/Followers";
import Activity from "./components/Profile/Activity";

//Account
import AccountOverview from "./components/Account/AccountOverview";
import AccountSettings from "./components/Account/AccountSettings";

import AccountActivity from "./components/Account/AccountActivity";
import AccountBilling from "./components/Account/AccountBilling";
import AccountStatements from "./components/Account/AccountStatements";
import AccountReferrals from "./components/Account/AccountReferrals";
import AccountApiKey from "./components/Account/AccountApiKeys";
import AccountLogs from "./components/Account/AccountLogs";
import AccountSecurity from "./components/Account/AccountSecurity";

//Icons
import SvgIcons from "./components/Icons/SvgIcons";
import FlaticonIcons from "./components/Icons/FlaticonIcons";

//Ticket
import CreateTicket from "./components/Ticket/CreateTicket";
import AllTicket from "./components/Ticket/AllTicket";

//Customer
import CustomersList from "./components/CustomerPage/CustomersList";
import AddCustomers from "./components/CustomerPage/AddCustomers";
import CustomerChat from "./components/CustomerPage/CustomerChat";

//Aikit pages
import AutoWriter from "./components/Aikit/AutoWriter";
import Scheduler from "./components/Aikit/Scheduler";
import Repurpose from "./components/Aikit/Repurpose";
import RSS from "./components/Aikit/Rss";
import Chatbot from "./components/Aikit/Chatbot";
import FineTuneModels from "./components/Aikit/FineTuneModels";
import AIMenu from "./components/Aikit/AIMenu";
import Settings from "./components/Aikit/Settings";
import ImportExport from "./components/Aikit/ImportExport";

/// App
import AppProfile from "./components/AppsMenu/AppProfile/AppProfile";
import EditProfile from "./components/AppsMenu/AppProfile/EditProfile";
import Compose from "./components/AppsMenu/Email/Compose/Compose";
import Inbox from "./components/AppsMenu/Email/Inbox/Inbox";
import Read from "./components/AppsMenu/Email/Read/Read";
import Calendar from "./components/AppsMenu/Calendar/Calendar";
import PostDetails from "./components/AppsMenu/AppProfile/PostDetails";

/// Product List
import ProductGrid from "./components/AppsMenu/Shop/ProductGrid/ProductGrid";
import ProductList from "./components/AppsMenu/Shop/ProductList/ProductList";
import ProductDetail from "./components/AppsMenu/Shop/ProductGrid/ProductDetail";
import Checkout from "./components/AppsMenu/Shop/Checkout/Checkout";
import Invoice from "./components/AppsMenu/Shop/Invoice/Invoice";
import ProductOrder from "./components/AppsMenu/Shop/ProductOrder";
import Customers from "./components/AppsMenu/Shop/Customers/Customers";

/// Charts
import SparklineChart from "./components/charts/Sparkline";
import ApexChart from "./components/charts/apexcharts";
import ChartJs from "./components/charts/Chartjs";
import RechartJs from "./components/charts/rechart";

/// Bootstrap
import UiAlert from "./components/bootstrap/Alert";
import UiBreadcrumb from "./components/bootstrap/UiBreadcrumb";
import UiAccordion from "./components/bootstrap/Accordion";
import UiBadge from "./components/bootstrap/Badge";
import UiButton from "./components/bootstrap/Button";
import UiOffcanvas from "./components/bootstrap/OffcanvasBlog";
import UiModal from "./components/bootstrap/Modal";
import UiButtonGroup from "./components/bootstrap/ButtonGroup";
import UiListGroup from "./components/bootstrap/ListGroup";
import UiSpinners from "./components/bootstrap/Spinners";
import UiMediaObject from "./components/bootstrap/MediaObject";
import UiNavBar from "./components/bootstrap/NavBar";
import UiCards from "./components/bootstrap/Cards";
import UiColors from "./components/bootstrap/Colors";
import UiCarousel from "./components/bootstrap/Carousel";
import UiDropDown from "./components/bootstrap/DropDown";
import UiPopOver from "./components/bootstrap/PopOver";
import UiProgressBar from "./components/bootstrap/ProgressBar";
import UiTab from "./components/bootstrap/Tab";
import UiPagination from "./components/bootstrap/Pagination";
import UiGrid from "./components/bootstrap/Grid";
import UiTypography from "./components/bootstrap/Typography";

/// Plugins
import Select2 from "./components/PluginsMenu/Select2/Select2";
import Nestable from "./components/PluginsMenu/Nestable/Nestable";
import MainNouiSlider from "./components/PluginsMenu/NouiSlider/MainNouiSlider";
import MainSweetAlert from "./components/PluginsMenu/SweetAlert/SweetAlert";
import Toastr from "./components/PluginsMenu/Toastr/Toastr";
import Lightgallery from "./components/PluginsMenu/Lightgallery/Lightgallery";

/// Widget
import Widget from "./pages/Widget";

/// Table
import DataTable from "./components/table/DataTable";
import BootstrapTable from "./components/table/BootstrapTable";
import FilteringTable from "./components/table/FilteringTable/FilteringTable";
import SortingTable from "./components/table/SortingTable/SortingTable";

/// Form
import Element from "./components/Forms/Element/Element";
import Wizard from "./components/Forms/Wizard/Wizard";
import CkEditor from "./components/Forms/CkEditor/CkEditor";
import Pickers from "./components/Forms/Pickers/Pickers";
import FormValidation from "./components/Forms/FormValidation/FormValidation";

/// Pages
import Registration from "./pages/Registration";
import Login from "./pages/Login";
import ForgotPassword from "./pages/ForgotPassword";
import LockScreen from "./pages/LockScreen";
import Error400 from "./pages/Error400";
import Error403 from "./pages/Error403";
import Error404 from "./pages/Error404";
import Error500 from "./pages/Error500";
import Error503 from "./pages/Error503";
import EventSidebar from "./layouts/EventSidebar";
import CreateCategorie from "./pages/categorie/CreateCategorie";
import Devise from "./pages/Devises/devise";
import ListeDevis from "./pages/Devises/ListeDevis";
import User from "./pages/User/index";
import Abonnement from "./pages/User/AbonnementTypesManager";
import AbonnementSubscription from "./pages/User/AbonnementSubscription";
import Abonnements from "./pages/User/Abonnements";

import Vente from "./pages/Ventes/vente";
import ListeVente from "./pages/Ventes/ListeVente";
import VentesJournaliere from "./pages/Ventes/VentesJournaliere";
import DevisEditManager from "./pages/Devises/DevisEditManager";
import ApercuRecuVente from "./pages/Ventes/ApercuRecuVente";
import GestionPaiements from "./pages/Ventes/GestionPaiements";
import Dashboard from "./pages/Dashboard";
import AbonnementTypesManager from "./pages/User/AbonnementTypesManager";
import ChooseSubscription from "./pages/User/ChooseSubscription";
import PaymentSuccess from "./pages/User/PaymentSuccess";
import UserSubscriptionsManager from "./pages/User/UserSubscriptionsManager";
import FactureManager from "./pages/Facture/FactureManager";
import ApercuFacture from "./pages/Facture/ApercuPDF";
import ListeFactures from "./pages/Facture/ListeFactures";
import FactureEditManager from "./pages/Facture/FactureEditManager";
import LandingPage from "./pages/LandingPage";
import CreateEvenement from "./pages/Evenement/CreateEvenement";
import CreateJeu from "./pages/Jeu/CreateJeu";
import CreateCritere from "./pages/critere/CreateCritere";
import CreateEquipe from "./pages/equipe/CreateEquipe";
import CreateGroupe from "./pages/groupe/CreateGroupe";
import CreateEquipeGroupe from "./pages/equipe/CreateEquipeGroupe";
import CreateEtape from "./pages/etape/CreateEtape";
import CreateBattle from "./pages/battles/CreateBattle";
import CreateJoueur from "./pages/joueur/CreateJoueur";

import AdminStyles from "./layouts/AdminStyles";
import SiteLayout from "./layouts/SiteLayout";
import SiteHome from "./pages/site/SiteHome";
import SiteMatchs from "./pages/site/Matchs";
import SiteEvenements from "./pages/site/Evenements";
import SiteEquipes from "./pages/site/Equipes";
import SiteContact from "./pages/site/Contact";

const Markup = () => {
  const { isAuthenticated, loading } = useAuth();

  const allroutes = [
    //projet
    /// Dashboard
    //categorie
    { url: "dashbord-page", component: <Dashboard /> },

    // Devis
    { url: "devise", component: <Devise /> },
    { url: "liste-devis", component: <ListeDevis /> },
    { url: "update-devis/:id", component: <DevisEditManager /> },

    //facture
    { url: "facture", component: <FactureManager /> },
    { url: "apercu-facture/:id", component: <ApercuFacture /> },
    { url: "update-facture/:id", component: <FactureEditManager /> },
    { url: "liste-facture", component: <ListeFactures /> },

    //users
    { url: "user", component: <User /> },
    { url: "abonnement", component: <Abonnements /> },
    { url: "abonnement-souscription", component: <AbonnementSubscription /> },
    { url: "abonnements", component: <AbonnementTypesManager /> },
    { url: "user-abonnements", component: <UserSubscriptionsManager /> },

    //Vente
    { url: "vente", component: <Vente /> },
    { url: "liste-vente", component: <ListeVente /> },
    { url: "ventes-journaliere", component: <VentesJournaliere /> },
    { url: "recu-vente/:id", component: <ApercuRecuVente /> },
    { url: "gestion-paiement", component: <GestionPaiements /> },

    /// Dashboard
    { url: "analytics", component: <Analytics /> },
    { url: "events", component: <Events /> },
    { url: "order-list", component: <OrderList /> },
    { url: "customer-list", component: <CustomerList /> },
    { url: "reviews", component: <Reviews /> },

    // EVENEMNTS
    { url: "evenements/create", component: <CreateEvenement /> },
    //jeux
    { url: "jeus/create", component: <CreateJeu /> },

    { url: "categories/create", component: <CreateCategorie /> },
    { url: "criteres/create", component: <CreateCritere /> },
    { url: "equipes/create", component: <CreateEquipe /> },
    { url: "groupe/create", component: <CreateGroupe /> },
    { url: "equipe-groupes/create", component: <CreateEquipeGroupe /> },
    { url: "etapes/create", component: <CreateEtape /> },
    { url: "battles/create", component: <CreateBattle /> },

    { url: "joueurs/create", component: <CreateJoueur /> },
  ];

  if (loading) {
    return <div className="text-center mt-5">Loading...</div>;
  }

  return (
    <Fragment>
      <Routes>
        {/* ===== NOUVEAU SITE PUBLIC (template orange) ===== */}
                <Route element={<SiteLayout />}>
          <Route path="/" element={<SiteHome />} />
          <Route path="public-matchs" element={<SiteMatchs />} />
          <Route path="evenements" element={<SiteEvenements />} />
          <Route path="equipes" element={<SiteEquipes />} />
          <Route path="contact" element={<SiteContact />} />
        </Route>

        {/* ===== ADMIN + pages qui utilisent encore le style admin ===== */}
        <Route element={<AdminStyles />}>
          <Route path="page-lock-screen" element={<LockScreen />} />
          <Route path="page-error-400" element={<Error400 />} />
          <Route path="page-error-403" element={<Error403 />} />
          <Route path="page-error-404" element={<Error404 />} />
          <Route path="page-error-500" element={<Error500 />} />
          <Route path="page-error-503" element={<Error503 />} />
          <Route path="page-forgot-password" element={<ForgotPassword />} />
          <Route path="page-register" element={<Registration />} />
          <Route path="login" element={<Login />} />
          <Route path="choose-subscription" element={<ChooseSubscription />} />
          <Route path="payment-success" element={<PaymentSuccess />} />
          <Route path="home-page" element={<Navigate to="/" replace />} />
          <Route path="site" element={<Navigate to="/" replace />} />
                   <Route
            element={
              <ProtectedRoute>
                <MainLayout2 />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/dashboard-dark" element={<DashboardDark />} />
          </Route>

          <Route
            element={
              <ProtectedRoute>
                <MainLayout />
              </ProtectedRoute>
            }
          >
            {allroutes.map((data, i) => (
              <Route
                key={i}
                exact
                path={`${data.url}`}
                element={data.component}
              />
            ))}
          </Route>
        </Route>
      </Routes>
      <ScrollToTop />
    </Fragment>
  );
};

function MainLayout() {
  const { sidebariconHover } = useContext(ThemeContext);
  const [activeEvent, setActiveEvent] = useState(false);
  return (
    <>
      <div
        className={`show  ${sidebariconHover ? "iconhover-toggle" : ""}`}
        id="main-wrapper"
      >
        <Nav onClick={() => setActiveEvent(!activeEvent)} />
        <EventSidebar activeEvent={activeEvent} />
        <div
          className="content-body"
          style={{ minHeight: window.screen.height - 45 }}
        >
          <div className="container-fluid">
            <Outlet />
          </div>
        </div>
        <Footer />
      </div>
    </>
  );
}
function MainLayout2() {
  const [activeEvent, setActiveEvent] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1401) {
        setIsMobile(true);
      } else {
        setIsMobile(false);
      }
    };
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, []);
  return (
    <>
      <div id="main-wrapper" className={`show `}>
        <Nav onClick={() => setActiveEvent(true)} />
        <EventSidebar activeEvent={activeEvent} isMobile={isMobile} />
        <div className={`content-body ${activeEvent ? "rightside-event" : ""}`}>
          <div className={`container-fluid`}>
            <Outlet />
          </div>
        </div>
        <Footer />
      </div>
    </>
  );
}
export default Markup;
