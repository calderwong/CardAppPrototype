import React from 'react';
import TravelMap from "@/components/TravelMap";

function TravelNotificationsWidget({ travelNotifications, formatDateRange }) {
  if (!travelNotifications || travelNotifications.length === 0) {
    return null;
  }

  return (
    <div className="hapa-panel mt-8 lg:mt-10" data-variant="notch">
      <header className="hapa-panel-head">
        <h4>Active Travel Notifications</h4>
      </header>
      <div className="p-5">
        <ul className="space-y-3 font-mono text-xs mb-5">
          {travelNotifications.map(note => (
            <li key={note.id} className="border border-[var(--hapa-line)] bg-black/30 p-3 rounded-lg flex flex-col gap-1">
              <strong className="text-[var(--hapa-neon-cyan)] block font-bold text-sm">
                {formatDateRange(note.startDate, note.endDate).toUpperCase()}
              </strong>
              <span className="text-white uppercase font-bold">
                Destinations: <span className="text-[var(--hapa-muted)] font-normal">{note.locations.map(loc => loc.label).join('; ').toUpperCase()}</span>
              </span>
            </li>
          ))}
        </ul>
        {/* Render the map below the list */} 
        <div className="border border-[var(--hapa-line)] rounded-xl overflow-hidden shadow-lg">
          <TravelMap travelNotifications={travelNotifications} /> 
        </div>
      </div>
    </div>
  );
}

export default TravelNotificationsWidget;
