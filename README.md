# Bus Tracker Prototype

A complete working prototype of a local bus tracking system with real-time GPS updates. This system includes a React dashboard for monitoring buses and a mobile-friendly driver page for GPS tracking.

## Features

- **Real-time GPS tracking** using Socket.IO for live updates
- **React dashboard** with Leaflet map showing bus locations
 
- **Mobile-friendly driver page** that reads phone GPS and streams location
- **HTTP fallback** when Socket.IO is unavailable
- **SQLite database** with Knex.js for data persistence
- **REST API** for bus and location management

## Architecture

- **Backend**: Node.js + Express + Socket.IO + Knex + SQLite
- **Frontend**: React + Vite + Leaflet + Socket.IO client
- **Database**: SQLite with migrations and seeds
- **Real-time**: Socket.IO for live location updates

## Quick Start

### 1. Backend Setup

```bash
cd bus-tracker-prototype/backend
npm install
npx knex --knexfile knexfile.js migrate:latest
npx knex --knexfile knexfile.js seed:run
npm run dev
```

The backend will start on `http://localhost:4000`

### 2. Frontend Setup (Dev server)

```bash
cd ../frontend
npm install
npm run dev
```

The frontend will start on `http://localhost:5173`

### 3. Access the Application

- **Dashboard (Vite dev)**: `http://localhost:5173`
- **Driver Page (Vite dev)**: `http://localhost:5173/driver.html`

 

### 3. Serve via your FastAPI app (no dev server)

Build the frontend once and let FastAPI serve it statically:

```bash
cd bus-tracker-prototype/frontend
npm install
npm run build
```

Start your FastAPI app as usual. Then open:

- **Dashboard (FastAPI)**: `http://localhost:<fastapi-port>/dashboard`
- **Driver Page (FastAPI)**: `http://localhost:<fastapi-port>/driver`

Tip: You can pass auto-start parameters (see below), e.g. `.../driver?bus=1&interval=10&autoStart=1`.

## API Endpoints

### Health Check
- `GET /api/health` - Returns `{ ok: true }`

### Buses
- `GET /api/buses` - List all buses
- `GET /api/buses/:id` - Get specific bus
- `POST /api/buses` - Create new bus
- `PUT /api/buses/:id` - Update bus
- `DELETE /api/buses/:id` - Delete bus

### Locations
- `GET /api/locations/recent` - Get latest location for each bus
- `GET /api/locations/bus/:id` - Get historical locations for a bus
- `POST /api/locations/push` - Push location update (HTTP fallback)

## Socket.IO Events

### Client → Server
- `location_update` - Send location update: `{ bus_id, lat, lng }`

### Server → Client
- `bus_location` - Broadcast location update: `{ bus_id, lat, lng, ts }`

## Testing

### 1. Browser Console Testing

Open browser console on the dashboard and run:

```javascript
const s = io('http://localhost:4000');
s.emit('location_update', { bus_id: 1, lat: 19.0765, lng: 72.8777 });
```

### 2. HTTP API Testing

```bash
curl -X POST http://localhost:4000/api/locations/push \
  -H "Content-Type: application/json" \
  -d '{"bus_id":1,"lat":19.08,"lng":72.88}'
```

### 3. Driver Page Testing

1. Open `http://localhost:5173/driver.html`
2. Select a bus from the dropdown
3. Click "Start Tracking" to begin GPS tracking
4. Use "Test Location" to simulate location updates

## Database Schema

### Users Table
- `id` (Primary Key)
- `username` (Unique)
- `password` (Plain text for prototype)
- `role` (driver/admin)
- `created_at`, `updated_at`

### Buses Table
- `id` (Primary Key)
- `plate_number` (Unique)
- `route_name`
- `driver_name`
- `driver_id` (Foreign Key to users)
- `created_at`, `updated_at`

### Locations Table
- `id` (Primary Key)
- `bus_id` (Foreign Key to buses)
- `lat` (Decimal 10,8)
- `lng` (Decimal 11,8)
- `timestamp`
- `created_at`, `updated_at`

## Sample Data

The system comes pre-seeded with:
- 2 users (driver1/admin)
- 2 buses (ABC-123 Downtown Express, XYZ-789 Airport Shuttle)
- 2 recent locations in Mumbai

## Limitations (Prototype)

- **No Authentication**: Socket.IO connections are not authenticated
- **SQLite**: Uses SQLite instead of production database
- **Plain Text Passwords**: Passwords stored in plain text
- **No Driver-Bus Binding**: Any driver can track any bus
- **No Rate Limiting**: No protection against spam location updates

## Next Steps (Production)

1. **Authentication**: Implement JWT-based socket authentication
2. **Database**: Migrate to PostgreSQL or MySQL
3. **Security**: Hash passwords, add rate limiting, input validation
4. **Driver Binding**: Associate drivers with specific buses
5. **Docker**: Containerize the application
6. **Monitoring**: Add logging, metrics, and health checks
7. **Mobile App**: Create native mobile apps for drivers
8. **Offline Support**: Cache locations when connection is lost

## Development

### Backend Development
- Uses `nodemon` for auto-restart on file changes
- Database migrations: `npx knex migrate:make migration_name`
- Database seeds: `npx knex seed:make seed_name`

### Frontend Development
- Uses Vite for fast development server
- Hot module replacement enabled
- ES modules throughout

## Troubleshooting

### Common Issues

1. **Port Already in Use**: Change ports in `backend/src/index.js` and `frontend/vite.config.js`
2. **Database Locked**: Delete `backend/dev.sqlite3` and re-run migrations
3. **CORS Errors**: Ensure backend CORS is configured for frontend URL
4. **Socket Connection Failed**: Check if backend is running on correct port

### Logs

- Backend logs: Check terminal where `npm run dev` is running
- Frontend logs: Check browser console
- Driver page logs: Check the logs section in the driver page

## License

This is a prototype for demonstration purposes. Use at your own risk.

