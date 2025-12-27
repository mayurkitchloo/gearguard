import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { equipmentAPI, teamAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './EquipmentForm.css';

const EquipmentForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isEdit = !!id;

  const [formData, setFormData] = useState({
    name: '',
    serialNumber: '',
    department: '',
    assignedEmployee: '',
    purchaseDate: '',
    warrantyExpiry: '',
    location: '',
    maintenanceTeamId: '',
    defaultTechnicianId: '',
    isScrapped: false
  });

  const [teams, setTeams] = useState([]);
  const [technicians, setTechnicians] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!['admin', 'manager'].includes(user?.role)) {
      navigate('/equipment');
      return;
    }

    fetchTeams();

    if (isEdit) {
      fetchEquipment();
    }
  }, [id, user]);

  useEffect(() => {
    if (formData.maintenanceTeamId) {
      fetchTechnicians(formData.maintenanceTeamId);
    } else {
      setTechnicians([]);
    }
  }, [formData.maintenanceTeamId]);

  const fetchTeams = async () => {
    try {
      const response = await teamAPI.getAll();
      setTeams(response.data.data.teams || []);
    } catch (err) {
      console.error('Failed to fetch teams:', err);
    }
  };

  const fetchEquipment = async () => {
    try {
      setLoading(true);
      const response = await equipmentAPI.getById(id);
      const eq = response.data.data.equipment;
      setFormData({
        name: eq.name || '',
        serialNumber: eq.serialNumber || '',
        department: eq.department || '',
        assignedEmployee: eq.assignedEmployee || '',
        purchaseDate: eq.purchaseDate || '',
        warrantyExpiry: eq.warrantyExpiry || '',
        location: eq.location || '',
        maintenanceTeamId: eq.maintenanceTeamId || '',
        defaultTechnicianId: eq.defaultTechnicianId || '',
        isScrapped: eq.isScrapped || false
      });

      if (eq.maintenanceTeamId) {
        fetchTechnicians(eq.maintenanceTeamId);
      }
    } catch (err) {
      setError('Failed to load equipment');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchTechnicians = async (teamId) => {
    try {
      const response = await teamAPI.getById(teamId);
      const team = response.data.data.team;
      const techs = team.members?.filter(m => m.role === 'technician') || [];
      setTechnicians(techs);
    } catch (err) {
      console.error('Failed to fetch technicians:', err);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const submitData = { ...formData };
      if (!submitData.maintenanceTeamId) delete submitData.maintenanceTeamId;
      if (!submitData.defaultTechnicianId) delete submitData.defaultTechnicianId;

      if (isEdit) {
        await equipmentAPI.update(id, submitData);
      } else {
        await equipmentAPI.create(submitData);
      }

      navigate('/equipment');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save equipment');
    } finally {
      setLoading(false);
    }
  };

  if (loading && isEdit) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="equipment-form">
      <h1>{isEdit ? 'Edit Equipment' : 'Add New Equipment'}</h1>

      {error && <div className="error-banner">{error}</div>}

      <form onSubmit={handleSubmit} className="form">
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="name">Equipment Name *</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="serialNumber">Serial Number *</label>
            <input
              type="text"
              id="serialNumber"
              name="serialNumber"
              value={formData.serialNumber}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="department">Department</label>
            <input
              type="text"
              id="department"
              name="department"
              value={formData.department}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="location">Location</label>
            <input
              type="text"
              id="location"
              name="location"
              value={formData.location}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="assignedEmployee">Assigned Employee</label>
            <input
              type="text"
              id="assignedEmployee"
              name="assignedEmployee"
              value={formData.assignedEmployee}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="maintenanceTeamId">Maintenance Team</label>
            <select
              id="maintenanceTeamId"
              name="maintenanceTeamId"
              value={formData.maintenanceTeamId}
              onChange={handleChange}
            >
              <option value="">Select Team</option>
              {teams.map((team) => (
                <option key={team.id} value={team.id}>
                  {team.teamName}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="defaultTechnicianId">Default Technician</label>
            <select
              id="defaultTechnicianId"
              name="defaultTechnicianId"
              value={formData.defaultTechnicianId}
              onChange={handleChange}
              disabled={!formData.maintenanceTeamId}
            >
              <option value="">Select Technician</option>
              {technicians.map((tech) => (
                <option key={tech.id} value={tech.id}>
                  {tech.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="purchaseDate">Purchase Date</label>
            <input
              type="date"
              id="purchaseDate"
              name="purchaseDate"
              value={formData.purchaseDate}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="warrantyExpiry">Warranty Expiry</label>
            <input
              type="date"
              id="warrantyExpiry"
              name="warrantyExpiry"
              value={formData.warrantyExpiry}
              onChange={handleChange}
            />
          </div>

          {isEdit && (
            <div className="form-group checkbox-group">
              <label>
                <input
                  type="checkbox"
                  name="isScrapped"
                  checked={formData.isScrapped}
                  onChange={handleChange}
                />
                Mark as Scrapped
              </label>
            </div>
          )}
        </div>

        <div className="form-actions">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => navigate('/equipment')}
          >
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Saving...' : isEdit ? 'Update Equipment' : 'Create Equipment'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EquipmentForm;

