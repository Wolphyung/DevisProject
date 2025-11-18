import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { projectAPI } from '../services/api';
import Sidebar from '../components/layout/Sidebar';

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [filteredProjects, setFilteredProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentUser, setCurrentUser] = useState(null);
  const [error, setError] = useState(null);

  const navigate = useNavigate();

  // Récupérer l'utilisateur connecté
  useEffect(() => {
    const userData = localStorage.getItem('auth_user');
    if (userData) setCurrentUser(JSON.parse(userData));
  }, []);

  useEffect(() => {
    if (currentUser) fetchProjects();
  }, [currentUser]);

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const response = await projectAPI.getAll();
      const data = response.data.data || response.data;
      const userProjects = data.filter(p => p.user_id === currentUser.id);
      setProjects(userProjects);
      setFilteredProjects(userProjects);
    } catch (err) {
      console.error(err);
      setError('Erreur lors du chargement des projets');
    } finally {
      setLoading(false);
    }
  };

  // Filtrer les projets selon recherche et statut
  useEffect(() => {
    if (!projects.length) return;
    const filtered = projects.filter(project => {
      const matchesSearch =
        project.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        project.description?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || project.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
    setFilteredProjects(filtered);
  }, [searchTerm, statusFilter, projects]);

  // Actions
  const handleAddProject = () => navigate('/projects/new');

  const handleEditProject = (project) => navigate('/projects/new', { state: { project } });

  const handleDeleteProject = async (id) => {
    if (!window.confirm('Voulez-vous vraiment supprimer ce projet ?')) return;
    try {
      await projectAPI.delete(id);
      setProjects(prev => prev.filter(p => p.id !== id));
      setFilteredProjects(prev => prev.filter(p => p.id !== id));
      alert('Projet supprimé avec succès');
    } catch (err) {
      console.error(err);
      alert('Erreur lors de la suppression');
    }
  };

  const handleNewQuote = (project) => navigate('/quotes/new', { state: { project } });

  const handleDownloadFile = (filePath, fileName) => {
    const link = document.createElement('a');
    link.href = `http://localhost:8000/storage/${filePath}`;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatDate = (date) => date ? new Date(date).toLocaleDateString('fr-FR') : 'Non définie';

  const formatProjectStatus = (status) => {
    if (!status) return 'Non défini';
    const map = {
      'brouillon': 'Brouillon',
      'draft': 'Brouillon',
      'en_cours': 'En cours',
      'in_progress': 'En cours',
      'termine': 'Terminé',
      'completed': 'Terminé',
      'annule': 'Annulé',
      'cancelled': 'Annulé'
    };
    return map[status.toLowerCase()] || status;
  };

  if (loading) return (
    <div className="d-flex">
      <Sidebar />
      <div className="container-fluid py-4" style={{ marginLeft: '250px', flex: 1 }}>
        <div className="d-flex justify-content-center align-items-center" style={{ height: '50vh' }}>
          <div className="spinner-border text-primary" role="status"></div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="d-flex">
      <Sidebar />
      <div className="container-fluid py-4" style={{ marginLeft: '250px', flex: 1 }}>
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h1 className="h3 fw-bold">Mes Projets</h1>
          <button className="btn btn-primary" onClick={handleAddProject}>+ Nouveau projet</button>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        <div className="mb-3 d-flex gap-2">
          <input type="text" className="form-control" placeholder="Rechercher..." 
                 value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
          <select className="form-select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="all">Tous les statuts</option>
            <option value="brouillon">Brouillon</option>
            <option value="en_cours">En cours</option>
            <option value="termine">Terminé</option>
            <option value="annule">Annulé</option>
          </select>
        </div>

        <div className="card">
          <div className="card-body p-0">
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead className="table-light">
                  <tr>
                    <th>ID</th>
                    <th>Titre</th>
                    <th>Description</th>
                    <th>Statut</th>
                    <th>Date début</th>
                    <th>Date fin</th>
                    <th>Budget</th>
                    <th>Fichiers</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProjects.length === 0 ? (
                    <tr><td colSpan="9" className="text-center py-4">Aucun projet trouvé</td></tr>
                  ) : filteredProjects.map(project => (
                    <tr key={project.id}>
                      <td>#{project.id}</td>
                      <td>{project.title || 'Sans titre'}</td>
                      <td>{project.description?.substring(0, 50) || 'Aucune description'}</td>
                      <td>{formatProjectStatus(project.status)}</td>
                      <td>{formatDate(project.start_date)}</td>
                      <td>{formatDate(project.end_date)}</td>
                      <td>{project.estimated_budget ? `${parseFloat(project.estimated_budget).toLocaleString()} €` : 'Non défini'}</td>
                      <td>
                        {project.files?.length > 0 ? (
                          project.files.map((f, idx) => (
                            <div key={idx} className="d-flex align-items-center mb-1">
                              <span className="me-2">{f.file_name}</span>
                              <button 
                                className="btn btn-sm btn-outline-primary"
                                onClick={() => handleDownloadFile(f.file_path, f.file_name)}>
                                Télécharger
                              </button>
                            </div>
                          ))
                        ) : 'Aucun fichier'}
                      </td>
                      <td>
                        <button className="btn btn-sm btn-outline-primary me-1" onClick={() => handleEditProject(project)}>
                          <i className="fas fa-edit"></i>
                        </button>
                        <button className="btn btn-sm btn-outline-danger me-1" onClick={() => handleDeleteProject(project.id)}>
                          <i className="fas fa-trash"></i>
                        </button>
                        <button className="btn btn-sm btn-outline-success" onClick={() => handleNewQuote(project)}>
                          <i className="fas fa-file-invoice"></i>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Projects;
