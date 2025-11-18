import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";

const Landing = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showPopup, setShowPopup] = useState(false);

  useEffect(() => {
    setIsAuthenticated(!!localStorage.getItem("token"));
  }, []);

  return (
    <div>
      {/* NAVBAR */}
      <nav className="navbar navbar-light bg-light px-3">
        <Link to="/" className="navbar-brand">DevisPro</Link>
        <div>
          <a href="#features" className="me-3">Fonctionnalités</a>
          <a href="#how-it-works" className="me-3">Comment ça marche</a>
          <button onClick={() => setShowPopup(true)} className="btn btn-link">
            Contact
          </button>

          {!isAuthenticated ? (
            <>
              <Link to="/login" className="btn btn-outline-primary ms-3">Connexion</Link>
              <Link to="/register" className="btn btn-primary ms-2">S'inscrire</Link>
            </>
          ) : (
            <Link to="/dashboard" className="btn btn-primary ms-3">Dashboard</Link>
          )}
        </div>
      </nav>

      {/* HERO */}
      <div className="text-center p-5 bg-light">
        <h1>Générez vos devis en quelques minutes</h1>
        <p>Notre IA analyse vos projets et génère des devis professionnels.</p>

        {isAuthenticated ? (
          <Link to="/login" className="btn btn-primary">Essayer maintenant</Link>
        ) : (
          <Link to="/register" className="btn btn-primary">Commencer</Link>
        )}

        <button
          className="btn btn-outline-secondary ms-3"
          onClick={() => setShowPopup(true)}
        >
          Nous contacter
        </button>
      </div>

      {/* FEATURES */}
      <section id="features" className="p-5">
        <h2 className="text-center mb-4">Fonctionnalités</h2>
        <div className="row text-center">
          <SimpleCard title="Upload" desc="Importez vos documents pour analyse." />
          <SimpleCard title="IA" desc="Analyse automatique du contenu." />
          <SimpleCard title="Export" desc="Téléchargez vos devis en Excel." />
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="p-5 bg-light">
        <h2 className="text-center mb-4">Comment ça marche</h2>
        <div className="row text-center">
          <SimpleCard title="1. Upload" desc="Envoyez vos documents." />
          <SimpleCard title="2. Analyse" desc="L’IA comprend votre projet." />
          <SimpleCard title="3. Devis" desc="Votre devis est prêt." />
        </div>
      </section>

      {/* Popup Contact */}
      {showPopup && <ContactPopup onClose={() => setShowPopup(false)} />}
    </div>
  );
};

// Simple card component
const SimpleCard = ({ title, desc }) => (
  <div className="col-md-4 mb-3">
    <div className="border p-3 rounded bg-white">
      <h5>{title}</h5>
      <p>{desc}</p>
    </div>
  </div>
);

// Contact popup COMPLET
const ContactPopup = ({ onClose }) => {
  const [email, setEmail] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [file, setFile] = useState(null);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append("email", email);
    formData.append("description", description);
    formData.append("date", date);
    if (file) formData.append("file", file);

    try {
      await fetch("http://localhost:8000/api/projectvisiteur", {
        method: "POST",
        body: formData,
      });

      setSent(true);

      setTimeout(() => {
        onClose();
      }, 2000);
    } catch (error) {
      console.error("Erreur:", error);
      alert("Impossible d'envoyer la demande");
    }
  };

  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center bg-dark bg-opacity-50"
      style={{ zIndex: 9999 }}
    >
      <div className="bg-white p-4 rounded shadow" style={{ width: "430px" }}>
        <h4 className="mb-3">Demande de projet</h4>

        {sent ? (
          <p className="text-success text-center fs-5">
            ✔ Demande envoyée avec succès !
          </p>
        ) : (
          <form onSubmit={handleSubmit}>
            
            {/* Email */}
            <label className="form-label">Votre email</label>
            <input
              type="email"
              className="form-control mb-2"
              placeholder="ex: johary@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            {/* Description */}
            <label className="form-label">Description du projet</label>
            <textarea
              className="form-control mb-2"
              placeholder="Décrivez votre projet..."
              rows="3"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />

            {/* Date */}
            <label className="form-label">Date souhaitée</label>
            <input
              type="date"
              className="form-control mb-3"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />

            {/* Fichier */}
            <label className="form-label">Fichier (image ou PDF)</label>
            <input
              type="file"
              className="form-control mb-3"
              accept="image/*,application/pdf"
              onChange={(e) => setFile(e.target.files[0])}
            />

            <button className="btn btn-primary w-100">Envoyer la demande</button>
          </form>
        )}

        <button
          onClick={onClose}
          className="btn btn-link mt-3 w-100 text-danger"
        >
          Fermer
        </button>
      </div>
    </div>
  );
};

export default Landing;
