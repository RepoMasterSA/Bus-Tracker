import React, { useState, useEffect, useRef } from 'react';
import MapView from './MapView.jsx';
import { io } from 'socket.io-client';

const API_BASE = 'http://localhost:4000/api';

function App() {
  const [buses, setBuses] = useState([]);
  const [locations, setLocations] = useState([]);
  const [selectedBus, setSelectedBus] = useState(null);
  const [socketConnected, setSocketConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [autoFollow, setAutoFollow] = useState(true);

  // Refs to access latest state inside socket handlers without re-registering listeners
  const latestBusesRef = useRef([]);
  const latestAutoFollowRef = useRef(true);

  useEffect(() => { latestBusesRef.current = buses; }, [buses]);
  useEffect(() => { latestAutoFollowRef.current = autoFollow; }, [autoFollow]);

  useEffect(() => {
    // Initialize socket connection
    const socket = io('http://localhost:4000');
    
    socket.on('connect', () => {
      console.log('Connected to server');
      setSocketConnected(true);
    });

    socket.on('disconnect', () => {
      console.log('Disconnected from server');
      setSocketConnected(false);
    });

    socket.on('bus_location', (data) => {
      console.log('Received location update:', data);
      setLocations(prev => {
        const filtered = prev.filter(loc => loc.bus_id !== data.bus_id);
        return [...filtered, {
          bus_id: data.bus_id,
          lat: data.lat,
          lng: data.lng,
          timestamp: data.ts
        }];
      });
      // Auto-follow the bus that just updated
      if (latestAutoFollowRef.current) {
        const match = latestBusesRef.current.find(b => b.id === data.bus_id);
        if (match) setSelectedBus(match);
      }
    });

    // Load initial data
    loadData();

    return () => {
      socket.disconnect();
    };
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Load buses
      const busesResponse = await fetch(`${API_BASE}/buses`);
      const busesData = await busesResponse.json();
      setBuses(busesData);

      // Load recent locations
      const locationsResponse = await fetch(`${API_BASE}/locations/recent`);
      const locationsData = await locationsResponse.json();
      setLocations(locationsData);

      if (busesData.length > 0) {
        setSelectedBus(busesData[0]);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getBusLocation = (busId) => {
    return locations.find(loc => loc.bus_id === busId);
  };

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return 'Never';
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    return date.toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="app">
        <div className="loading">Loading bus tracker...</div>
      </div>
    );
  }

  return (
    <div className="app">
      <div className="sidebar">
        <h1>🚌 Bus Tracker</h1>
        <div className={`status-indicator ${socketConnected ? 'status-connected' : 'status-disconnected'}`}>
          {socketConnected ? '🟢 Connected' : '🔴 Disconnected'}
        </div>
        <div style={{ marginTop: 10, marginBottom: 10 }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input
              type="checkbox"
              checked={autoFollow}
              onChange={(e) => setAutoFollow(e.target.checked)}
            />
            Auto-follow latest bus update
          </label>
        </div>

        
        <ul className="bus-list">
          {buses.map(bus => {
            const location = getBusLocation(bus.id);
            return (
              <li 
                key={bus.id}
                className={`bus-item ${selectedBus?.id === bus.id ? 'active' : ''}`}
                onClick={() => setSelectedBus(bus)}
              >
                <div className="bus-plate">{bus.plate_number}</div>
                <div className="bus-route">{bus.route_name}</div>
                <div className="bus-last-seen">
                  Last seen: {formatTimestamp(location?.timestamp)}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
      
      <div className="map-container">
        <MapView 
          buses={buses}
          locations={locations}
          selectedBus={selectedBus}
        />
      </div>
    </div>
  );
}

export default App;

