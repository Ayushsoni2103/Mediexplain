import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import UploadReport from "./pages/UploadReport.jsx";
import Auth from "./pages/Auth.jsx";

function App() {
  return (
    <div className="app">
      <Navbar />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<UploadReport />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="*" element={<UploadReport />} />
        </Routes>
      </main>
      <footer className="footer">
        MediExplain &middot; Final Year Project
      </footer>
    </div>
  );
}

export default App;
