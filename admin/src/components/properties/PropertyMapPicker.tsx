'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  Map,
  Pin,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { Crosshair, ExternalLink, KeyRound, MapPin } from 'lucide-react';

export interface PickedLocation {
  lat: number;
  lng: number;
  address?: string;
  locality?: string;
}

const DEFAULT_CENTER = { lat: 22.8046, lng: 86.2029 };

function PlaceSearchBox({
  onPlacePicked,
}: {
  onPlacePicked: (loc: PickedLocation) => void;
}) {
  const placesLib = useMapsLibrary('places');
  const map = useMap();
  const containerRef = useRef<HTMLDivElement>(null);
  const callbackRef = useRef(onPlacePicked);
  callbackRef.current = onPlacePicked;

  useEffect(() => {
    if (!placesLib || !containerRef.current) return;

    const PlaceAutocompleteCtor = (
      placesLib as unknown as {
        PlaceAutocompleteElement?: new () => HTMLElement;
      }
    ).PlaceAutocompleteElement;

    if (!PlaceAutocompleteCtor) return;

    const el = new PlaceAutocompleteCtor();
    el.style.width = '100%';
    el.setAttribute('placeholder', 'Search site, landmark, or area...');

    const container = containerRef.current;
    container.innerHTML = '';
    container.appendChild(el);

    const handleSelect = async (event: Event) => {
      const ev = event as unknown as {
        placePrediction?: { toPlace: () => google.maps.places.Place };
        place?: google.maps.places.Place;
      };
      const place = ev.placePrediction ? ev.placePrediction.toPlace() : ev.place;
      if (!place) return;

      try {
        await place.fetchFields({
          fields: ['displayName', 'formattedAddress', 'location', 'addressComponents'],
        });
        if (!place.location) return;
        const lat = place.location.lat();
        const lng = place.location.lng();

        let locality = '';
        if (place.addressComponents) {
          const sub = place.addressComponents.find(
            (c) =>
              c.types.includes('sublocality_level_1') ||
              c.types.includes('sublocality') ||
              c.types.includes('neighborhood') ||
              c.types.includes('locality')
          );
          if (sub?.longText) locality = sub.longText;
        }

        if (map) {
          map.panTo({ lat, lng });
          map.setZoom(16);
        }

        callbackRef.current({
          lat,
          lng,
          address: place.formattedAddress || place.displayName || '',
          locality,
        });
      } catch {
        // Ignore cancelled place detail fetches
      }
    };

    el.addEventListener('gmp-select', handleSelect);
    el.addEventListener('gmp-placeselect', handleSelect);
    return () => {
      el.removeEventListener('gmp-select', handleSelect);
      el.removeEventListener('gmp-placeselect', handleSelect);
      container.innerHTML = '';
    };
  }, [placesLib, map]);

  return (
    <div
      ref={containerRef}
      className="w-full min-h-[38px] rounded-lg border border-slate-200 bg-white px-1 py-0.5 shadow-2xs"
    />
  );
}

function InteractiveMapInner({
  pin,
  onPinChange,
  onLocationPicked,
}: {
  pin: { lat: number; lng: number };
  onPinChange: (next: { lat: number; lng: number }) => void;
  onLocationPicked: (loc: PickedLocation) => void;
}) {
  const map = useMap();

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos) => {
      const next = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      onPinChange(next);
      onLocationPicked(next);
      if (map) {
        map.panTo(next);
        map.setZoom(16);
      }
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center gap-2">
        <div className="flex-1">
          <PlaceSearchBox
            onPlacePicked={(loc) => {
              onPinChange({ lat: loc.lat, lng: loc.lng });
              onLocationPicked(loc);
            }}
          />
        </div>
        <button
          type="button"
          onClick={handleUseCurrentLocation}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-[#142746] shadow-2xs transition hover:bg-slate-50"
        >
          <Crosshair className="h-3.5 w-3.5 text-blue-600" />
          Use Current Location
        </button>
      </div>

      <div className="relative h-72 w-full overflow-hidden rounded-xl border border-slate-200 shadow-2xs">
        <Map
          mapId="DEMO_MAP_ID"
          defaultCenter={pin}
          defaultZoom={14}
          gestureHandling="greedy"
          internalUsageAttributionIds={['gmp_git_agentskills_v1']}
          onClick={(e) => {
            if (!e.detail.latLng) return;
            const next = { lat: e.detail.latLng.lat, lng: e.detail.latLng.lng };
            onPinChange(next);
            onLocationPicked(next);
          }}
        >
          <AdvancedMarker
            position={pin}
            draggable
            onDragEnd={(e) => {
              if (!e.latLng) return;
              const next = { lat: e.latLng.lat(), lng: e.latLng.lng() };
              onPinChange(next);
              onLocationPicked(next);
            }}
          >
            <Pin background="#142746" glyphColor="#F59E0B" borderColor="#FFFFFF" />
          </AdvancedMarker>
        </Map>
      </div>
    </div>
  );
}

