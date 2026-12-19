import { useEffect, useState } from "react";
import "./Navigation.css";
import { Link } from "react-router-dom";
import { useUserContext } from "../../context/context";

export default function Navigation() {
  const [time, setTime] = useState(new Date());
  const { isLogged } = useUserContext();

  useEffect(() => {
    // useEffect se izpulnqva sled render-a!

    const intervalId = setInterval(() => {
      setTime(new Date()); // pri vsqka promqna na SetTime UI se zarejda otnovo s novite promeni
    }, 1000);

    return () => clearInterval(intervalId);
  }, []);

  return (
    <nav className="nav">
      <div className="nav-left">
        <Link className="nav-logo" to="/">
          PlanesOnLive🔴
        </Link>

        <span className="clock">{time.toLocaleTimeString()}</span>
      </div>

      <div className="nav-right">
        <span className="welcome"></span>

        {isLogged ? (
          <>
            <Link to="/logout" className="btn-logout">
              Logout
            </Link>
            <Link to="/BrowseFlights" className="btn-Flights">
              Browse Flights
            </Link>
            <Link to="/PriceOfferPrediction" className="btn-PriceOfferPrediction">
              Price Offer Prediction
            </Link>
          </>
        ) : (
          <>
            <Link to="/login" className="btn-login">
              Login
            </Link>

            <Link to="/register" className="btn-register">
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
