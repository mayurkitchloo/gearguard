import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { teamAPI } from '../services/api';
import { FiPlus, FiEdit, FiTrash2, FiUserPlus, FiUserMinus } from 'react-icons/fi';
import './TeamManagement.css';

const TeamManagement = () => {
  const { user } = useAuth();
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [teamForm, setTeamForm] = useState({ teamName: '' });

  const canManage = ['admin', 'manager'].includes(user?.role);

  useEffect(() => {
    if (canManage) {
      fetchTeams();
    }
  }, [canManage]);

  const fetchTeams = async () => {
    try {
      setLoading(true);
      const response = await teamAPI.getAll();
      setTeams(response.data.data.teams || []);
      setError('');
    } catch (err) {
      setError('Failed to load teams');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTeam = async (e) => {
    e.preventDefault();
    try {
      await teamAPI.create(teamForm);
      setShowModal(false);
      setTeamForm({ teamName: '' });
      fetchTeams();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create team');
    }
  };

  const handleUpdateTeam = async (e) => {
    e.preventDefault();
    try {
      await teamAPI.update(selectedTeam.id, teamForm);
      setShowModal(false);
      setSelectedTeam(null);
      setTeamForm({ teamName: '' });
      fetchTeams();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update team');
    }
  };

  const handleDeleteTeam = async (id) => {
    if (!window.confirm('Are you sure you want to delete this team?')) {
      return;
    }

    try {
      await teamAPI.delete(id);
      fetchTeams();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete team');
    }
  };

  const handleAssignUser = async (teamId, userId) => {
    try {
      await teamAPI.assignUser(teamId, userId);
      fetchTeams();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to assign user');
    }
  };

  const handleRemoveUser = async (userId) => {
    try {
      await teamAPI.removeUser(userId);
      fetchTeams();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to remove user');
    }
  };

  const openEditModal = (team) => {
    setSelectedTeam(team);
    setTeamForm({ teamName: team.teamName });
    setShowModal(true);
  };

  const openCreateModal = () => {
    setSelectedTeam(null);
    setTeamForm({ teamName: '' });
    setShowModal(true);
  };

  if (!canManage) {
    return (
      <div className="error-banner">
        Access denied. Only managers and admins can manage teams.
      </div>
    );
  }

  if (loading) {
    return <div className="loading">Loading teams...</div>;
  }

  return (
    <div className="team-management">
      <div className="page-header">
        <h2>Team Management</h2>
        {canManage && (
          <button className="btn-primary" onClick={openCreateModal}>
            <FiPlus /> Create Team
          </button>
        )}
      </div>

      {error && <div className="error-banner">{error}</div>}

      {teams.length === 0 ? (
        <div className="empty-state">
          <p>No teams found. Create your first team to get started!</p>
        </div>
      ) : (
        <div className="teams-grid">
          {teams.map((team) => (
            <div key={team.id} className="team-card">
              <div className="team-header">
                <h3>{team.teamName}</h3>
                <div className="team-actions">
                  <button
                    className="btn-icon"
                    onClick={() => openEditModal(team)}
                    title="Edit Team"
                  >
                    <FiEdit />
                  </button>
                  <button
                    className="btn-icon danger"
                    onClick={() => handleDeleteTeam(team.id)}
                    title="Delete Team"
                  >
                    <FiTrash2 />
                  </button>
                </div>
              </div>

              <div className="team-members">
                <h4>Members ({team.members?.length || 0})</h4>
                {team.members && team.members.length > 0 ? (
                  <div className="members-list">
                    {team.members.map((member) => (
                      <div key={member.id} className="member-item">
                        <div className="member-info">
                          <div className="member-avatar">
                            {member.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="member-name">{member.name}</div>
                            <div className="member-role">{member.role}</div>
                          </div>
                        </div>
                        <button
                          className="btn-icon small"
                          onClick={() => handleRemoveUser(member.id)}
                          title="Remove from team"
                        >
                          <FiUserMinus />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="no-members">No members assigned</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{selectedTeam ? 'Edit Team' : 'Create Team'}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>
                ×
              </button>
            </div>
            <form
              onSubmit={selectedTeam ? handleUpdateTeam : handleCreateTeam}
              className="modal-form"
            >
              <div className="form-group">
                <label htmlFor="teamName">Team Name *</label>
                <input
                  type="text"
                  id="teamName"
                  value={teamForm.teamName}
                  onChange={(e) =>
                    setTeamForm({ ...teamForm, teamName: e.target.value })
                  }
                  required
                  placeholder="Enter team name"
                />
              </div>
              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {selectedTeam ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeamManagement;

