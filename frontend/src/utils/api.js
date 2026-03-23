import axios from 'axios';

const API = axios.create({
  baseURL: '/api',
  withCredentials: true, // send cookies with every request (required for sessions)
});

export default API;
