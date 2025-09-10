import express from 'express';
import db from '../db.js';
import { emitLocationUpdate } from '../socket.js';

const router = express.Router();

// Get recent locations for all buses
router.get('/recent', async (req, res) => {
  try {
    const recentLocations = await db('locations')
      .select('locations.*', 'buses.plate_number', 'buses.route_name')
      .join('buses', 'locations.bus_id', 'buses.id')
      .whereIn('locations.id', function() {
        this.select(db.raw('MAX(id)'))
          .from('locations')
          .groupBy('bus_id');
      })
      .orderBy('locations.timestamp', 'desc');
    
    res.json(recentLocations);
  } catch (error) {
    console.error('Error fetching recent locations:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get historical locations for a specific bus
router.get('/bus/:id', async (req, res) => {
  try {
    const { limit = 100 } = req.query;
    
    const locations = await db('locations')
      .select('locations.*', 'buses.plate_number', 'buses.route_name')
      .join('buses', 'locations.bus_id', 'buses.id')
      .where('locations.bus_id', req.params.id)
      .orderBy('locations.timestamp', 'desc')
      .limit(parseInt(limit));
    
    res.json(locations);
  } catch (error) {
    console.error('Error fetching bus locations:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// HTTP fallback endpoint for location updates
router.post('/push', async (req, res) => {
  try {
    const { bus_id, lat, lng } = req.body;
    
    // Validate data
    if (!bus_id || !lat || !lng) {
      return res.status(400).json({ error: 'Missing required fields: bus_id, lat, lng' });
    }
    
    // Save location to database
    await db('locations').insert({
      bus_id,
      lat: parseFloat(lat),
      lng: parseFloat(lng),
      timestamp: new Date()
    });
    
    // Emit socket event for real-time updates
    emitLocationUpdate({ bus_id, lat, lng });
    
    console.log(`Location pushed via HTTP for bus ${bus_id}: ${lat}, ${lng}`);
    
    res.json({ success: true, message: 'Location updated successfully' });
  } catch (error) {
    console.error('Error pushing location:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;

