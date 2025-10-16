import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext.tsx";
import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import theme from "./theme";
import PrivateRoute from "./components/common/PrivateRoute.tsx";
import LoginPage from "./pages/LoginPage.tsx";
import RegisterUser from "./pages/RegisterUser.tsx";
import MainLayout from "./components/layout/MainLayout.tsx";
import ClientsPage from "./pages/ClientsPage.tsx";
import ApartmentsPage from "./pages/ApartmentsPage.tsx";
import ReservationsPage from "./pages/ReservationsPage.tsx";
import SalesPage from "./pages/SalesPage.tsx";

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterUser />} />
            <Route element={<PrivateRoute />}>
              <Route element={<MainLayout />}>
                <Route path="/" element={<ClientsPage />} />
                <Route path="/clientes" element={<ClientsPage />} />
                <Route path="/apartamentos" element={<ApartmentsPage />} />
                <Route path="/reservas" element={<ReservationsPage />} />
                <Route path="/vendas" element={<SalesPage />} />
              </Route>
            </Route>
            <Route path="*" element={<div>404 - Página não encontrada</div>} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
export default App;