export function PropertyMapPicker({
  address,
  locality,
  onLocationPicked,
}: {
  address: string;
  locality: string;
  onLocationPicked: (loc: PickedLocation) => void;
}) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '';
  const [pin, setPin] = useState<{ lat: number; lng: number }>(DEFAULT_CENTER);

  const queryText = [address, locality].filter(Boolean).join(', ') || 'Jamshedpur, Jharkhand';
  const externalMapUrl = apiKey
    ? `https://www.google.com/maps/search/?api=1&query=${pin.lat},${pin.lng}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(queryText)}`;

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#142746] text-amber-300">
            <MapPin className="h-3.5 w-3.5" />
          </span>
          <div>
            <div className="text-xs font-bold text-[#142746]">
              Interactive Site Pin-Drop Map
            </div>
            <div className="text-[11px] text-slate-500">
              {apiKey
                ? 'Search a location, click on the map, or drag the pin to set exact project coordinates.'
                : 'Live map preview from address. Add NEXT_PUBLIC_GOOGLE_MAPS_API_KEY for interactive pin-drop & autocomplete.'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {apiKey && (
            <span className="rounded-md border border-slate-200 bg-white px-2.5 py-1 font-mono text-[11px] font-semibold text-slate-700 tabular-nums">
              {pin.lat.toFixed(5)}, {pin.lng.toFixed(5)}
            </span>
          )}
          <a
            href={externalMapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-blue-700 hover:bg-blue-50 transition"
          >
            Open in Google Maps <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>

      {apiKey ? (
        <APIProvider apiKey={apiKey} version="beta">
          <InteractiveMapInner
            pin={pin}
            onPinChange={setPin}
            onLocationPicked={onLocationPicked}
          />
        </APIProvider>
      ) : (
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-lg border border-amber-200 bg-amber-50/80 px-3.5 py-2.5 text-xs text-amber-900">
            <div className="flex items-center gap-2">
              <KeyRound className="h-4 w-4 shrink-0 text-amber-700" />
              <span>
                Interactive pin-drop &amp; search requires{' '}
                <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-[11px]">
                  NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
                </code>{' '}
                in <code className="font-mono text-[11px]">admin/.env.local</code>.
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <a
                href="https://mapsplatform.google.com/maps-demo-key?utm_campaign=gmp_git_agentskills_v1"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-md bg-amber-700 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-amber-800 transition whitespace-nowrap"
              >
                Get Free Demo Key
              </a>
              <a
                href="https://console.cloud.google.com/google/maps-apis/credentials?utm_campaign=gmp_git_agentskills_v1"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-md border border-amber-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-amber-900 hover:bg-amber-100 transition whitespace-nowrap"
              >
                Cloud Console
              </a>
            </div>
          </div>

          <div className="h-64 w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
            <iframe
              title="Project Location Preview"
              src={`https://maps.google.com/maps?q=${encodeURIComponent(queryText)}&t=&z=14&ie=UTF8&iwloc=&output=embed`}
              className="h-full w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      )}
    </div>
  );
}
