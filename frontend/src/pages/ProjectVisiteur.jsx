import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import Sidebar from "../components/layout/Sidebar";

const ProjectVisiteur = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const response = await api.get('/project-visiteurs');
      setProjects(response.data);
    } catch (error) {
      console.error('Error fetching projects:', error);
      alert('Erreur lors du chargement des projets visiteurs.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = (project) => {
    if (!project.file_path) return;
    const link = document.createElement('a');
    link.href = `http://localhost:8000/storage/${project.file_path}`;
    link.download = project.file_path.split('/').pop();
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDelete = async (projectId) => {
    if (!window.confirm('Voulez-vous vraiment supprimer ce projet ?')) return;

    try {
      await api.delete(`/project-visiteurs/${projectId}`);
      setProjects(projects.filter(p => p.id !== projectId));
      alert('Projet supprimé avec succès.');
    } catch (error) {
      console.error('Erreur suppression projet:', error);
      alert('Erreur lors de la suppression du projet.');
    }
  };

  const handleNewQuote = (project) => {
    // Redirection vers NewQuote en passant le projet dans le state
    navigate('/quotes/new', { state: { project } });
  };

  const filteredProjects = projects.filter(project => {
    return project.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
           project.description?.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const formatDate = (dateString) => dateString ? new Date(dateString).toLocaleDateString('fr-FR') : 'Non définie';

  if (loading) {
    return (
      <div className="d-flex">
        <Sidebar />
        <div className="container-fluid py-4" style={{ marginLeft: '250px', flex: 1 }}>
          <div className="d-flex justify-content-center align-items-center" style={{ height: '50vh' }}>
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="d-flex">
      <Sidebar />
      <div className="container-fluid py-4" style={{ marginLeft: '250px', flex: 1 }}>
        <h1 className="h3 fw-bold mb-4">Projets Visiteurs</h1>

        <div className="mb-3 d-flex gap-2">
          <input
            type="text"
            className="form-control"
            placeholder="Rechercher par email ou description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {filteredProjects.length === 0 ? (
          <p>Aucun projet trouvé</p>
        ) : (
          <table className="table table-bordered table-hover">
            <thead className="table-light">
              <tr>
                <th>Email</th>
                <th>Description</th>
                <th>Date souhaitée</th>
                <th>Date création</th>
                <th>Fichier</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProjects.map(project => (
                <tr key={project.id}>
                  <td>{project.email}</td>
                  <td>{project.description || 'Aucune'}</td>
                  <td>{formatDate(project.date_souhaitee)}</td>
                  <td>{formatDate(project.created_at)}</td> {/* Date de création ajoutée */}
                  <td>
                    {project.file_path ? (
                      <button className="btn btn-sm btn-outline-primary" onClick={() => handleDownload(project)}>
                        {project.file_path.split('/').pop()}
                      </button>
                    ) : 'Aucun'}
                  </td>
                  <td className="d-flex gap-2">
                    <button className="btn btn-sm btn-success" onClick={() => handleNewQuote(project)}>
                      Faire le devis
                    </button>
                    <button className="btn btn-sm btn-danger" onClick={() => handleDelete(project.id)}>
                      Supprimer
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default ProjectVisiteur;
