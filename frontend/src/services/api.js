import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api/campaigns';
const AUTH_URL = 'http://localhost:8080/api/auth';

const apiClient = axios.create({
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const loginUser = async (credentials) => {
  try {
    const response = await axios.post(`${AUTH_URL}/login`, credentials);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Invalid credentials');
  }
};

export const registerUser = async (credentials) => {
  try {
    const response = await axios.post(`${AUTH_URL}/register`, credentials);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Registration failed');
  }
};

export const fetchCampaigns = async () => {
  try {
    const response = await apiClient.get(API_BASE_URL);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to fetch campaigns');
  }
};

export const fetchCampaignById = async (id) => {
  try {
    const response = await apiClient.get(`${API_BASE_URL}/${id}`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to fetch campaign details');
  }
};

export const createCampaign = async (campaignData) => {
  try {
    const response = await apiClient.post(API_BASE_URL, campaignData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to create campaign');
  }
};

export const updateCampaign = async (id, campaignData) => {
  try {
    const response = await apiClient.put(`${API_BASE_URL}/${id}`, campaignData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to update campaign');
  }
};

export const donateToCampaign = async (id, donationData) => {
  try {
    const response = await apiClient.post(`${API_BASE_URL}/${id}/donations`, donationData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to process donation');
  }
};

export const deleteCampaign = async (id) => {
  try {
    const response = await apiClient.delete(`${API_BASE_URL}/${id}`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to delete campaign');
  }
};

export const approveCampaign = async (id) => {
  try {
    const response = await apiClient.patch(`${API_BASE_URL}/${id}/approve`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to approve campaign');
  }
};

export const rejectCampaign = async (id, reason) => {
  try {
    const response = await apiClient.patch(`${API_BASE_URL}/${id}/reject`, { reason });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to reject campaign');
  }
};

export const cancelCampaign = async (id) => {
  try {
    const response = await apiClient.patch(`${API_BASE_URL}/${id}/cancel`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to cancel campaign');
  }
};
