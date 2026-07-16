import axios from 'axios';

// Chỉnh BASE_URL theo môi trường của bạn:
// - Android emulator: http://10.0.2.2:3000
// - iOS simulator: http://localhost:3000
// - Thiết bị thật (cùng Wi-Fi): http://<YOUR_PC_IP>:3000
const BASE_URL = 'http://10.0.2.2:3000';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 8000,
});

const normalizeError = (error) => {
  if (error.response && error.response.data) {
    return error.response.data.message || error.response.data.error || JSON.stringify(error.response.data);
  }
  return error.message || 'Lỗi kết nối API';
};

export const generateUserId = (value) => {
  const source = String(value || 'vivu360-user');
  let hash = 0;
  for (let i = 0; i < source.length; i += 1) {
    hash = (hash << 5) - hash + source.charCodeAt(i);
    hash &= 0xffffffff;
  }
  const hex = (hash >>> 0).toString(16).padStart(8, '0');
  return `${hex}${hex}${hex}`.slice(0, 24);
};

export const getGroups = async () => {
  try {
    const response = await api.get('/groups');
    return response.data;
  } catch (error) {
    throw new Error(normalizeError(error));
  }
};

export const createGroup = async ({ name, creator, members = [] }) => {
  try {
    const response = await api.post('/groups', { name, creator, members });
    return response.data;
  } catch (error) {
    throw new Error(normalizeError(error));
  }
};

export const addGroupMember = async (groupId, userId) => {
  try {
    const response = await api.post(`/groups/${groupId}/members`, { userId });
    return response.data;
  } catch (error) {
    throw new Error(normalizeError(error));
  }
};

export const removeGroupMember = async (groupId, userId) => {
  try {
    const response = await api.delete(`/groups/${groupId}/members/${userId}`);
    return response.data;
  } catch (error) {
    throw new Error(normalizeError(error));
  }
};

export const getLocations = async ({ groupId, userId, category } = {}) => {
  try {
    const response = await api.get('/locations', { params: { groupId, userId, category } });
    const data = response.data?.data || response.data;
    return Array.isArray(data) ? data : [];
  } catch (error) {
    throw new Error(normalizeError(error));
  }
};

export const createLocation = async (payload) => {
  try {
    const response = await api.post('/locations', payload);
    return response.data?.data || response.data;
  } catch (error) {
    throw new Error(normalizeError(error));
  }
};

export const getChecklists = async ({ groupId, userId, status } = {}) => {
  try {
    const response = await api.get('/checklists', { params: { groupId, userId, status } });
    const data = response.data?.data || response.data;
    return Array.isArray(data) ? data : [];
  } catch (error) {
    throw new Error(normalizeError(error));
  }
};

export const createChecklist = async (payload) => {
  try {
    const response = await api.post('/checklists', payload);
    return response.data?.data || response.data;
  } catch (error) {
    throw new Error(normalizeError(error));
  }
};

export const getPolls = async ({ groupId, userId, status } = {}) => {
  try {
    const response = await api.get('/polls', { params: { groupId, userId, status } });
    const data = response.data?.data || response.data;
    return Array.isArray(data) ? data : [];
  } catch (error) {
    throw new Error(normalizeError(error));
  }
};

export const createPoll = async (payload) => {
  try {
    const response = await api.post('/polls', payload);
    return response.data?.data || response.data;
  } catch (error) {
    throw new Error(normalizeError(error));
  }
};

export const getAIChats = async ({ userId } = {}) => {
  try {
    const response = await api.get('/ai', { params: { userId } });
    const data = response.data?.data || response.data;
    return Array.isArray(data) ? data : [];
  } catch (error) {
    throw new Error(normalizeError(error));
  }
};

export const createAIChat = async (payload) => {
  try {
    const response = await api.post('/ai', payload);
    return response.data?.data || response.data;
  } catch (error) {
    throw new Error(normalizeError(error));
  }
};

export const sendAIChatMessage = async (chatId, payload) => {
  try {
    const response = await api.post(`/ai/${chatId}/message`, payload);
    return response.data?.data || response.data;
  } catch (error) {
    throw new Error(normalizeError(error));
  }
};

export const sendAIInstantMessage = async (userMessage) => {
  try {
    const response = await api.post('/ai/chat-instant', { userMessage });
    return response.data?.data || response.data;
  } catch (error) {
    throw new Error(normalizeError(error));
  }
};

export const votePoll = async (pollId, { userId, optionId }) => {
  try {
    const response = await api.post(`/polls/${pollId}/vote`, { userId, optionId });
    return response.data?.data || response.data;
  } catch (error) {
    throw new Error(normalizeError(error));
  }
};

export const getItineraries = async ({ groupId, userId } = {}) => {
  try {
    const response = await api.get('/itineraries', { params: { groupId, userId } });
    const data = response.data?.data || response.data;
    return Array.isArray(data) ? data : [];
  } catch (error) {
    throw new Error(normalizeError(error));
  }
};

export const likeLocation = async (locationId, userId) => {
  try {
    const response = await api.post(`/locations/${locationId}/like`, { userId });
    return response.data?.data || response.data;
  } catch (error) {
    throw new Error(normalizeError(error));
  }
};
