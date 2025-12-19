
import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet.markercluster';
import { PlaceSource, Coordinates } from '../types';

interface MapViewProps {
  places: PlaceSource[];
  onSelectPlace: (place: PlaceSource) => void;
  userLocation?: Coordinates;
}

const MapView: React.FC<MapViewProps> = ({ places, onSelectPlace, userLocation }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const clusterGroupRef = useRef<L.MarkerClusterGroup | null>(null);
  const userMarkerRef = useRef<L.Marker | null>(null);

  // Inject Custom Styles
  useEffect(() => {
    const styleId = 'crave-map-styles';
    if (!document.getElementById(styleId)) {
      const style = document.createElement('style');
      style.id = styleId;
      style.innerHTML = `
        .crave-popup .leaflet-popup-content-wrapper {
          background: rgba(30, 41, 59, 0.95);
          backdrop-filter: blur(12px);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 16px;
          padding: 0;
          box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.5);
          overflow: hidden;
        }
        .crave-popup .leaflet-popup-tip {
          background: rgba(30, 41, 59, 0.95);
        }
        .crave-popup .leaflet-popup-close-button {
          color: #94a3b8 !important;
          top: 10px;
          right: 10px;
          background: rgba(0,0,0,0.2);
          border-radius: 50%;
          width: 20px !important;
          height: 20px !important;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .crave-popup-content {
          width: 200px !important;
          margin: 0 !important;
        }
        .user-loc-pulse {
          position: relative;
        }
        .user-loc-pulse::before {
          content: '';
          position: absolute;
          top: -10px; left: -10px;
          width: 32px; height: 32px;
          border-radius: 50%;
          background: rgba(59, 130, 246, 0.4);
          animation: mapPulse 2s infinite;
        }
        .user-loc-dot {
          background: #3b82f6;
          width: 12px; height: 12px;
          border-radius: 50%;
          border: 2px solid white;
          box-shadow: 0 2px 4px rgba(0,0,0,0.3);
        }
        @keyframes mapPulse {
          0% { transform: scale(0.5); opacity: 1; }
          100% { transform: scale(1.5); opacity: 0; }
        }
        .place-marker-pin {
          background-color: #1e293b;
          border: 2px solid #a3e635;
          border-radius: 50% 50% 50% 0;
          transform: rotate(-45deg);
          width: 30px;
          height: 30px;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 6px rgba(0,0,0,0.3);
        }
        .place-marker-pin::after {
          content: '';
          width: 14px;
          height: 14px;
          background: #a3e635;
          border-radius: 50%;
        }
      `;
      document.head.appendChild(style);
    }
  }, []);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Initialize Map
    if (!mapInstanceRef.current) {
      mapInstanceRef.current = L.map(mapContainerRef.current, {
        zoomControl: false,
        attributionControl: false
      });

      // Add Tile Layer (CartoDB Dark Matter)
      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '',
        maxZoom: 20
      }).addTo(mapInstanceRef.current);

      // Initialize Cluster Group
      // @ts-ignore
      clusterGroupRef.current = L.markerClusterGroup({
        showCoverageOnHover: false,
        zoomToBoundsOnClick: true,
        spiderfyOnMaxZoom: true,
        maxClusterRadius: 40,
        iconCreateFunction: function(cluster: any) {
          const count = cluster.getChildCount();
          let c = 'marker-cluster-small';
          if (count > 10) c = 'marker-cluster-medium';
          if (count > 20) c = 'marker-cluster-large';

          return L.divIcon({ 
            html: `<div style="background: rgba(163,230,53,0.9); width: 32px; height: 32px; border-radius: 50%; border: 2px solid #1e293b; display: flex; align-items: center; justify-content: center; color: #0f172a; font-weight: 800; font-size: 12px; box-shadow: 0 0 15px rgba(163,230,53,0.4);"><span>${count}</span></div>`, 
            className: 'marker-cluster-custom', 
            iconSize: L.point(32, 32) 
          });
        }
      });
      
      if (clusterGroupRef.current) {
         mapInstanceRef.current.addLayer(clusterGroupRef.current);
      }
    }

    const map = mapInstanceRef.current;
    const clusterGroup = clusterGroupRef.current;
    if(!map || !clusterGroup) return;

    // 1. Handle User Location Marker
    if (userLocation) {
      if (!userMarkerRef.current) {
        const userIcon = L.divIcon({
          className: 'user-loc-pulse',
          html: '<div class="user-loc-dot"></div>',
          iconSize: [12, 12],
          iconAnchor: [6, 6]
        });
        userMarkerRef.current = L.marker([userLocation.latitude, userLocation.longitude], {
          icon: userIcon,
          zIndexOffset: 1000
        }).addTo(map);
        userMarkerRef.current.bindPopup("<b>You are here</b>", { className: 'crave-popup' });
      } else {
        userMarkerRef.current.setLatLng([userLocation.latitude, userLocation.longitude]);
      }
    }

    // 2. Clear & Add Place Markers
    clusterGroup.clearLayers();
    const bounds = L.latLngBounds([]);

    // Add User Location to bounds if exists
    if (userLocation) {
      bounds.extend([userLocation.latitude, userLocation.longitude]);
    }

    const customIcon = L.divIcon({
      className: 'custom-pin',
      html: `<div class="place-marker-pin"></div>`,
      iconSize: [30, 30],
      iconAnchor: [15, 30], // Bottom point
      popupAnchor: [0, -30]
    });

    places.forEach((place) => {
      const marker = L.marker([place.location.latitude, place.location.longitude], {
        icon: customIcon
      });

      const popupContent = `
        <div class="crave-popup-content" style="font-family: 'Plus Jakarta Sans', sans-serif;">
          <div style="height: 80px; width: 100%; background: #0f172a; position: relative;">
            <img src="https://loremflickr.com/300/150/food?lock=${place.id.length}" style="width: 100%; height: 100%; object-fit: cover;" />
            <div style="position: absolute; top: 0; left: 0; right: 0; bottom: 0; background: linear-gradient(to top, rgba(15,23,42,1), transparent);"></div>
            <div style="position: absolute; bottom: 8px; left: 12px; font-weight: 800; color: white; font-size: 14px; text-shadow: 0 2px 4px rgba(0,0,0,0.5);">${place.title}</div>
          </div>
          <div style="padding: 12px;">
             <p style="margin: 0 0 8px 0; font-size: 11px; color: #cbd5e1; line-height: 1.4;">${place.vibe} • ${place.status}</p>
             <button id="btn-${place.id}" style="width: 100%; padding: 8px; background: #a3e635; color: #0f172a; border: none; border-radius: 8px; font-weight: 700; font-size: 11px; cursor: pointer;">View Details</button>
          </div>
        </div>
      `;
      marker.bindPopup(popupContent, {
        className: 'crave-popup',
        maxWidth: 220,
        minWidth: 200,
        closeButton: true
      });

      marker.on('popupopen', () => {
         const btn = document.getElementById(`btn-${place.id}`);
         if (btn) {
            btn.onclick = () => onSelectPlace(place);
         }
      });

      clusterGroup.addLayer(marker);
      bounds.extend([place.location.latitude, place.location.longitude]);
    });

    // 3. Fit Bounds safely
    if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 15 });
    } else if (userLocation) {
      map.setView([userLocation.latitude, userLocation.longitude], 14);
    } else {
      map.setView([-1.2921, 36.8219], 13); // Fallback Nairobi
    }

    // Force map resize calc on mount/update (fixes mobile glitches)
    setTimeout(() => {
      map.invalidateSize();
    }, 100);

    return () => {
      // Cleanup on unmount is safer
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        clusterGroupRef.current = null;
        userMarkerRef.current = null;
      }
    };
  }, [places, onSelectPlace, userLocation]);

  return (
    <div className="w-full h-full rounded-3xl overflow-hidden border border-slate-700 shadow-2xl relative bg-slate-900">
       <div ref={mapContainerRef} className="w-full h-full z-0" />
       
       {/* Floating Count Badge */}
       <div className="absolute bottom-4 left-4 z-[400] bg-slate-800/80 backdrop-blur-md px-3 py-1.5 rounded-full border border-slate-700 text-xs font-bold text-white shadow-lg pointer-events-none">
          {places.length} places found
       </div>
    </div>
  );
};

export default MapView;
