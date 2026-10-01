import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { fetchCampaigns } from '../services/api';

import './CampaignList.css';

const CampaignList = () => {
  const [campaigns, setCampaigns] = useState([]);
  const location = useLocation();
  const [successMsg, setSuccessMsg] = useState(location.state?.successMessage || '');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadCampaigns();
    if (successMsg) {
      const timer = setTimeout(() => {
        setSuccessMsg('');
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [successMsg]);

  const loadCampaigns = async () => {
    try {
      setLoading(true);
      const data = await fetchCampaigns();
      setCampaigns(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const filteredCampaigns = campaigns.filter(c => {
    if (searchQuery && !c.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    if (categoryFilter !== 'ALL' && c.category !== categoryFilter) return false;
    if (statusFilter !== 'ALL' && c.status !== statusFilter) return false;
    return true;
  });

  const getStatusBadgeClass = (status) => {
    if (status === 'ACTIVE') return 'badge badge-active';
    if (status === 'COMPLETED') return 'badge badge-completed';
    return 'badge badge-expired';
  };

  const calculateProgress = (current, goal) => {
    if (!goal || goal <= 0) return 0;
    const progress = (current / goal) * 100;
    return progress > 100 ? 100 : progress;
  };

  if (loading) return <div className="loading-state">Loading campaigns...</div>;
  if (error) return <div className="error-state">Error: {error}</div>;

  return (
    <div className="campaign-list-page">
      <div className="page-header">
        {successMsg && <div className="form-alert success-alert" style={{ background: 'rgba(46, 204, 113, 0.2)', color: '#2ecc71', padding: '1rem', borderRadius: '0.5rem', marginBottom: '1rem', border: '1px solid rgba(46, 204, 113, 0.4)' }}>{successMsg}</div>}
        <h1>Discover Campaigns</h1>
        <div className="filters">
          <input 
            type="text" 
            className="form-input search-input" 
            placeholder="Search campaigns..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <select 
            className="form-input" 
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="ALL">All Categories</option>
            <option value="Medical">Medical</option>
            <option value="Education">Education</option>
            <option value="Environment">Environment</option>
            <option value="Technology">Technology</option>
            <option value="Arts">Arts</option>
            <option value="Animals">Animals</option>
            <option value="Community">Community</option>
          </select>
          <select 
            className="form-input" 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="COMPLETED">Completed</option>
            <option value="EXPIRED">Expired</option>
          </select>
        </div>
      </div>

      {filteredCampaigns.length === 0 ? (
        <div className="empty-state glass-panel">No campaigns found matching your criteria.</div>
      ) : (
        <div className="campaign-grid">
          {filteredCampaigns.map(campaign => (
            <Link to={`/campaigns/${campaign.id}`} key={campaign.id} className="card campaign-card-link">
              <div className="card-header">
                <h3>{campaign.title}</h3>
                <span className={getStatusBadgeClass(campaign.status)}>{campaign.status}</span>
              </div>
              <p className="description-preview">{campaign.description}</p>
              
              <div className="meta-info">
                <span className="meta-item">{campaign.category}</span>
                <span className="meta-item">{new Date(campaign.deadline).toLocaleDateString()}</span>
              </div>

              <div className="funding-stats">
                <div className="stats-text">
                  <span className="current-amount">₹{campaign.currentAmount.toLocaleString()}</span>
                  <span className="goal-amount">raised of ₹{campaign.goalAmount.toLocaleString()}</span>
                </div>
                <div className="progress-container">
                  <div 
                    className="progress-bar" 
                    style={{ width: `${calculateProgress(campaign.currentAmount, campaign.goalAmount)}%` }}
                  ></div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default CampaignList;
