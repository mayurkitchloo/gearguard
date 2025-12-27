import React, { useState, useEffect } from 'react';
import Calendar from 'react-calendar';
import { maintenanceRequestAPI } from '../services/api';
import { format, startOfMonth, endOfMonth } from 'date-fns';
import MaintenanceRequestModal from '../components/MaintenanceRequestModal';
import { FiPlus } from 'react-icons/fi';
import 'react-calendar/dist/Calendar.css';
import './CalendarView.css';

const CalendarView = () => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedRequests, setSelectedRequests] = useState([]);

  useEffect(() => {
    fetchPreventiveRequests();
  }, [selectedDate]);

  const fetchPreventiveRequests = async () => {
    try {
      setLoading(true);
      const startDate = format(startOfMonth(selectedDate), 'yyyy-MM-dd');
      const endDate = format(endOfMonth(selectedDate), 'yyyy-MM-dd');

      const response = await maintenanceRequestAPI.getPreventive(startDate, endDate);
      setRequests(response.data.data.requests || []);
      setError('');
    } catch (err) {
      setError('Failed to load preventive maintenance requests');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDateClick = (date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    const dayRequests = requests.filter(
      (req) => req.scheduledDate === dateStr
    );
    setSelectedRequests(dayRequests);
    setSelectedDate(date);
  };

  const tileContent = ({ date, view }) => {
    if (view === 'month') {
      const dateStr = format(date, 'yyyy-MM-dd');
      const dayRequests = requests.filter(
        (req) => req.scheduledDate === dateStr
      );

      if (dayRequests.length > 0) {
        const completed = dayRequests.filter((r) => r.status === 'REPAIRED').length;
        const total = dayRequests.length;

        return (
          <div className="calendar-markers">
            {dayRequests.some((r) => r.status === 'REPAIRED') && (
              <div className="marker completed" title={`${completed} completed`}>
                {completed}
              </div>
            )}
            {dayRequests.some((r) => r.status !== 'REPAIRED') && (
              <div className="marker pending" title={`${total - completed} pending`}>
                {total - completed}
              </div>
            )}
          </div>
        );
      }
    }
    return null;
  };

  const tileClassName = ({ date, view }) => {
    if (view === 'month') {
      const dateStr = format(date, 'yyyy-MM-dd');
      const dayRequests = requests.filter(
        (req) => req.scheduledDate === dateStr
      );

      if (dayRequests.length > 0) {
        const hasOverdue = dayRequests.some(
          (req) => req.status !== 'REPAIRED' && new Date(req.scheduledDate) < new Date()
        );
        if (hasOverdue) return 'overdue-day';
      }
    }
    return null;
  };

  const handleRequestCreated = () => {
    fetchPreventiveRequests();
    setShowModal(false);
  };

  if (loading) {
    return <div className="loading">Loading calendar...</div>;
  }

  return (
    <div className="calendar-view">
      <div className="calendar-header">
        <h2>Preventive Maintenance Calendar</h2>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          <FiPlus /> Schedule Maintenance
        </button>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <div className="calendar-container">
        <div className="calendar-wrapper">
          <Calendar
            onChange={handleDateClick}
            value={selectedDate}
            tileContent={tileContent}
            tileClassName={tileClassName}
            className="maintenance-calendar"
          />
        </div>

        <div className="calendar-sidebar">
          <div className="selected-date-info">
            <h3>{format(selectedDate, 'MMMM dd, yyyy')}</h3>
            {selectedRequests.length === 0 ? (
              <p className="no-events">No scheduled maintenance on this date</p>
            ) : (
              <div className="events-list">
                {selectedRequests.map((request) => (
                  <div key={request.id} className="event-card">
                    <div className="event-header">
                      <span className="event-subject">{request.subject}</span>
                      <span className={`status-badge status-${request.status.toLowerCase()}`}>
                        {request.status.replace('_', ' ')}
                      </span>
                    </div>
                    <div className="event-details">
                      <p>
                        <strong>Equipment:</strong> {request.equipment?.name || 'N/A'}
                      </p>
                      {request.assignedTechnician && (
                        <p>
                          <strong>Technician:</strong> {request.assignedTechnician.name}
                        </p>
                      )}
                      {request.durationHours && (
                        <p>
                          <strong>Duration:</strong> {request.durationHours}h
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="calendar-legend">
            <h4>Legend</h4>
            <div className="legend-item">
              <div className="marker pending"></div>
              <span>Pending</span>
            </div>
            <div className="legend-item">
              <div className="marker completed"></div>
              <span>Completed</span>
            </div>
            <div className="legend-item">
              <div className="marker overdue"></div>
              <span>Overdue</span>
            </div>
          </div>
        </div>
      </div>

      {showModal && (
        <MaintenanceRequestModal
          onClose={() => setShowModal(false)}
          onSuccess={handleRequestCreated}
        />
      )}
    </div>
  );
};

export default CalendarView;

