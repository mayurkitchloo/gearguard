import React, { useState, useEffect } from 'react';
import { maintenanceRequestAPI, equipmentAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './MaintenanceRequestModal.css';

const MaintenanceRequestModal = ({ equipmentId, onClose, onSuccess }) => {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    subject: '',
    type: 'CORRECTIVE',
    equipmentId: equipmentId || '',
    scheduledDate: ''
  });

  const [equipment, setEquipment] = useState([]);
  const [autoFillData, setAutoFillData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchEquipment();
    if (equipmentId) {
      fetchAutoFill(equipmentId);
    }
  }, [equipmentId]);

  const fetchEquipment = async () => {
    try {
      const response = await equipmentAPI.getAll();
      setEquipment(response.data.data.equipment || []);
    } catch (err) {
      console.error('Failed to fetch equipment:', err);
    }
  };

  const fetchAutoFill = async (eqId) => {
    try {
      const response = await maintenanceRequestAPI.autoFillFromEquipment(eqId);
      setAutoFillData(response.data.data);
    } catch (err) {
      console.error('Failed to auto-fill:', err);
    }
  };

  const handleEquipmentChange = (e) => {
    const eqId = parseInt(e.target.value);
    setFormData({ ...formData, equipmentId: eqId });
    if (eqId) {
      fetchAutoFill(eqId);
    } else {
      setAutoFillData(null);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.equipmentId) {
      setError('Please select equipment');
      return;
    }

    if (formData.type === 'PREVENTIVE' && !formData.scheduledDate) {
      setError('Scheduled date is required for preventive maintenance');
      return;
    }

    setLoading(true);

    try {
      await maintenanceRequestAPI.create({
        ...formData,
        equipmentId: parseInt(formData.equipmentId)
      });
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create request');
    } finally {
      setLoading(false);
    }
  };

  const canCreatePreventive = ['admin', 'manager'].includes(user?.role);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Create Maintenance Request</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        {error && <div className="error-banner">{error}</div>}

        {autoFillData && (
          <div className="auto-fill-info">
            <p>
              <strong>Team:</strong> {autoFillData.equipment.maintenanceTeam?.teamName || 'Not assigned'}
            </p>
            {autoFillData.equipment.defaultTechnician && (
              <p>
                <strong>Default Technician:</strong> {autoFillData.equipment.defaultTechnician.name}
              </p>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label htmlFor="equipmentId">Equipment *</label>
            <select
              id="equipmentId"
              name="equipmentId"
              value={formData.equipmentId}
              onChange={handleEquipmentChange}
              required
              disabled={!!equipmentId}
            >
              <option value="">Select Equipment</option>
              {equipment.map((eq) => (
                <option key={eq.id} value={eq.id}>
                  {eq.name} ({eq.serialNumber})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="subject">Subject *</label>
            <input
              type="text"
              id="subject"
              name="subject"
              value={formData.subject}
              onChange={handleChange}
              required
              placeholder="Brief description of the maintenance request"
            />
          </div>

          <div className="form-group">
            <label htmlFor="type">Type *</label>
            <select
              id="type"
              name="type"
              value={formData.type}
              onChange={handleChange}
              required
              disabled={!canCreatePreventive && formData.type === 'PREVENTIVE'}
            >
              <option value="CORRECTIVE">Corrective (Breakdown)</option>
              {canCreatePreventive && (
                <option value="PREVENTIVE">Preventive (Routine)</option>
              )}
            </select>
            {!canCreatePreventive && (
              <small className="form-hint">
                Only managers and admins can create preventive requests
              </small>
            )}
          </div>

          {formData.type === 'PREVENTIVE' && (
            <div className="form-group">
              <label htmlFor="scheduledDate">Scheduled Date *</label>
              <input
                type="date"
                id="scheduledDate"
                name="scheduledDate"
                value={formData.scheduledDate}
                onChange={handleChange}
                required
                min={new Date().toISOString().split('T')[0]}
              />
            </div>
          )}

          <div className="modal-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Creating...' : 'Create Request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MaintenanceRequestModal;

