import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { projectAPI } from '../services/api';
import Sidebar from '../components/layout/Sidebar';

const NewProject = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [projectId, setProjectId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [budget, setBudget] = useState('');
  const [status, setStatus] = useState('brouillon');
  const [files, setFiles] = useState([]); // fichiers nouveaux à uploader
  const [existingFiles, setExistingFiles] = useState([]); // fichiers déjà uploadés
  const [loading, setLoading] = useState(false);

  // Pré-remplir si modification
  useEffect(() => {
    if (location.state?.project) {
      const proj = location.state.project;
      setProjectId(proj.id);
      setTitle(proj.title || proj.titre || '');
      setDescription(proj.description || '');
      setStartDate(proj.start_date || '');
      setEndDate(proj.end_date || '');
      setBudget(proj.estimated_budget || '');
      setStatus(proj.status || proj.statut || 'brouillon');
      setExistingFiles(proj.files || []); // fichiers déjà uploadés
    }
  }, [location.state]);

  const handleFileChange = (e) => {
    setFiles(Array.from(e.target.files));
  };

  const handleDownload = (file) => {
    const link = document.createElement('a');
    link.href = `http://localhost:8000/storage/${file.file_path}`;
    link.download = file.original_name || file.file_name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDeleteFile = async (fileId) => {
    if (!window.confirm('Voulez-vous vraiment supprimer ce fichier ?')) return;

    try {
      await projectAPI.deleteFile(projectId, fileId); // à créer dans ton api.js
      setExistingFiles(prev => prev.filter(f => f.id !== fileId));
      alert('Fichier supprimé avec succès');
    } catch (err) {
      console.error(err);
      alert('Erreur lors de la suppression du fichier');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('start_date', startDate);
      formData.append('end_date', endDate);
      formData.append('estimated_budget', budget);
      formData.append('status', status);

      // ajouter les fichiers nouveaux
      files.forEach(file => formData.append('files[]', file));

      if (projectId) {
        await projectAPI.update(projectId, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        alert('Projet mis à jour avec succès');
      } else {
        await projectAPI.create(formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        alert('Projet créé avec succès');
      }

      navigate('/projects');
    } catch (err) {
      console.error(err);
      alert('Erreur lors de l\'enregistrement du projet');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="d-flex">
      <Sidebar />
      <div className="container-fluid py-4" style={{ marginLeft: '250px' }}>
        <h1 className="h3 fw-bold mb-4">{projectId ? 'Modifier le projet' : 'Nouveau projet'}</h1>
        <form onSubmit={handleSubmit} className="card shadow-sm p-4">

          <div className="mb-3">
            <label className="form-label fw-bold">Titre</label>
            <input type="text" className="form-control" value={title} onChange={e => setTitle(e.target.value)} required />
          </div>

          <div className="mb-3">
            <label className="form-label fw-bold">Description</label>
            <textarea className="form-control" rows="4" value={description} onChange={e => setDescription(e.target.value)} />
          </div>

          <div className="mb-3">
            <label className="form-label fw-bold">Date de début</label>
            <input type="date" className="form-control" value={startDate} onChange={e => setStartDate(e.target.value)} />
          </div>

          <div className="mb-3">
            <label className="form-label fw-bold">Date de fin</label>
            <input type="date" className="form-control" value={endDate} onChange={e => setEndDate(e.target.value)} />
          </div>

          <div className="mb-3">
            <label className="form-label fw-bold">Budget estimé (€)</label>
            <input type="number" className="form-control" value={budget} onChange={e => setBudget(e.target.value)} />
          </div>

          <div className="mb-3">
            <label className="form-label fw-bold">Statut</label>
            <select className="form-select" value={status} onChange={e => setStatus(e.target.value)}>
              <option value="brouillon">Brouillon</option>
              <option value="en_cours">En cours</option>
              <option value="termine">Terminé</option>
              <option value="annule">Annulé</option>
            </select>
          </div>

          {/* Upload fichiers nouveaux */}
          <div className="mb-3">
            <label className="form-label fw-bold">Ajouter des fichiers (image ou PDF)</label>
            <input type="file" multiple onChange={handleFileChange} className="form-control" />
          </div>

          {/* Fichiers existants */}
          {existingFiles.length > 0 && (
            <div className="mb-3">
              <label className="form-label fw-bold">Fichiers existants</label>
              <ul className="list-group">
                {existingFiles.map(file => (
                  <li key={file.id} className="list-group-item d-flex justify-content-between align-items-center">
                    {file.original_name || file.file_name}
                    <div>
                      <button type="button" className="btn btn-sm btn-outline-primary me-2" onClick={() => handleDownload(file)}>Télécharger</button>
                      <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => handleDeleteFile(file.id)}>Supprimer</button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="text-center mt-4">
            <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
              {loading ? 'Enregistrement...' : (projectId ? 'Mettre à jour' : 'Créer le projet')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NewProject;
