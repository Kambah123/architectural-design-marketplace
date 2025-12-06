import { BrowserRouter as Router, Routes, Route } from "react-router-dom"; // Ensure react-router-dom is referenced
import { AppLayout } from "./components/layout/AppLayout";
import Home from "./pages/Home";
import Marketplace from "./pages/Marketplace";
import Challenges from "./pages/Challenges";
import ChallengeDetail from "./pages/ChallengeDetail";
import Upload from "./pages/Upload";
import Profile from "./pages/Profile";
import DesignDetail from "./pages/DesignDetail";
import { ConvexAuthProvider } from "@convex-dev/auth/react";
import { ConvexReactClient } from "convex/react";

const convex = new ConvexReactClient(import.meta.env.VITE_CONVEX_URL as string);

function App() {
  return (
    <ConvexAuthProvider client={convex}>
      <Router>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/marketplace" element={<Marketplace />} />
            <Route path="/challenges" element={<Challenges />} />
            <Route path="/challenges/:id" element={<ChallengeDetail />} />
            <Route path="/upload" element={<Upload />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/design/:id" element={<DesignDetail />} />
          </Route>
        </Routes>
      </Router>
    </ConvexAuthProvider>
  );
}

export default App;
