import React, { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import { maintenanceRequestAPI } from '../services/api';
import { format } from 'date-fns';
import './KanbanBoard.css';

const KanbanBoard = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const columns = [
    { id: 'NEW', title: 'New', color: '#3498db' },
    { id: 'IN_PROGRESS', title: 'In Progress', color: '#f39c12' },
    { id: 'REPAIRED', title: 'Repaired', color: '#27ae60' },
    { id: 'SCRAP', title: 'Scrap', color: '#e74c3c' }
  ];

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const response = await maintenanceRequestAPI.getAll();
      setRequests(response.data.data.requests || []);
      setError('');
    } catch (err) {
      setError('Failed to load maintenance requests');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const onDragEnd = async (result) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;

    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }

    const requestId = parseInt(draggableId);
    const newStatus = destination.droppableId;

    // Optimistic update
    const request = requests.find((r) => r.id === requestId);
    const updatedRequests = requests.map((r) =>
      r.id === requestId ? { ...r, status: newStatus } : r
    );
    setRequests(updatedRequests);

    try {
      // If moving to REPAIRED, prompt for duration
      let durationHours = null;
      if (newStatus === 'REPAIRED' && request.status !== 'REPAIRED') {
        const duration = prompt('Enter duration in hours:', '');
        if (duration === null) {
          // User cancelled, revert
          setRequests(requests);
          return;
        }
        durationHours = parseFloat(duration) || null;
      }

      await maintenanceRequestAPI.updateStatus(requestId, newStatus, durationHours);

      // Refresh to get updated data
      await fetchRequests();
    } catch (err) {
      // Revert on error
      setRequests(requests);
      setError('Failed to update request status');
      console.error(err);
    }
  };

  const getRequestsByStatus = (status) => {
    return requests
      .filter((req) => req.status === status)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  };

  const isOverdue = (request) => {
    if (!request.scheduledDate || request.status === 'REPAIRED' || request.status === 'SCRAP') {
      return false;
    }
    return new Date(request.scheduledDate) < new Date();
  };

  const getInitials = (name) => {
    return name
      ? name
          .split(' ')
          .map((n) => n[0])
          .join('')
          .toUpperCase()
          .slice(0, 2)
      : '?';
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="kanban-board">
      {error && <div className="error-banner">{error}</div>}

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="kanban-columns">
          {columns.map((column) => {
            const columnRequests = getRequestsByStatus(column.id);

            return (
              <div key={column.id} className="kanban-column">
                <div
                  className="column-header"
                  style={{ borderTopColor: column.color }}
                >
                  <h3>{column.title}</h3>
                  <span className="badge">{columnRequests.length}</span>
                </div>

                <Droppable droppableId={column.id}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={`column-content ${snapshot.isDraggingOver ? 'dragging-over' : ''}`}
                    >
                      {columnRequests.map((request, index) => (
                        <Draggable
                          key={request.id}
                          draggableId={request.id.toString()}
                          index={index}
                        >
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className={`request-card ${snapshot.isDragging ? 'dragging' : ''} ${isOverdue(request) ? 'overdue' : ''}`}
                            >
                              <div className="card-header">
                                <span className="request-type">{request.type}</span>
                                {isOverdue(request) && (
                                  <span className="overdue-badge">Overdue</span>
                                )}
                              </div>

                              <h4 className="request-subject">{request.subject}</h4>

                              <div className="card-info">
                                <div className="info-item">
                                  <strong>Equipment:</strong> {request.equipment?.name || 'N/A'}
                                </div>
                                {request.scheduledDate && (
                                  <div className="info-item">
                                    <strong>Scheduled:</strong>{' '}
                                    {format(new Date(request.scheduledDate), 'MMM dd, yyyy')}
                                  </div>
                                )}
                                {request.durationHours && (
                                  <div className="info-item">
                                    <strong>Duration:</strong> {request.durationHours}h
                                  </div>
                                )}
                              </div>

                              {request.assignedTechnician && (
                                <div className="card-footer">
                                  <div className="technician-avatar">
                                    {getInitials(request.assignedTechnician.name)}
                                  </div>
                                  <span className="technician-name">
                                    {request.assignedTechnician.name}
                                  </span>
                                </div>
                              )}

                              {!request.assignedTechnician && (
                                <div className="card-footer">
                                  <span className="unassigned">Unassigned</span>
                                </div>
                              )}
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </div>
            );
          })}
        </div>
      </DragDropContext>
    </div>
  );
};

export default KanbanBoard;

