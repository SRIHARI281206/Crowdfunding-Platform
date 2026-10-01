import { useState, useEffect } from 'react';
import { fetchCampaigns, approveCampaign, rejectCampaign, deleteCampaign } from '../services/api';
import './Dashboard.css';

const AdminDashboard = () => {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [rejectingId, setRejectingId] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  const quickReplies = [
    "Not genuine",
    "Doesn't feel real",
    "Inappropriate content",
    "Violates terms of service",
    "Goal amount is unrealistic"
  ];

  useEffect(() => {
    loadAllCampaigns();
  }, []);

  const loadAllCampaigns = async () => {
    try {
      setLoading(true);
      const data = await fetchCampaigns();
      setCampaigns(data);
    } catch (err) {
      setError(err.message || 'Failed to load campaigns');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id) => {
    try {
      await approveCampaign(id);
      loadAllCampaigns();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleRejectSubmit = async () => {
    if (!rejectReason.trim()) return alert("Reason is required");
    try {
      await rejectCampaign(rejectingId, rejectReason);
      setRejectingId(null);
      setRejectReason('');
      loadAllCampaigns();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to PERMANENTLY delete this campaign? It will be wiped from the database.")) return;
    try {
      await deleteCampaign(id);
      setCampaigns(campaigns.filter(c => c.id !== id));
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <div className="dashboard-loading"><div className="spinner"></div><p>Loading Admin Panel...</p></div>;

  return (
    <div className="dashboard-container fade-in">
      <div className="dashboard-header">
        <div className="header-content">
          <h1 className="gradient-text">Admin Panel</h1>
          <p>Global Campaign Management</p>
        </div>
      </div>

      {error && <div className="error-text" style={{ marginBottom: '1rem', padding: '1rem', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '0.5rem' }}>{error}</div>}

      <div className="campaigns-section slide-up">
        <h2>All Platform Campaigns</h2>
        {campaigns.length === 0 ? (
          <div className="empty-state-interactive glass-panel">
            <h3>No Campaigns Found</h3>
          </div>
        ) : (
          <div className="dashboard-grid">
            {campaigns.map(campaign => (
              <div key={campaign.id} className="interactive-card" style={campaign.status === 'PENDING' ? {borderColor: 'var(--warning)'} : {}}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                  <h3 style={{ margin: 0, fontSize: '1.25rem' }}>{campaign.title}</h3>
                  <span className={`badge badge-${campaign.status.toLowerCase()}`}>{campaign.status}</span>
                </div>
                
                <p className="text-secondary" style={{ marginBottom: '1rem' }}>{campaign.category} | By: {campaign.creatorName}</p>
                {campaign.adminFeedback && (
                  <div style={{ padding: '0.75rem', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '0.5rem', marginBottom: '1rem', borderLeft: '4px solid var(--danger)'}}>
                    <strong style={{color: 'var(--danger)', fontSize: '0.85rem', display: 'block', marginBottom: '0.25rem'}}>Admin Feedback</strong>
                    <span style={{fontSize: '0.9rem'}}>{campaign.adminFeedback}</span>
                  </div>
                )}
                
                {rejectingId === campaign.id ? (
                  <div style={{ marginTop: 'auto', background: 'var(--bg-secondary)', padding: '1rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)' }}>
                    <p style={{ margin: '0 0 0.5rem 0', fontWeight: 'bold' }}>Reason for Rejection:</p>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                      {quickReplies.map(reply => (
                        <button key={reply} onClick={() => setRejectReason(reply)} className="badge" style={{ cursor: 'pointer', border: '1px solid var(--border-color)', background: rejectReason === reply ? 'var(--accent-primary)' : 'transparent', color: rejectReason === reply ? 'white' : 'var(--text-primary)' }}>
                          {reply}
                        </button>
                      ))}
                    </div>
                    <input 
                      type="text" 
                      className="form-input" 
                      placeholder="Or type custom reason..." 
                      value={rejectReason} 
                      onChange={e => setRejectReason(e.target.value)} 
                      style={{ marginBottom: '0.5rem' }}
                    />
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button onClick={handleRejectSubmit} className="btn" style={{ flex: 1, background: 'var(--danger)', color: 'white', padding: '0.5rem' }}>Submit Rejection</button>
                      <button onClick={() => {setRejectingId(null); setRejectReason('');}} className="btn" style={{ flex: 1, padding: '0.5rem' }}>Cancel</button>
                    </div>
                  </div>
                ) : (
                  <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto', flexWrap: 'wrap' }}>
                    <button onClick={() => window.open(`/campaigns/${campaign.id}`, '_blank')} className="btn btn-primary" style={{ padding: '0.5rem', fontSize: '0.8rem', flex: 1 }}>View</button>
                    {campaign.status === 'PENDING' && (
                      <button onClick={() => handleApprove(campaign.id)} className="btn" style={{ padding: '0.5rem', fontSize: '0.8rem', flex: 1, background: 'var(--success)', color: 'white' }}>Approve</button>
                    )}
                    {campaign.status === 'PENDING' && (
                      <button onClick={() => setRejectingId(campaign.id)} className="btn" style={{ padding: '0.5rem', fontSize: '0.8rem', flex: 1, background: 'var(--warning)', color: 'white' }}>Reject</button>
                    )}
                    <button onClick={() => handleDelete(campaign.id)} className="btn" style={{ padding: '0.5rem', fontSize: '0.8rem', background: 'var(--danger)', color: 'white' }}>Erase</button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
