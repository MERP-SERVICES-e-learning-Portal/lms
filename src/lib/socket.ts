import { io, Socket } from 'socket.io-client';
import { getAuthToken } from './http';

const WS_URL =
  (import.meta.env.VITE_WS_URL as string | undefined)?.replace(/\/+$/, '') ||
  'http://localhost:14000';

let socket: Socket | null = null;

export function getLmsSocket(): Socket {
  if (!socket) {
    socket = io(`${WS_URL}/lms`, {
      autoConnect: false,
      transports: ['websocket', 'polling'],
      auth: (cb) => {
        cb({ token: getAuthToken() });
      },
    });
  }
  return socket;
}

export function connectLmsSocket(): Socket {
  const s = getLmsSocket();
  if (!s.connected && getAuthToken()) {
    s.connect();
  }
  return s;
}

export function disconnectLmsSocket(): void {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}
