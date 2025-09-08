import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import SignIn from "./pages/AuthPages/SignIn";
import NotFound from "./pages/OtherPage/NotFound";
import Home from "./pages/Dashboard/Home";
import UserProfiles from "./pages/UserProfiles";
import Calendar from "./pages/Calendar";
import Blank from "./pages/Blank";
import FormElements from "./pages/Forms/FormElements";
import BasicTables from "./pages/Tables/BasicTables";
import Alerts from "./pages/UiElements/Alerts";
import Avatars from "./pages/UiElements/Avatars";
import Badges from "./pages/UiElements/Badges";
import Buttons from "./pages/UiElements/Buttons";
import Images from "./pages/UiElements/Images";
import Videos from "./pages/UiElements/Videos";
import LineChart from "./pages/Charts/LineChart";
import BarChart from "./pages/Charts/BarChart";
import AppLayout from "./layout/AppLayout";
import { ScrollToTop } from "./components/common/ScrollToTop";

// Komponente zajedničkih funkcionalnosti (common dashboard)
import Patients from "./pages/Patients";
import Appointments from "./pages/Appointments";
import Doctors from "./pages/Doctors";
import PatientProfile from "./pages/PatientProfile";
import OdontogramPage from "./pages/OdontogramPage";
import NewTreatment from "./pages/NewTreatment";

// Komponente isključivo za administratore
import Invoices from "./pages/Invoices";
import Inventories from "./pages/Inventory";
import EquipmentMaintenance from "./pages/EquipmentMaintenance";
import Reports from "./pages/Reports";

// Import generičke ProtectedRoute komponente
import ProtectedRoute from "./components/ProtectedRoute";

export default function App() {
  return (
    <Router>
      <ScrollToTop />
      <Routes>
        {/* Rute dostupne svima (gostima) */}
        <Route path="/signin" element={<SignIn />} />

        {/* Common rute – dostupne Administratoru, Doctor-u i Tehnicar-u */}
        <Route
          element={
            <ProtectedRoute
              allowedRoles={["Administrator", "Doctor", "Tehnicar"]}
            >
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Home />} />
          <Route path="/dashboard" element={<Home />} />
          <Route path="/profile" element={<UserProfiles />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/blank" element={<Blank />} />
          <Route path="/form-elements" element={<FormElements />} />
          <Route path="/basic-tables" element={<BasicTables />} />
          <Route path="/alerts" element={<Alerts />} />
          <Route path="/avatars" element={<Avatars />} />
          <Route path="/badge" element={<Badges />} />
          <Route path="/buttons" element={<Buttons />} />
          <Route path="/images" element={<Images />} />
          <Route path="/videos" element={<Videos />} />
          <Route path="/line-chart" element={<LineChart />} />
          <Route path="/bar-chart" element={<BarChart />} />

          {/* Funkcionalnosti koje svi ulogovani korisnici vide */}
          <Route path="/patients" element={<Patients />} />
          <Route path="/patients/:id" element={<PatientProfile />} />
          <Route path="/odontogram" element={<OdontogramPage />} />
          <Route
            path="/patients/:id/new-treatment"
            element={<NewTreatment />}
          />
          <Route path="/appointments" element={<Appointments />} />
          <Route path="/doctors" element={<Doctors />} />
        </Route>

        {/* Admin-only rute – dostupne samo korisnicima sa ulogom "Administrator" */}
        <Route
          element={
            <ProtectedRoute allowedRoles={["Administrator"]}>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/invoices" element={<Invoices />} />
          <Route path="/inventories" element={<Inventories />} />
          <Route
            path="/equipmentmaintenance"
            element={<EquipmentMaintenance />}
          />
          <Route path="/reports" element={<Reports />} />
        </Route>

        {/* Fallback – stranica za nepostojeće rute */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
}
