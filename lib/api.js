// API Configuration
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

// Helper function to handle fetch errors
const handleFetchError = async (response, defaultMessage) => {
  if (!response.ok) {
    try {
      const error = await response.json();
      throw new Error(error.error || defaultMessage);
    } catch (parseError) {
      // If response is not JSON, use status text
      throw new Error(response.statusText || defaultMessage);
    }
  }
  return response.json();
};

export const api = {
  // Check manual input with sensor values
  checkManual: async (data) => {
    try {
      const response = await fetch(`${API_BASE_URL}/check_manual`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      return await handleFetchError(response, 'Failed to check manual input');
    } catch (error) {
      // Handle network errors
      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        throw new Error('Cannot connect to backend server. Please make sure the backend is running on http://localhost:5000');
      }
      throw error;
    }
  },

  // Check random input (system generates random sensor values)
  checkRandom: async (email) => {
    try {
      const response = await fetch(`${API_BASE_URL}/check_random`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      return await handleFetchError(response, 'Failed to check random input');
    } catch (error) {
      // Handle network errors
      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        throw new Error('Cannot connect to backend server. Please make sure the backend is running on http://localhost:5000');
      }
      throw error;
    }
  },

  // Check activity from dataset (optional, for testing)
  checkActivity: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/check_activity`);

      return await handleFetchError(response, 'Failed to check activity');
    } catch (error) {
      // Handle network errors
      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        throw new Error('Cannot connect to backend server. Please make sure the backend is running on http://localhost:5000');
      }
      throw error;
    }
  },
};

