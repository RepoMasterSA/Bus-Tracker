import { Server } from 'socket.io';
import db from './db.js';

let io = null;

export function initializeSocket(server) {
  io = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    // Handle location updates from drivers
    socket.on('location_update', async (data) => {
      try {
        const { bus_id, lat, lng } = data;
        
        // Validate data
        if (!bus_id || !lat || !lng) {
          socket.emit('error', { message: 'Missing required fields: bus_id, lat, lng' });
          return;
        }

        // Save location to database
        await db('locations').insert({
          bus_id,
          lat: parseFloat(lat),
          lng: parseFloat(lng),
          timestamp: new Date()
        });

        // Broadcast to all connected dashboard clients
        io.emit('bus_location', {
          bus_id,
          lat: parseFloat(lat),
          lng: parseFloat(lng),
          ts: new Date().toISOString()
        });

        console.log(`Location updated for bus ${bus_id}: ${lat}, ${lng}`);
      } catch (error) {
        console.error('Error handling location update:', error);
        socket.emit('error', { message: 'Failed to update location' });
      }
    });

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: ${socket.id}`);
    });
  });

  return io;
}

// Function to emit location updates from REST API
export function emitLocationUpdate(data) {
  if (io) {
    io.emit('bus_location', {
      bus_id: data.bus_id,
      lat: parseFloat(data.lat),
      lng: parseFloat(data.lng),
      ts: new Date().toISOString()
    });
  }
}

export { io };

