import React, { useState } from 'react';
import DatePicker from 'react-datepicker';
import AsyncSelect from 'react-select/async';
import { debounce } from 'lodash';
import 'react-datepicker/dist/react-datepicker.css';
import { XMarkIcon, PlusIcon, TrashIcon } from '@heroicons/react/24/solid';

function TravelNotificationModal({ onClose, onSave }) {
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(null);
  const [selectedDestinations, setSelectedDestinations] = useState([null]);

  const handleDestinationChange = (index, selectedOption) => {
    const newDestinations = [...selectedDestinations];
    newDestinations[index] = selectedOption;
    setSelectedDestinations(newDestinations);
  };

  const addDestination = () => {
    setSelectedDestinations([...selectedDestinations, null]);
  };

  const removeDestination = (index) => {
    if (selectedDestinations.length > 1) {
      const newDestinations = selectedDestinations.filter((_, i) => i !== index);
      setSelectedDestinations(newDestinations);
    }
  };

  const loadOptions = debounce(async (inputValue, callback) => {
    const mapboxToken = localStorage.getItem('mapboxAccessToken');
    
    if (!inputValue || inputValue.length < 3 || !mapboxToken) {
      callback([]);
      return;
    }
    const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(inputValue)}.json?access_token=${mapboxToken}&autocomplete=true&types=place,locality,region,country`;
    try {
      const response = await fetch(url);
      const data = await response.json();
      const options = data.features.map(feature => ({
        label: feature.place_name,
        value: feature.id,
        coordinates: feature.center
      }));
      callback(options);
    } catch (error) {
      console.error("Error fetching Mapbox suggestions:", error);
      callback([]);
    }
  }, 500);

  const handleSave = () => {
    if (endDate && endDate < startDate) {
      alert('End date must be after start date.');
      return;
    }
    const validDestinations = selectedDestinations.filter(d => d && d.label && d.coordinates);
    if (validDestinations.length === 0) {
        alert('Please select at least one valid destination.');
        return;
    }

    onSave({
      id: Date.now(),
      startDate,
      endDate,
      locations: validDestinations, 
    });
  };

  const handleDateChange = (dates) => {
    const [start, end] = dates;
    setStartDate(start);
    setEndDate(end);
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex justify-center items-center z-50 p-4">
      <div className="hapa-panel max-w-lg w-full" data-variant="notch">
        <header className="hapa-panel-head flex justify-between items-center px-4 py-2 border-b border-[var(--hapa-line)]">
          <h2 className="text-xs font-bold font-mono tracking-widest text-[var(--hapa-neon-cyan)] uppercase">Add Travel Notification</h2>
          <button onClick={onClose} className="text-neutral-500 hover:text-white transition-colors">
            <XMarkIcon className="h-4 w-4" />
          </button>
        </header>

        <div className="p-5 space-y-4 font-mono text-xs uppercase tracking-wider text-white">
          <p className="text-[10px] text-[var(--hapa-muted)] normal-case leading-relaxed">
            Going somewhere? Let us know so we can ensure your card stays active as you travel.
          </p>

          {/* Date Range Picker */}
          <div className="space-y-2">
            <label className="block text-[var(--hapa-muted)]">Travel Dates</label>
            <div className="flex justify-center bg-black/30 p-4 rounded-lg border border-[var(--hapa-line)]">
              <DatePicker
                selected={startDate}
                onChange={handleDateChange}
                startDate={startDate}
                endDate={endDate}
                selectsRange
                inline
                calendarClassName="hapa-datepicker border-none bg-transparent"
                dayClassName={() => "hover:bg-[var(--hapa-neon-cyan)]/20 hover:text-white rounded-full text-white font-mono"}
                todayButton="TODAY"
                minDate={new Date()}
              />
            </div>
            <div className="text-[10px] text-[var(--hapa-neon-cyan)] font-bold text-center mt-2">
              {startDate && `START: ${startDate.toLocaleDateString()}`}
              {endDate && ` - END: ${endDate.toLocaleDateString()}`}
            </div>
          </div>

          {/* Destinations */}
          <div className="space-y-2">
            <label className="block text-[var(--hapa-muted)]">Destinations</label>
            {selectedDestinations.map((selectedOption, index) => (
              <div key={index} className="flex items-center space-x-2">
                <AsyncSelect
                  className="react-select-container flex-grow text-black"
                  classNamePrefix="react-select"
                  cacheOptions
                  loadOptions={loadOptions} 
                  defaultOptions
                  placeholder={`SEARCH FOR DESTINATION ${index + 1}...`}
                  value={selectedOption}
                  onChange={(e) => handleDestinationChange(index, e)}
                  noOptionsMessage={({ inputValue }) => {
                    const token = localStorage.getItem('mapboxAccessToken');
                    if (!token) return "MAPBOX ACCESS TOKEN MISSING";
                    if (inputValue.length < 3) return "KEEP TYPING...";
                    return "NO RESULTS FOUND";
                  }} 
                  styles={{ 
                      container: (base) => ({ ...base, width: '100%', fontSize: '11px', fontFamily: 'monospace' }),
                      control: (base) => ({ ...base, backgroundColor: '#0f172a', borderColor: 'var(--hapa-line)', color: '#fff' }),
                      singleValue: (base) => ({ ...base, color: '#fff' }),
                      menu: (base) => ({ ...base, backgroundColor: '#0f172a', border: '1px solid var(--hapa-line)' }),
                      option: (base, state) => ({ ...base, backgroundColor: state.isFocused ? '#1e293b' : 'transparent', color: '#fff' }),
                      input: (base) => ({ ...base, color: '#fff' }),
                      placeholder: (base) => ({ ...base, color: '#64748b' }),
                  }}
                />
                {selectedDestinations.length > 1 && (
                  <button
                    onClick={() => removeDestination(index)}
                    className="text-red-500 hover:text-white p-1.5 border border-[var(--hapa-line)] rounded bg-black/20"
                    title="Remove Destination"
                  >
                    <TrashIcon className="h-4 w-4 text-[var(--hapa-neon-red)]" />
                  </button>
                )}
              </div>
            ))}
            <button
              onClick={addDestination}
              className="text-[10px] text-[var(--hapa-neon-cyan)] hover:underline font-bold flex items-center pt-1"
            >
              <PlusIcon className="h-4 w-4 mr-1" /> ADD ANOTHER DESTINATION
            </button>
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-3 pt-3 border-t border-[var(--hapa-line)]">
            <button
              onClick={onClose}
              className="hapa-btn text-xs font-bold uppercase tracking-wider px-4"
              data-intent="ghost"
              style={{ minHeight: '34px' }}
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="hapa-btn text-xs font-bold uppercase tracking-wider px-4"
              data-intent="primary"
              style={{ minHeight: '34px' }}
            >
              Save Notification
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TravelNotificationModal;
