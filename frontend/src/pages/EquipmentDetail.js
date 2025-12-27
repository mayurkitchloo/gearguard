import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { equipmentAPI, maintenanceRequestAPI } from '../services/api';
import { format } from 'date-fns';
import { FiEdit, FiTool, FiArrowLeft } from 'react-icons/fi';
import MaintenanceRequestModal from '../components/MaintenanceRequestModal';
import './EquipmentDetail.css';

const EquipmentDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [equipment, setEquipment] = useState(null);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showRequestModal, setShowRequestModal] = useState(false);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await equipmentAPI.getById(id);
      setEquipment(response.data.data.equipment);
      setRequests(response.data.data.maintenanceRequests || []);
      setError('');
    } catch (err) {
      setError('Failed to load equipment details');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRequestCreated = () => {
    fetchData();
    setShowRequestModal(false);
  };

  const openRequests = requests.filter(
    (req) => !['REPAIRED', 'SCRAP'].includes(req.status)
  );

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (!equipment) {
    return <div className="error-banner">Equipment not found</div>;
  }

  return (
    <div className="equipment-detail">
      <Link to="/equipment" className="back-link">
        <FiArrowLeft /> Back to Equipment
      </Link>

      <div className="detail-header">
        <div>
          <h1>{equipment.name}</h1>
          {equipment.isScrapped && (
            <span className="scrapped-badge">Scrapped</span>
          )}
        </div>
        {['admin', 'manager'].includes(user?.role) && (
          <Link to={`/equipment/${id}/edit`} className="btn-primary">
            <FiEdit /> Edit Equipment
          </Link>
        )}
      </div>

      {error && <div className="error-banner">{error}</div>}

      <div className="detail-content">
        <div className="detail-card">
          <h2>Equipment Information</h2>
          <div className="info-grid">
            <div className="info-item">
              <span className="label">Serial Number</span>
              <span className="value">{equipment.serialNumber}</span>
            </div>
            {equipment.department && (
              <div className="info-item">
                <span className="label">Department</span>
                <span className="value">{equipment.department}</span>
              </div>
            )}
            {equipment.location && (
              <div className="info-item">
                <span className="label">Location</span>
                <span className="value">{equipment.location}</span>
              </div>
            )}
            {equipment.assignedEmployee && (
              <div className="info-item">
                <span className="label">Assigned Employee</span>
                <span className="value">{equipment.assignedEmployee}</span>
              </div>
            )}
            {equipment.purchaseDate && (
              <div className="info-item">
                <span className="label">Purchase Date</span>
                <span className="value">
                  {format(new Date(equipment.purchaseDate), 'MMM dd, yyyy')}
                </span>
              </div>
            )}
            {equipment.warrantyExpiry && (
              <div className="info-item">
                <span className="label">Warranty Expiry</span>
                <span className="value">
                  {format(new Date(equipment.warrantyExpiry), 'MMM dd, yyyy')}
                </span>
              </div>
            )}
            {equipment.maintenanceTeam && (
              <div className="info-item">
                <span className="label">Maintenance Team</span>
                <span className="value">
                  {equipment.maintenanceTeam.teamName}
                </span>
              </div>
            )}
            {equipment.defaultTechnician && (
              <div className="info-item">
                <span className="label">Default Technician</span>
                <span className="value">
                  {equipment.defaultTechnician.name}
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="detail-card">
          <div className="card-header-actions">
            <h2>Maintenance History</h2>
            <button
              className="btn-secondary"
              onClick={() => setShowRequestModal(true)}
            >
              <FiTool /> Create Request
            </button>
          </div>

          {openRequests.length > 0 && (
            <div className="open-requests-badge">
              {openRequests.length} open request(s)
            </div>
          )}

          {requests.length === 0 ? (
            <div className="empty-state">
              <p>No maintenance requests yet.</p>
            </div>
          ) : (
            <div className="requests-list">
              {requests.map((request) => (
                <div key={request.id} className="request-item">
                  <div className="request-header">
                    <span className="request-subject">{request.subject}</span>
                    <span className={`status-badge status-${request.status.toLowerCase()}`}>
                      {request.status.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="request-details">
                    <span className="request-type">{request.type}</span>
                    {request.assignedTechnician && (
                      <span>Assigned to: {request.assignedTechnician.name}</span>
                    )}
                    {request.scheduledDate && (
                      <span>
                        Scheduled: {format(new Date(request.scheduledDate), 'MMM dd, yyyy')}
                      </span>
                    )}
                    {request.durationHours && (
                      <span>Duration: {request.durationHours}h</span>
                    )}
                  </div>
                  <div className="request-date">
                    Created: {format(new Date(request.createdAt), 'MMM dd, yyyy HH:mm')}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {showRequestModal && (
        <MaintenanceRequestModal
          equipmentId={parseInt(id)}
          onClose={() => setShowRequestModal(false)}
          onSuccess={handleRequestCreated}
        />
      )}
    </div>
  );
};

export default EquipmentDetail;

