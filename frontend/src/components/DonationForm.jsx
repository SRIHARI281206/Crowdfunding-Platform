import { useState } from 'react';
import { donateToCampaign } from '../services/api';

import './DonationForm.css';

const DonationForm = ({ campaignId, maxAmount, onDonationSuccess }) => {
  const [formData, setFormData] = useState({
    donorName: '',
    amount: '',
    message: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    const parsedAmount = parseInt(formData.amount, 10);
    
    if (parsedAmount <= 0) {
      setError('Donation amount must be greater than 0');
      return;
    }
    
    if (maxAmount && parsedAmount > maxAmount) {
      setError(`Donation amount cannot exceed the requested goal of ₹${maxAmount.toLocaleString()}`);
      return;
    }

    try {
      setSubmitting(true);
      await donateToCampaign(campaignId, {
        ...formData,
        amount: parseInt(formData.amount, 10)
      });
      setSuccess('Thank you for your generous donation!');
      setFormData({ donorName: '', amount: '', message: '' });
      if (onDonationSuccess) {
        onDonationSuccess();
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="donation-form" onSubmit={handleSubmit}>
      {error && <div className="form-alert error-alert">{error}</div>}
      {success && <div className="form-alert success-alert">{success}</div>}

      <div className="form-group">
        <label className="form-label" htmlFor="amount">Donation Amount (₹)</label>
        <div className="amount-input-wrapper">
          <span className="currency-symbol">₹</span>
          <input
            type="number"
            id="amount"
            name="amount"
            className="form-input amount-input"
            min="1"
            max={maxAmount}
            step="1"
            value={formData.amount}
            onChange={handleChange}
            required
            placeholder="500"
          />
        </div>
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="donorName">Your Name</label>
        <input
          type="text"
          id="donorName"
          name="donorName"
          className="form-input"
          value={formData.donorName}
          onChange={handleChange}
          required
          maxLength="100"
          placeholder="Jane Doe"
        />
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="message">Message (Optional)</label>
        <textarea
          id="message"
          name="message"
          className="form-input"
          value={formData.message}
          onChange={handleChange}
          rows="3"
          maxLength="500"
          placeholder="I support this cause..."
        ></textarea>
      </div>

      <button 
        type="submit" 
        className="btn btn-primary submit-donation-btn"
        disabled={submitting}
      >

        {submitting ? 'Processing...' : 'Donate Now'}
      </button>
    </form>
  );
};

export default DonationForm;
