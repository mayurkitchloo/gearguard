import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { equipmentAPI } from '../services/api';
import { FiPlus, FiSearch, FiEdit, FiTrash2, FiEye } from 'react-icons/fi';
import './EquipmentList.css';

const EquipmentList = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [equipment, setEquipment] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchEquipment();
  }, []);

  const fetchEquipment = async () => {
    try {
      setLoading(true);
      const params = searchTerm ? { search: searchTerm } : {};
      const response = await equipmentAPI.getAll(params);
      setEquipment(response.data.data.equipment || []);
      setError('');
    } catch (err) {
      setError('Failed to load equipment');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchEquipment();
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm]);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete "${name}"?`)) {
      return;
    }

    try {
      await equipmentAPI.delete(id);
      fetchEquipment();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete equipment');
    }
  };

  const canManage = ['admin', 'manager'].includes(user?.role);

  if (loading) {
    return <div className="loading">Loading equipment...</div>;
  }

  return (
    <div className="equipment-list">
      <div className="page-header">
        <div className="header-content">
          <h2>Equipment Management</h2>
          {canManage && (
            <Link to="/equipment/new" className="btn-primary">
              <FiPlus /> Add Equipment
            </Link>
          )}
        </div>

        <div className="search-bar">
          <FiSearch />
          <input
            type="text"
            placeholder="Search by name, serial number, or location..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {error && <div className="error-banner">{error}</div>}

      {equipment.length === 0 ? (
        <div className="empty-state">
          <p>No equipment found. {canManage && 'Add your first equipment to get started!'}</p>
        </div>
      ) : (
        <div className="equipment-grid">
          {equipment.map((item) => (
            <div key={item.id} className="equipment-card">
              <div className="card-header">
                <h3>{item.name}</h3>
                {item.isScrapped && <span className="scrapped-badge">Scrapped</span>}
              </div>

              <div className="card-body">
                <div className="info-row">
                  <span className="label">Serial Number:</span>
                  <span className="value">{item.serialNumber}</span>
                </div>
                {item.department && (
                  <div className="info-row">
                    <span className="label">Department:</span>
                    <span className="value">{item.department}</span>
                  </div>
                )}
                {item.location && (
                  <div className="info-row">
                    <span className="label">Location:</span>
                    <span className="value">{item.location}</span>
                  </div>
                )}
                {item.maintenanceTeam && (
                  <div className="info-row">
                    <span className="label">Team:</span>
                    <span className="value">{item.maintenanceTeam.teamName}</span>
                  </div>
                )}
              </div>

              <div className="card-actions">
                <Link
                  to={`/equipment/${item.id}`}
                  className="btn-icon"
                  title="View Details"
                >
                  <FiEye />
                </Link>
                {canManage && (
                  <>
                    <Link
                      to={`/equipment/${item.id}/edit`}
                      className="btn-icon"
                      title="Edit"
                    >
                      <FiEdit />
                    </Link>
                    <button
                      onClick={() => handleDelete(item.id, item.name)}
                      className="btn-icon danger"
                      title="Delete"
                    >
                      <FiTrash2 />
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default EquipmentList;

