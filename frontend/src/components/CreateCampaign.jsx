import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { createCampaign } from '../services/api';
import './CreateCampaign.css';

const CreateCampaign = () => {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    goalAmount: '',
    creatorName: '',
    category: 'Medical',
    deadline: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const categories = ['Medical', 'Education', 'Environment', 'Technology', 'Arts', 'Animals', 'Community'];

  const handleChange = (e) => {
    let value = e.target.value;
    if (e.target.name === 'goalAmount') {
      const maxLimit = 99999999;
      if (parseFloat(value) > maxLimit) {
        value = maxLimit.toString();
      }
    }
    setFormData({
      ...formData,
      [e.target.name]: value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (parseFloat(formData.goalAmount) < 100) {
      setError('Goal amount must be at least ₹100');
      return;
    }

    const selectedDeadline = new Date(formData.deadline);
    if (selectedDeadline <= new Date()) {
      setError('Deadline must be a future date');
      return;
    }

    const MAX_GOAL = 99999999;
    let finalGoalAmount = parseFloat(formData.goalAmount);
    if (finalGoalAmount > MAX_GOAL) {
      finalGoalAmount = MAX_GOAL;
    }

    try {
      setSubmitting(true);
      const newCampaign = await createCampaign({
        ...formData,
        creatorName: user,
        goalAmount: finalGoalAmount
      });
      const msg = newCampaign.status === 'PENDING' 
        ? 'Campaign submitted! It is currently waiting in queue for admin approval.' 
        : 'Campaign created successfully!';
      navigate('/campaigns', { state: { successMessage: msg } });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Set min date for deadline input to tomorrow
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().split('T')[0];

  return (
    <div className="create-campaign-page">
      <div className="form-container glass-panel">
        <h1>Start a Campaign</h1>
        <p className="subtitle">Raise funds for your cause in just a few steps.</p>

        {error && <div className="form-alert error-alert">{error}</div>}

        <form onSubmit={handleSubmit} className="create-form">
          <div className="form-group">
            <label className="form-label" htmlFor="title">Campaign Title</label>
            <input
              type="text"
              id="title"
              name="title"
              className="form-input"
              value={formData.title}
              onChange={handleChange}
              required
              minLength="5"
              maxLength="100"
              placeholder="Help us build a new school..."
            />
          </div>

          <div className="form-row">
            <div className="form-group half-width">
              <label className="form-label" htmlFor="goalAmount">Funding Goal (₹)</label>
              <input
                type="number"
                id="goalAmount"
                name="goalAmount"
                className="form-input"
                min="100"
                max="99999999"
                step="1"
                value={formData.goalAmount}
                onChange={handleChange}
                required
                placeholder="5000"
              />
            </div>
            <div className="form-group half-width">
              <label className="form-label" htmlFor="category">Category</label>
              <select
                id="category"
                name="category"
                className="form-input"
                value={formData.category}
                onChange={handleChange}
                required
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="deadline">Campaign Deadline</label>
            <input
              type="date"
              id="deadline"
              name="deadline"
              className="form-input"
              min={minDate}
              value={formData.deadline}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="description">Campaign Description</label>
            <textarea
              id="description"
              name="description"
              className="form-input"
              value={formData.description}
              onChange={handleChange}
              required
              minLength="20"
              maxLength="1000"
              rows="6"
              placeholder="Tell your story and explain why you need the funds..."
            ></textarea>
          </div>

          <button 
            type="submit" 
            className="btn btn-primary submit-btn"
            disabled={submitting}
          >
            {submitting ? 'Creating Campaign...' : 'Launch Campaign'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateCampaign;
