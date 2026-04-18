/**
 * Root application component for the SafeHer frontend.
 * It wires together routing and shared application context providers.
 */
import { BrowserRouter } from "react-router-dom";
import AppRoutes from "./routes/AppRoutes";
import { AuthProvider } from "./context/AuthContext";
import { SOSProvider } from "./context/SOSContext";
import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SOSProvider>
          <AppRoutes />
        </SOSProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
