import axios from 'axios';

/**
 * Common API wrapper defining how all HTTP requests work using Axios.
 *
 * @param {string} httpMethod - HTTP method ('GET', 'POST', 'PUT', 'DELETE', etc.)
 * @param {string} url - Full endpoint URL
 * @param {object} [reqBody] - Request payload for POST/PUT/PATCH requests
 * @param {object} [reqHeader] - Optional custom headers (e.g., Authorization Bearer token)
 * @returns {Promise<{ ok: boolean, status: number, data: any }>} Normalized API response
 */
const commonAPI = async (httpMethod, url, reqBody = null, reqHeader = null) => {
  const config = {
    method: httpMethod,
    url,
    headers: reqHeader || { 'Content-Type': 'application/json' },
  };

  if (reqBody !== null && reqBody !== undefined) {
    config.data = reqBody;
  }

  try {
    const response = await axios(config);
    return {
      ok: true,
      status: response.status,
      data: response.data,
    };
  } catch (error) {
    return {
      ok: false,
      status: error.response?.status || 500,
      data: error.response?.data || {
        success: false,
        message: error.message || 'Network error. Please check if the backend server is running.',
      },
    };
  }
};

export default commonAPI;
