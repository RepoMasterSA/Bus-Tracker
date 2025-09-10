export async function seed(knex) {
  // Deletes ALL existing entries
  await knex('locations').del();
  await knex('buses').del();
  await knex('users').del();

  // Insert users
  const users = await knex('users').insert([
    {
      username: 'driver1',
      password: 'password123', // In production, this should be hashed
      role: 'driver'
    },
    {
      username: 'admin',
      password: 'admin123', // In production, this should be hashed
      role: 'admin'
    }
  ]).returning('id');

  // Insert buses
  const buses = await knex('buses').insert([
    {
      plate_number: 'ABC-123',
      route_name: 'Downtown Express',
      driver_name: 'John Smith',
      driver_id: users[0].id
    },
    {
      plate_number: 'XYZ-789',
      route_name: 'Airport Shuttle',
      driver_name: 'Jane Doe',
      driver_id: users[1].id
    }
  ]).returning('id');

  // Insert recent locations (Mumbai coordinates)
  await knex('locations').insert([
    {
      bus_id: buses[0].id,
      lat: 19.0760,
      lng: 72.8777,
      timestamp: new Date(Date.now() - 5 * 60 * 1000) // 5 minutes ago
    },
    {
      bus_id: buses[1].id,
      lat: 19.0765,
      lng: 72.8782,
      timestamp: new Date(Date.now() - 2 * 60 * 1000) // 2 minutes ago
    }
  ]);
}

