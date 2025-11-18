import React, { useState, useEffect } from "react";
import Sidebar from "../components/layout/Sidebar";
import { quoteAPI, projectAPI, contactAPI, statsAPI } from "../services/api";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalQuotes: 0,
    acceptedQuotes: 0,
    pendingQuotes: 0,
    rejectedQuotes: 0,
    draftQuotes: 0,
    totalRevenue: 0,
    averageQuoteAmount: 0,
    totalProjects: 0,
    activeProjects: 0,
    completedProjects: 0,
    pendingProjects: 0,
    totalClients: 0,
    activeClients: 0,
    newClientsThisMonth: 0,
    totalContacts: 0,
    newContactsThisMonth: 0,
    convertedContacts: 0,
    conversionRate: 0,
    projectCompletionRate: 0
  });

  const [recentQuotes, setRecentQuotes] = useState([]);
  const [recentProjects, setRecentProjects] = useState([]);
  const [recentClients, setRecentClients] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      const [quotesResponse, projectsResponse, contactsResponse] = await Promise.all([
        quoteAPI.getAll(),
        projectAPI.getAll(),
        contactAPI.getAll()
      ]);

      const allQuotes = quotesResponse.data?.data || quotesResponse.data || [];
      const allProjects = projectsResponse.data?.data || projectsResponse.data || [];
      const allContacts = contactsResponse.data?.data || contactsResponse.data || [];
      const allClients = allContacts;

      calculateAllStats(allQuotes, allProjects, allClients, allContacts);

      setRecentQuotes(allQuotes.slice(0, 5));
      setRecentProjects(allProjects.slice(0, 5));
      setRecentClients(allClients.slice(0, 5));
    } catch (error) {
      console.error('Erreur chargement dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateAllStats = (quotes, projects, clients, contacts) => {
    const totalQuotes = quotes.length;
    const acceptedQuotes = quotes.filter(q => ['accepted','accepté','validé'].includes((q.statut?.toLowerCase() || q.status?.toLowerCase()) || '')).length;
    const pendingQuotes = quotes.filter(q => ['pending','en_attente','en attente','sent','envoyé'].includes((q.statut?.toLowerCase() || q.status?.toLowerCase()) || '')).length;
    const rejectedQuotes = quotes.filter(q => ['rejected','refusé','rejeté'].includes((q.statut?.toLowerCase() || q.status?.toLowerCase()) || '')).length;
    const draftQuotes = quotes.filter(q => ['draft','brouillon'].includes((q.statut?.toLowerCase() || q.status?.toLowerCase()) || '')).length;

    const totalRevenue = quotes.reduce((sum, q) => sum + (q.total_amount || q.montant_total || q.montant || 0), 0);
    const averageQuoteAmount = totalQuotes > 0 ? totalRevenue / totalQuotes : 0;

    const totalProjects = projects.length;
    const completedProjects = projects.filter(p => ['completed','terminé','finished','done'].includes((p.statut?.toLowerCase() || p.status?.toLowerCase()) || '')).length;

    const conversionRate = totalQuotes > 0 ? (acceptedQuotes / totalQuotes) * 100 : 0;
    const projectCompletionRate = totalProjects > 0 ? (completedProjects / totalProjects) * 100 : 0;

    setStats(prev => ({
      ...prev,
      totalQuotes, acceptedQuotes, pendingQuotes, rejectedQuotes, draftQuotes,
      totalRevenue, averageQuoteAmount,
      totalProjects, completedProjects,
      conversionRate: Math.round(conversionRate),
      projectCompletionRate: Math.round(projectCompletionRate)
    }));
  };

  if (loading) {
    return (
      <div className="d-flex">
        <Sidebar />
        <div className="container-fluid py-4" style={{ marginLeft:'250px', flex:1 }}>
          <div className="d-flex justify-content-center align-items-center" style={{height:'50vh'}}>
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Chargement...</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="d-flex">
      <Sidebar />
      <div className="container-fluid py-4" style={{ marginLeft:'250px', flex:1 }}>
        <h1 className="h3 fw-bold mb-4">Tableau de bord</h1>

        {/* Cartes statistiques */}
        <div className="row mb-4">
          <div className="col-md-3">
            <div className="card p-3">
              <h6>Total devis</h6>
              <h3>{stats.totalQuotes ?? 0}</h3>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card p-3">
              <h6>Devis acceptés</h6>
              <h3>{stats.acceptedQuotes ?? 0}</h3>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card p-3">
              <h6>Revenu total (€)</h6>
              <h3>{(stats.totalRevenue ?? 0).toLocaleString()}</h3>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card p-3">
              <h6>Taux de conversion (%)</h6>
              <h3>{stats.conversionRate ?? 0}%</h3>
            </div>
          </div>
        </div>

        {/* Graphiques */}
        <div className="row">
          <div className="col-md-6 mb-4">
            <div className="card p-3">
              <h6>Évolution des devis (6 mois)</h6>
              <Line data={{ labels: ['Jan','Fév','Mar','Avr','Mai','Juin'], datasets:[{label:'Devis', data:[5,10,7,8,12,9], borderColor:'blue', backgroundColor:'rgba(0,0,255,0.2)', fill:true}]}} />
            </div>
          </div>
          <div className="col-md-6 mb-4">
            <div className="card p-3">
              <h6>Projets terminés vs en cours</h6>
              <Doughnut data={{ labels:['Terminés','En cours'], datasets:[{data:[stats.completedProjects ?? 0, stats.totalProjects - stats.completedProjects ?? 0], backgroundColor:['green','orange']}]}} />
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
