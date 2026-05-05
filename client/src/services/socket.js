import { io } from 'socket.io-client';

const URL = (import.meta.env.VITE_API_URL || 'http://localhost:3001/api')
  .replace('/api', '');

export const socket = io(URL, { autoConnect: false });
