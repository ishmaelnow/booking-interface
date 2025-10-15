import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Book a ride
export const bookRide = (payload) => api.post('/book/ride', payload);

// View booking history
export const getBookingHistory = () => api.get('/book/history');

// Complete a ride
export const completeRide = (payload) => api.post('/complete/ride', payload);

// Get available drivers
export const getAvailableDrivers = () => api.get('/drivers/available');

// Claim a job
export const claimJob = (payload) => api.post('/jobs/claim', payload);

// Complete a job
export const completeJob = (payload) => api.post('/jobs/complete', payload);

// Health check
export const healthCheck = () => api.get('/health');