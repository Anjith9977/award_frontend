import commonAPI from './commonApi';
import SERVER_URL from './server';

const API_BASE = `${SERVER_URL}/api`;

const authHeader = (token) => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${token}`,
});

const buildQuery = (params = {}) => {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.append(key, value);
    }
  });
  const qs = searchParams.toString();
  return qs ? `?${qs}` : '';
};

// Auth APIs
export const registerAPI = (reqBody) => commonAPI('POST', `${API_BASE}/auth/register`, reqBody);
export const loginAPI = (reqBody) => commonAPI('POST', `${API_BASE}/auth/login`, reqBody);
export const getProfileAPI = (token) =>
  commonAPI('GET', `${API_BASE}/auth/profile`, null, authHeader(token));

// Customer Award & Nomination APIs
export const getAwardsAPI = (params) =>
  commonAPI('GET', `${API_BASE}/awards${buildQuery(params)}`);

export const submitNominationAPI = (reqBody, token) =>
  commonAPI('POST', `${API_BASE}/nominations`, reqBody, authHeader(token));

export const getMyNominationsAPI = (params, token) =>
  commonAPI('GET', `${API_BASE}/nominations/me${buildQuery(params)}`, null, authHeader(token));

// Admin APIs
export const getAdminDashboardAPI = (token) =>
  commonAPI('GET', `${API_BASE}/admin/dashboard`, null, authHeader(token));

export const getAdminNominationsAPI = (params, token) =>
  commonAPI('GET', `${API_BASE}/admin/nominations${buildQuery(params)}`, null, authHeader(token));

export const updateNominationStatusAPI = (id, reqBody, token) =>
  commonAPI('PATCH', `${API_BASE}/admin/nominations/${id}/status`, reqBody, authHeader(token));

export const getAdminAwardsAPI = (params, token) =>
  commonAPI('GET', `${API_BASE}/admin/awards${buildQuery(params)}`, null, authHeader(token));

export const createAwardAPI = (reqBody, token) =>
  commonAPI('POST', `${API_BASE}/admin/awards`, reqBody, authHeader(token));

export const updateAwardAPI = (id, reqBody, token) =>
  commonAPI('PATCH', `${API_BASE}/admin/awards/${id}`, reqBody, authHeader(token));

export const getAdminUsersAPI = (params, token) =>
  commonAPI('GET', `${API_BASE}/admin/users${buildQuery(params)}`, null, authHeader(token));

export const getAdminUserDetailAPI = (id, token) =>
  commonAPI('GET', `${API_BASE}/admin/users/${id}`, null, authHeader(token));
