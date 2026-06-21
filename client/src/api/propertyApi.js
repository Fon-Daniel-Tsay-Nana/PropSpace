import axiosClient from './axiosClient';

const PROPERTIES_URL = '/properties';

export const propertyApi = {
  // Public: list all properties with optional filters (city, minPrice, maxPrice, type, page, limit)
  getAll: async (params = {}) => {
    const response = await axiosClient.get(PROPERTIES_URL, { params });
    return response.data;
  },

  // Protected: get current user's listings
  getMine: async () => {
    const response = await axiosClient.get(`${PROPERTIES_URL}/mine`);
    return response.data;
  },

  // Public: get a single property by ID
  getById: async (id) => {
    const response = await axiosClient.get(`${PROPERTIES_URL}/${id}`);
    return response.data;
  },

  // Protected: create a new property
  create: async (propertyData) => {
    const response = await axiosClient.post(PROPERTIES_URL, propertyData);
    return response.data;
  },

  // Protected & Ownership: update an existing property
  update: async (id, propertyData) => {
    const response = await axiosClient.put(`${PROPERTIES_URL}/${id}`, propertyData);
    return response.data;
  },

  // Protected & Ownership: delete a property
  remove: async (id) => {
    const response = await axiosClient.delete(`${PROPERTIES_URL}/${id}`);
    return response.data;
  },
};
