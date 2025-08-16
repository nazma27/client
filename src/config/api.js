const API_BASE_URL = process.env.NODE_ENV === 'production' 
  ? '' // Use relative URLs in production
  : 'http://localhost:5001'; // Direct backend URL in development

  export const getImageUrl = (imagePath) => {
    if (!imagePath) return '';
    
    // If imagePath already includes the full URL, return as is
    if (imagePath.startsWith('http')) {
      return imagePath;
    }
    
    // If it's a relative path, construct full URL
    return `${API_BASE_URL}${imagePath}`;
  };

export const apiRequest = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  };

  const config = { ...defaultOptions, ...options };
  
  try {
    console.log(`Making API request to: ${url}`);
    const response = await fetch(url, config);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return response;
  } catch (error) {
    console.error('API request failed:', error);
    throw error;
  }
};

export const api = {
  // Forms
  getForms: () => apiRequest('/api/forms'),
  getForm: (id) => apiRequest(`/api/forms/${id}`),
  createForm: (data) => apiRequest('/api/forms', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  updateForm: (id, data) => apiRequest(`/api/forms/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  deleteForm: (id) => apiRequest(`/api/forms/${id}`, {
    method: 'DELETE',
  }),
  
  // Responses
  submitResponse: (data) => apiRequest('/api/responses', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  
  // File upload
  uploadImage: (file) => {
    const formData = new FormData();
    formData.append('image', file);
    return apiRequest('/api/upload', {
      method: 'POST',
      body: formData,
      headers: {}, // Let browser set Content-Type for FormData
    });
  },
};