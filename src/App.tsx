import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "./hooks/useTheme";
import { ToastProvider } from "./hooks/useToast";
import { Navbar } from "./components/Navbar";
import { Footer } from "./components/Footer";
import { Home } from "./pages/Home";
import { FindOrganizations } from "./pages/FindOrganizations";
import { OrgDetails } from "./pages/OrgDetails";
import { CommunityImpact } from "./pages/CommunityImpact";

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <BrowserRouter>
          <div className="flex min-h-screen flex-col">
            <Navbar />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/find" element={<FindOrganizations />} />
                <Route path="/organizations/:id" element={<OrgDetails />} />
                <Route path="/impact" element={<CommunityImpact />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </BrowserRouter>
      </ToastProvider>
    </ThemeProvider>
  );
}
