import React from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

import iconRetinaUrl from 'leaflet/dist/images/marker-icon-2x.png';
import iconUrl from 'leaflet/dist/images/marker-icon.png';
import shadowUrl from 'leaflet/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
    iconRetinaUrl: iconRetinaUrl,
    iconUrl: iconUrl,
    shadowUrl: shadowUrl,
});

function MapBoundsAdjuster({ locations }) {
    const map = useMap();
    React.useEffect(() => {
        if (locations && locations.length > 0) {
            const bounds = L.latLngBounds(locations.map(loc => [
                loc.coordinates[1], // Latitude
                loc.coordinates[0]  // Longitude
            ]));
            if (bounds.isValid()) {
                 map.fitBounds(bounds, { padding: [50, 50] });
            } else if (locations.length === 1) {
                 map.setView([locations[0].coordinates[1], locations[0].coordinates[0]], 10);
            }
        }
    }, [locations, map]);
    return null;
}

function TravelMap({ travelNotifications }) {
    const allLocations = travelNotifications.reduce((acc, notification) => {
        return acc.concat(notification.locations || []);
    }, []);

    if (!allLocations || allLocations.length === 0) {
        return <p className="font-mono text-xs uppercase tracking-wider text-[var(--hapa-muted)] p-4 text-center">No locations to display on map.</p>;
    }

    const defaultPosition = [40.7128, -74.0060];

    return (
        <MapContainer center={defaultPosition} zoom={2} style={{ height: '300px', width: '100%', borderRadius: '8px' }} scrollWheelZoom={false}>
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            />
            {allLocations.map((location, index) => (
                location.coordinates && (
                    <Marker 
                        key={`${location.value}-${index}`} 
                        position={[
                            location.coordinates[1],
                            location.coordinates[0]
                        ]}
                    >
                        <Popup>
                          <div className="font-mono text-[10px] uppercase text-black font-bold">
                            {location.label}
                          </div>
                        </Popup>
                    </Marker>
                )
            ))}
            <MapBoundsAdjuster locations={allLocations} /> 
        </MapContainer>
    );
}

export default TravelMap;
