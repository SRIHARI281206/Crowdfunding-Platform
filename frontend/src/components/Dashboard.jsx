import { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { fetchCampaigns, cancelCampaign } from '../services/api';
import './Dashboard.css'; 

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const handleCancel = async (e, id) => {
    e.preventDefault();
    if (!window.confirm('Are you sure you want to cancel this campaign request?')) return;
    try {
      await cancelCampaign(id);
      // Reload campaigns
      const data = await fetchCampaigns();
      setCampaigns(data.filter(c => c.creatorName === user));
    } catch (err) {
      alert(err.message);
    }
  };

  useEffect(() => {
    const loadMyCampaigns = async () => {
      try {
        const data = await fetchCampaigns();
        const myCampaigns = data.filter(c => c.creatorName === user);
        setCampaigns(myCampaigns);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    if (user) loadMyCampaigns();
  }, [user]);

  if (loading) return (
    <div className="dashboard-loading">
      <div className="spinner"></div>
      <p>Loading your dashboard...</p>
    </div>
  );
  if (error) return <div className="error-text">Error: {error}</div>;

  const totalRaised = campaigns.reduce((sum, c) => sum + parseFloat(c.currentAmount || 0), 0);
  const activeCampaigns = campaigns.filter(c => c.status === 'ACTIVE').length;
  const completedCampaigns = campaigns.filter(c => c.status === 'COMPLETED').length;

  return (
    <div className="dashboard-container">
      <div className="dashboard-header fade-in">
        <div className="header-content">
          <h1 className="gradient-text">Welcome back, {user}!</h1>
          <p>Track your impact and manage your active fundraising campaigns.</p>
        </div>
        <Link to="/create-campaign" className="btn btn-primary bounce-on-hover">
          + Launch New Campaign
        </Link>
      </div>

      <div className="stats-row slide-up">
        <div className="stat-card glass-panel">
          <h3>Total Funds Raised</h3>
          <p className="stat-value text-accent">₹{totalRaised.toLocaleString()}</p>
        </div>
        <div className="stat-card glass-panel">
          <h3>Active Campaigns</h3>
          <p className="stat-value">{activeCampaigns}</p>
        </div>
        <div className="stat-card glass-panel">
          <h3>Successfully Completed</h3>
          <p className="stat-value">{completedCampaigns}</p>
        </div>
      </div>

      <div className="campaigns-section slide-up-delayed">
        <h2>Your Campaigns</h2>
        
        {campaigns.length === 0 ? (
          <div className="empty-state-interactive glass-panel">
            <div className="empty-icon">🚀</div>
            <h3>You haven't launched any campaigns yet</h3>
            <p>Ready to make a difference? Start your first fundraising journey today.</p>
            <Link to="/create-campaign" className="btn btn-primary btn-lg pulse-hover">
              Start a Campaign Now
            </Link>
          </div>
        ) : (
          <div className="dashboard-grid">
            {campaigns.map(campaign => {
              const progress = campaign.goalAmount > 0 
                ? Math.min(100, Math.round((campaign.currentAmount / campaign.goalAmount) * 100))
                : 0;

              return (
                <Link to={`/campaigns/${campaign.id}`} key={campaign.id} className="interactive-card" style={campaign.status === 'REJECTED' ? {borderColor: 'var(--danger)'} : {}}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                    <h3 style={{ margin: 0, fontSize: '1.25rem' }}>{campaign.title}</h3>
                    <span className={`badge badge-${campaign.status.toLowerCase()}`}>{campaign.status}</span>
                  </div>
                  
                  <p className="text-secondary" style={{ marginBottom: '1rem', flex: 1 }}>{campaign.description.substring(0, 80)}...</p>
                  
                  {campaign.adminFeedback && (
                    <div style={{ padding: '0.75rem', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '0.5rem', marginBottom: '1rem', borderLeft: '4px solid var(--danger)'}}>
                      <strong style={{color: 'var(--danger)', fontSize: '0.85rem', display: 'block', marginBottom: '0.25rem'}}>Admin Rejection Reason</strong>
                      <span style={{fontSize: '0.9rem', color: 'var(--text-primary)'}}>{campaign.adminFeedback}</span>
                    </div>
                  )}

                  <div className="progress-container">
                    <div 
                      className="progress-bar animated-fill" 
                      style={{ width: `${progress}%` }}
                    ></div>
                  </div>
                  
                  <div className="progress-stats">
                    <span>₹{campaign.currentAmount.toLocaleString()} raised</span>
                    <span>{progress}%</span>
                  </div>
                  
                  {campaign.status === 'PENDING' && (
                    <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'flex-end', position: 'relative', zIndex: 10 }}>
                      <button onClick={(e) => handleCancel(e, campaign.id)} className="btn" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', background: 'var(--warning)', color: 'white' }}>Cancel Request</button>
                    </div>
                  )}

                  <div className="card-overlay" style={{ pointerEvents: 'none' }}>
                    <span>Manage Campaign &rarr;</span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
