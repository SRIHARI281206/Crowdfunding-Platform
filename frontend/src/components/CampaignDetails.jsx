import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { fetchCampaignById } from '../services/api';
import DonationForm from './DonationForm';

import './CampaignDetails.css';

const CampaignDetails = () => {
  const { id } = useParams();
  const [campaign, setCampaign] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadCampaign();
  }, [id]);

  const loadCampaign = async () => {
    try {
      setLoading(true);
      const data = await fetchCampaignById(id);
      setCampaign(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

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

  if (loading) return <div className="loading-state">Loading campaign details...</div>;
  if (error) return <div className="error-state">Error: {error}</div>;
  if (!campaign) return <div className="error-state">Campaign not found</div>;

  return (
    <div className="campaign-details-page fade-in" style={{ animation: 'fadeIn 0.5s ease-out' }}>
      <Link to="/campaigns" className="back-link">
        &larr; Back to Campaigns
      </Link>

      <div className="details-grid">
        <div className="main-col">
          <div className="glass-panel">
            <div className="header-row">
              <span className={getStatusBadgeClass(campaign.status)}>{campaign.status}</span>
              <span className="meta-item">{campaign.category}</span>
            </div>
            
            <div className="title-container" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
              <h1 className="campaign-title" style={{ margin: 0 }}>{campaign.title}</h1>
              <div className="verified-badge" style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', cursor: 'help' }}>
                <span className="verified-icon" style={{ fontSize: '1.5rem' }}>🛡️</span>
                <div className="verified-tooltip" style={{
                  visibility: 'hidden',
                  width: '250px',
                  backgroundColor: 'var(--bg-glass)',
                  backdropFilter: 'blur(10px)',
                  color: 'var(--text-primary)',
                  textAlign: 'center',
                  borderRadius: '8px',
                  padding: '1rem',
                  position: 'absolute',
                  zIndex: 1,
                  bottom: '125%',
                  left: '50%',
                  marginLeft: '-125px',
                  boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
                  border: '1px solid rgba(46, 204, 113, 0.4)',
                  opacity: 0,
                  transition: 'opacity 0.3s'
                }}>
                  <strong>✓ Campaign Verified</strong><br/>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>This campaign has been manually verified by our Trust & Safety team. Your donation is fully secure.</span>
                </div>
              </div>
            </div>
            
            <div className="creator-info">

              <div>
                <p className="creator-name">Created by <strong>{campaign.creatorName}</strong></p>
                <p className="created-date">on {new Date(campaign.createdAt).toLocaleDateString()}</p>
              </div>
            </div>

            <div className="description-full">
              {campaign.description}
            </div>
          </div>

          <div className="glass-panel donations-section">
            <h2>Recent Donations ({campaign.donations?.length || 0})</h2>
            {campaign.donations && campaign.donations.length > 0 ? (
              <div className="donations-list">
                {campaign.donations.map(donation => (
                  <div key={donation.id} className="donation-item card">
                    <div className="donation-header">
                      <span className="donor-name">{donation.donorName}</span>
                      <span className="donation-amount">₹{donation.amount.toLocaleString()}</span>
                    </div>
                    {donation.message && <p className="donation-message">"{donation.message}"</p>}
                    <span className="donation-date">
                      {new Date(donation.donatedAt).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="no-donations">No donations yet. Be the first!</p>
            )}
          </div>
        </div>

        <div className="sidebar-col">
          <div className="glass-panel funding-panel">
            <div className="funding-stats-large">
              <div className="current-raised">
                ₹{campaign.currentAmount.toLocaleString()}
                <span className="currency">INR</span>
              </div>
              <div className="goal-text">raised of ₹{campaign.goalAmount.toLocaleString()} goal</div>
              
              <div className="progress-container">
                <div 
                  className="progress-bar" 
                  style={{ width: `${calculateProgress(campaign.currentAmount, campaign.goalAmount)}%` }}
                ></div>
              </div>
              
              <div className="deadline-info">

                <span>Deadline: {new Date(campaign.deadline).toLocaleDateString()}</span>
              </div>
            </div>

            {campaign.status === 'ACTIVE' ? (
              <div className="donation-form-wrapper">
                <h3>Make a Donation</h3>
                <DonationForm campaignId={campaign.id} maxAmount={campaign.goalAmount - campaign.currentAmount} onDonationSuccess={loadCampaign} />
              </div>
            ) : campaign.status === 'PENDING' ? (
              <div className="campaign-ended-msg" style={{ background: 'var(--warning)', color: 'white', borderColor: 'var(--warning)' }}>
                This campaign is pending for admin approval.
              </div>
            ) : (
              <div className="campaign-ended-msg">
                This campaign is {campaign.status.toLowerCase()} and no longer accepting donations.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CampaignDetails;
