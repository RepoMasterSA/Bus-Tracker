import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default markers in Leaflet with Vite
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const MapView = ({ buses, locations, selectedBus }) => {
  const mapRef = useRef(null);
  const markersRef = useRef({});

  useEffect(() => {
    if (!mapRef.current) {
      // Initialize map centered on Mumbai
      mapRef.current = L.map('map').setView([19.0760, 72.8777], 13);
      
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
      }).addTo(mapRef.current);
    }

    // Update markers for all buses
    buses.forEach(bus => {
      const location = locations.find(loc => loc.bus_id === bus.id);
      
      if (location) {
        const lat = parseFloat(location.lat);
        const lng = parseFloat(location.lng);
        
        // Remove existing marker if it exists
        if (markersRef.current[bus.id]) {
          mapRef.current.removeLayer(markersRef.current[bus.id]);
        }
        
        // Create new marker
        const marker = L.marker([lat, lng]).addTo(mapRef.current);
        
        // Add popup with bus info
        marker.bindPopup(`
          <div>
            <strong>${bus.plate_number}</strong><br/>
            ${bus.route_name}<br/>
            <small>Last seen: ${new Date(location.timestamp).toLocaleString()}</small>
          </div>
        `);
        
        markersRef.current[bus.id] = marker;
        
        // Highlight selected bus
        if (selectedBus && selectedBus.id === bus.id) {
          marker.setIcon(L.icon({
            iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
            iconSize: [25, 41],
            iconAnchor: [12, 41],
            popupAnchor: [1, -34],
            shadowSize: [41, 41],
            className: 'selected-bus-marker'
          }));
          
          // Center map on selected bus
          mapRef.current.setView([lat, lng], 15);
        }
      }
    });

    // Clean up markers for buses that no longer exist
    Object.keys(markersRef.current).forEach(busId => {
      const busExists = buses.some(bus => bus.id === parseInt(busId));
      if (!busExists) {
        mapRef.current.removeLayer(markersRef.current[busId]);
        delete markersRef.current[busId];
      }
    });

  }, [buses, locations, selectedBus]);

  return <div id="map" style={{ width: '100%', height: '100%' }}></div>;
};

export default MapView;

