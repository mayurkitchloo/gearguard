import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { equipmentAPI, maintenanceRequestAPI } from '../services/api';
import { FiTool, FiAlertCircle, FiCheckCircle, FiClock } from 'react-icons/fi';
import './Dashboard.css';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalEquipment: 0,
    openRequests: 0,
    inProgressRequests: 0,
    completedRequests: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);

      const [equipmentRes, requestsRes] = await Promise.all([
        equipmentAPI.getAll(),
        maintenanceRequestAPI.getAll()
      ]);

      const equipment = equipmentRes.data.data.equipment || [];
      const requests = requestsRes.data.data.requests || [];

      setStats({
        totalEquipment: equipment.length,
        openRequests: requests.filter(r => r.status === 'NEW').length,
        inProgressRequests: requests.filter(r => r.status === 'IN_PROGRESS').length,
        completedRequests: requests.filter(r => r.status === 'REPAIRED').length
      });
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="dashboard">
      <h1>Dashboard</h1>
      <p className="dashboard-subtitle">Welcome to GearGuard Maintenance Tracker</p>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon equipment">
            <FiTool />
          </div>
          <div className="stat-content">
            <h3>{stats.totalEquipment}</h3>
            <p>Total Equipment</p>
            <Link to="/equipment" className="stat-link">View All →</Link>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon new">
            <FiAlertCircle />
          </div>
          <div className="stat-content">
            <h3>{stats.openRequests}</h3>
            <p>New Requests</p>
            <Link to="/kanban" className="stat-link">View Board →</Link>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon progress">
            <FiClock />
          </div>
          <div className="stat-content">
            <h3>{stats.inProgressRequests}</h3>
            <p>In Progress</p>
            <Link to="/kanban" className="stat-link">View Board →</Link>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon completed">
            <FiCheckCircle />
          </div>
          <div className="stat-content">
            <h3>{stats.completedRequests}</h3>
            <p>Completed</p>
            <Link to="/kanban" className="stat-link">View Board →</Link>
          </div>
        </div>
      </div>

      <div className="quick-actions">
        <h2>Quick Actions</h2>
        <div className="actions-grid">
          <Link to="/equipment/new" className="action-card">
            <FiTool />
            <span>Add Equipment</span>
          </Link>
          <Link to="/kanban" className="action-card">
            <FiAlertCircle />
            <span>View Kanban Board</span>
          </Link>
          <Link to="/calendar" className="action-card">
            <FiClock />
            <span>View Calendar</span>
          </Link>
          <Link to="/teams" className="action-card">
            <FiTool />
            <span>Manage Teams</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

