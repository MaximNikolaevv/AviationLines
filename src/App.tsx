import Navigation from "./components/Navigation/Navigation.tsx";
import HomePage from "./components/Home/HomePage";
import { Routes, Route } from "react-router-dom";
import Register from "./components/Register/register.tsx";
import Login from "./components/Login/login.tsx";
import Logout from "./components/Logout/logout";
import { useEffect, useState } from "react";
import { UserContext } from "./context/context";
import Verify from "./components/Verification/verification.tsx";
import BrowseFlights from "./components/BrowseFlights/BrowseFlights.tsx";

function App() {
  // null means "not checked yet".
  const [isLogged, setIsLogged] = useState<boolean | null>(null);

  // On every page load ask the server whether the JWT cookie is still valid.
  useEffect(() => {
    fetch("/api/me")
      .then((response) => setIsLogged(response.ok))
      .catch(() => setIsLogged(false));
  }, []);

  // Wait for the answer, so the guest navigation does not flash.
  if (isLogged === null) {
    return <p>Loading...</p>;
  }

  return (
    <UserContext.Provider value={{ isLogged, setIsLogged }}>
      <div id="box">
        <Navigation />

        <main id="main-content">
          <Routes>
            <Route index path="/" element={<HomePage />}></Route>
            <Route path="/register" element={<Register />}></Route>
            <Route path="/login" element={<Login />}></Route>
            <Route path="/logout" element={<Logout />}></Route>
            <Route path="/verify" element={<Verify />}></Route>
            <Route path="/BrowseFlights" element={<BrowseFlights />}></Route>
          </Routes>
        </main>
      </div>
    </UserContext.Provider>
  );
}

export default App;
