import express from 'express';
import db from '../db.js';

const router = express.Router();

// Get all buses
router.get('/', async (req, res) => {
  try {
    const buses = await db('buses')
      .select('buses.*', 'users.username as driver_username')
      .leftJoin('users', 'buses.driver_id', 'users.id');
    
    res.json(buses);
  } catch (error) {
    console.error('Error fetching buses:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get single bus
router.get('/:id', async (req, res) => {
  try {
    const bus = await db('buses')
      .select('buses.*', 'users.username as driver_username')
      .leftJoin('users', 'buses.driver_id', 'users.id')
      .where('buses.id', req.params.id)
      .first();
    
    if (!bus) {
      return res.status(404).json({ error: 'Bus not found' });
    }
    
    res.json(bus);
  } catch (error) {
    console.error('Error fetching bus:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create new bus
router.post('/', async (req, res) => {
  try {
    const { plate_number, route_name, driver_name, driver_id } = req.body;
    
    const [bus] = await db('buses').insert({
      plate_number,
      route_name,
      driver_name,
      driver_id
    }).returning('*');
    
    res.status(201).json(bus);
  } catch (error) {
    console.error('Error creating bus:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update bus
router.put('/:id', async (req, res) => {
  try {
    const { plate_number, route_name, driver_name, driver_id } = req.body;
    
    const [bus] = await db('buses')
      .where('id', req.params.id)
      .update({
        plate_number,
        route_name,
        driver_name,
        driver_id
      })
      .returning('*');
    
    if (!bus) {
      return res.status(404).json({ error: 'Bus not found' });
    }
    
    res.json(bus);
  } catch (error) {
    console.error('Error updating bus:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete bus
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await db('buses')
      .where('id', req.params.id)
      .del();
    
    if (!deleted) {
      return res.status(404).json({ error: 'Bus not found' });
    }
    
    res.json({ message: 'Bus deleted successfully' });
  } catch (error) {
    console.error('Error deleting bus:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;

