import React, { useEffect, useState, ErrorInfo, ReactNode, Component } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { BookLocation, Language, VisitedLocation } from '../types';
import { extractBookLocations, enrichLocationWithMaps } from '../services/geminiService';
import { translations } from '../translations';
import L from 'leaflet';
import { CheckCircle, MapPin, AlertTriangle, RefreshCw, BookOpen, ExternalLink, Star, Loader2, Navigation, Expand } from 'lucide-react';

const BookIconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>`;
const PinIconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`;
const StarIconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="currentColor" stroke="none"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>`;

const createCustomIcon = (type: 'primary' | 'secondary' = 'secondary') => {
  const isPrimary = type === 'primary';
  const bgColor = isPrimary ? 'bg-amber-500' : 'bg-indigo-600';
  const pulseColor = isPrimary ? 'bg-amber-400' : 'bg-indigo-400';
  const size = isPrimary ? 'w-14 h-14' : 'w-10 h-10'; 
  const iconSvg = isPrimary ? BookIconSvg : PinIconSvg;
  const shadow = isPrimary ? 'shadow-xl shadow-amber-500/40' : 'shadow-md shadow-indigo-600/20';
  const borderColor = 'border-white dark:border-slate-900';
  
  const pulseRing = isPrimary 
    ? `<div class="absolute inset-0 rounded-full ${pulseColor} animate-ping opacity-30 z-0 pointer-events-none"></div>
       <div class="absolute inset-0 rounded-full ${pulseColor} animate-pulse opacity-10 z-0 pointer-events-none scale-150"></div>`
    : `<div class="absolute inset-0 rounded-full ${pulseColor} opacity-0 group-hover:opacity-40 group-hover:animate-ping duration-1000 z-0 pointer-events-none"></div>`;

  const badge = isPrimary 
    ? `<span class="absolute -top-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-rose-500 border-[2px] border-white text-white shadow-lg z-20 animate-bounce">
         ${StarIconSvg}
       </span>` 
    : '';

  return L.divIcon({
    className: 'custom-div-icon',
    html: `
      <div class="group relative flex items-center justify-center w-full h-full">
        ${pulseRing}
        <div class="relative flex items-center justify-center ${size} ${bgColor} text-white rounded-full ${shadow} border-[3px] ${borderColor} transform transition-all duration-500 ease-out group-hover:scale-110 z-10 cursor-pointer">
            ${iconSvg}
            ${badge}
        </div>
      </div>
    `,
    iconSize: isPrimary ? [56, 56] : [40, 40],
    iconAnchor: isPrimary ? [28, 28] : [20, 20],
    popupAnchor: [0, -28]
  });
};

interface MapErrorBoundaryProps {
  children?: ReactNode;
  onRetry: () => void;
}

interface MapErrorBoundaryState {
  hasError: boolean;
}

// Fixed: Explicitly extending React.Component to ensure base properties like setState and props are correctly typed by the compiler
class MapErrorBoundary extends React.Component<MapErrorBoundaryProps, MapErrorBoundaryState> {
  public state: MapErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(_: Error): MapErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Map crashed:", error, errorInfo);
  }

  handleRetry = () => {
    // Fixed: Correctly using setState and props from the React.Component base class
    this.setState({ hasError: false });
    this.props.onRetry();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-50 dark:bg-slate-900 text-center p-6 z-50 rounded-xl border border-gray-200 dark:border-slate-800">
          <div className="w-16 h-16 bg-red-50 dark:bg-red-900/20 rounded-full flex items-center justify-center mb-4">
             <AlertTriangle className="w-8 h-8 text-red-500" />
          </div>
          <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-2">Map Unavailable</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-6 max-w-xs">
            The map engine encountered a critical error and could not load.
          </p>
          <button 
            onClick={this.handleRetry}
            className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl font-bold text-sm hover:bg-indigo-700 transition-colors flex items-center gap-2 shadow-sm"
          >
            <RefreshCw className="w-4 h-4" />
            Reload Map
          </button>
        </div>
      );
    }
    // Fixed: Correctly accessing children through the component's props
    return this.props.children;
  }
}

function MapController({ locations, onFitBounds }: { locations: BookLocation[], onFitBounds?: () => void }) {
  const map = useMap();
  
  useEffect(() => {
    const timer = setTimeout(() => {
        map.invalidateSize();
    }, 100);

    if (locations.length > 0) {
        try {
            const bounds = L.latLngBounds(locations.map(l => [l.latitude, l.longitude]));
            if (bounds.isValid()) {
                map.flyToBounds(bounds, { padding: [50, 50], duration: 1.5 });
            }
        } catch (e) { console.warn("Bounds error", e); }
    }
    
    return () => clearTimeout(timer);
  }, [locations, map]);

  return (
      <div className="leaflet-top leaflet-right !top-[80px] !right-[10px]">
          <div className="leaflet-control leaflet-bar">
              <a 
                className="leaflet-control-custom-btn flex items-center justify-center bg-white dark:bg-slate-800 text-gray-600 dark:text-gray-300 hover:text-indigo-600 cursor-pointer w-8 h-8" 
                onClick={() => {
                    if (locations.length > 0) {
                        const bounds = L.latLngBounds(locations.map(l => [l.latitude, l.longitude]));
                        map.flyToBounds(bounds, { padding: [50, 50], duration: 1.5 });
                    } else {
                        map.flyTo([20, 0], 2, { duration: 1.5 });
                    }
                }}
                title="Fit Bounds"
              >
                  <Expand className="w-4 h-4" />
              </a>
          </div>
      </div>
  );
}

interface Props {
  bookTitle: string;
  language: Language;
  onVisitLocation?: (location: VisitedLocation) => void;
  isDarkMode?: boolean;
}

const BookWorldMap: React.FC<Props> = ({ bookTitle, language, onVisitLocation, isDarkMode = false }) => {
  const [locations, setLocations] = useState<BookLocation[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchedBook, setSearchedBook] = useState("");
  const [verifyingLocation, setVerifyingLocation] = useState<string | null>(null);
  
  const t = translations[language]?.map || translations['en'].map;

  const fetchLocations = async (title: string) => {
    if (!title.trim()) return;
    setLoading(true);
    setSearchedBook(title);
    
    const locs = await extractBookLocations(title, language);
    setLocations(locs);
    setLoading(false);
  };

  useEffect(() => {
    if (bookTitle) {
      fetchLocations(bookTitle);
    }
  }, [bookTitle]);

  const handleVerify = async (loc: BookLocation) => {
    setVerifyingLocation(loc.locationName);
    const info = await enrichLocationWithMaps(loc.locationName, language);
    
    setLocations(prev => prev.map(l => 
        l.locationName === loc.locationName 
        ? { ...l, realWorldInfo: info } 
        : l
    ));
    setVerifyingLocation(null);
  };

  const handleCheckIn = (loc: BookLocation) => {
      if (onVisitLocation) {
          onVisitLocation({
              id: Date.now().toString(),
              name: loc.locationName,
              type: 'setting',
              date: new Date().toLocaleDateString(),
              address: loc.realWorldInfo?.address || `${loc.latitude.toFixed(4)}, ${loc.longitude.toFixed(4)}`,
              coordinates: { lat: loc.latitude, lng: loc.longitude }
          });
      }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-800 h-full flex flex-col overflow-hidden relative">
      <div className="absolute top-4 left-4 right-4 z-[400] flex flex-col gap-2 pointer-events-none">
        <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-md p-4 rounded-2xl shadow-lg border border-gray-100 dark:border-slate-700 pointer-events-auto">
            <h2 className="text-lg font-serif font-bold text-gray-800 dark:text-white flex items-center gap-2">
                <MapPin className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                {t.title}
            </h2>
            {searchedBook && (
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    {t.subtitle} <span className="font-bold text-indigo-600 dark:text-indigo-400">{searchedBook}</span>
                </p>
            )}
        </div>
        
        {loading && (
            <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-md p-3 rounded-xl shadow-lg border border-gray-100 dark:border-slate-700 flex items-center gap-3 self-start pointer-events-auto animate-slideUp">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-indigo-600"></div>
                <span className="text-xs font-bold text-gray-600 dark:text-gray-300">{t.loading}</span>
            </div>
        )}
      </div>

      <div className="flex-1 relative z-0 bg-slate-100 dark:bg-slate-950">
        <MapErrorBoundary onRetry={() => fetchLocations(searchedBook || bookTitle)}>
            <MapContainer 
                center={[20, 0]} 
                zoom={2} 
                style={{ height: '100%', width: '100%' }}
                zoomControl={false}
                className="z-0"
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url={isDarkMode 
                        ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" 
                        : "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
                    }
                />
                
                <MapController locations={locations} />

                {locations.map((loc, idx) => {
                    const isPrimary = loc.locationType === 'primary';
                    return (
                        <Marker 
                            key={idx} 
                            position={[loc.latitude, loc.longitude]} 
                            icon={createCustomIcon(loc.locationType)}
                        >
                            <Popup className="custom-popup rounded-xl overflow-hidden shadow-xl border-0 p-0" minWidth={280}>
                                <div className="p-4 bg-white dark:bg-slate-900">
                                    <div className="flex justify-between items-start mb-2">
                                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${isPrimary ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' : 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400'}`}>
                                            {isPrimary ? t.mainSettingTag : t.visitedTag}
                                        </span>
                                        {loc.realWorldInfo && (
                                            <span className="text-[10px] font-bold text-green-600 flex items-center gap-1">
                                                <CheckCircle className="w-3 h-3" /> Verified
                                            </span>
                                        )}
                                    </div>
                                    
                                    <h3 className="font-bold text-gray-900 dark:text-white text-lg leading-tight mb-2">{loc.locationName}</h3>
                                    <p className="text-sm text-gray-600 dark:text-gray-300 mb-3 leading-relaxed">{loc.description}</p>
                                    
                                    {loc.realWorldInfo ? (
                                        <div className="bg-gray-50 dark:bg-slate-800 rounded-lg p-3 mb-3 border border-gray-100 dark:border-slate-700">
                                            {loc.realWorldInfo.rating && (
                                                <div className="flex items-center gap-1 mb-1">
                                                    <span className="text-xs font-bold text-amber-500">{loc.realWorldInfo.rating}</span>
                                                    <div className="flex">{[...Array(5)].map((_, i) => <Star key={i} className={`w-2.5 h-2.5 ${i < Math.round(Number(loc.realWorldInfo?.rating)) ? 'text-amber-400 fill-amber-400' : 'text-gray-300'}`} />)}</div>
                                                </div>
                                            )}
                                            <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2">{loc.realWorldInfo.address}</p>
                                            {loc.realWorldInfo.mapsUri && (
                                                <a href={loc.realWorldInfo.mapsUri} target="_blank" rel="noopener noreferrer" className="text-[10px] font-bold text-blue-600 dark:text-blue-400 mt-2 flex items-center gap-1 hover:underline">
                                                    View on Google Maps <ExternalLink className="w-2.5 h-2.5" />
                                                </a>
                                            )}
                                        </div>
                                    ) : (
                                        <button 
                                            onClick={() => handleVerify(loc)}
                                            disabled={verifyingLocation === loc.locationName}
                                            className="w-full py-2 mb-3 bg-indigo-50 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 text-xs font-bold rounded-lg hover:bg-indigo-100 dark:hover:bg-slate-700 transition-colors flex items-center justify-center gap-2"
                                        >
                                            {verifyingLocation === loc.locationName ? <Loader2 className="w-3 h-3 animate-spin" /> : <MapPin className="w-3 h-3" />}
                                            {verifyingLocation === loc.locationName ? "Verifying..." : "Verify Location"}
                                        </button>
                                    )}

                                    <button 
                                        onClick={() => handleCheckIn(loc)}
                                        className="w-full py-2.5 bg-indigo-600 text-white text-sm font-bold rounded-xl shadow-lg shadow-indigo-200 dark:shadow-none hover:bg-indigo-700 transition-all active:scale-95 flex items-center justify-center gap-2"
                                    >
                                        <Navigation className="w-4 h-4" />
                                        {t.checkIn}
                                    </button>
                                </div>
                            </Popup>
                        </Marker>
                    );
                })}
            </MapContainer>
        </MapErrorBoundary>
      </div>
    </div>
  );
};

export default BookWorldMap;