import React, { useEffect, useState } from 'react';
import { findNearbyPlaces } from '../services/geminiService';
import { Library, Language, PlaceType, VisitedLocation } from '../types';
import { translations } from '../translations';
import { MapPin, Users, Navigation, CheckCircle, Bookmark, Landmark, Library as LibraryIcon, Star, ExternalLink, Info, BookCopy } from 'lucide-react';

const MOCK_USERS = [
  { name: "Alice W.", book: "Dune", avatar: "https://picsum.photos/50/50?random=1" },
  { name: "James P.", book: "1984", avatar: "https://picsum.photos/50/50?random=2" },
  { name: "Sarah L.", book: "Emma", avatar: "https://picsum.photos/50/50?random=3" },
  { name: "David K.", book: "It", avatar: "https://picsum.photos/50/50?random=4" },
];

interface Props {
    language: Language;
    onVisitLocation?: (location: VisitedLocation) => void;
}

const LibraryFinder: React.FC<Props> = ({ language, onVisitLocation }) => {
  const [places, setPlaces] = useState<Library[]>([]);
  const [loading, setLoading] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [selectedPlace, setSelectedPlace] = useState<number | null>(null);
  const [activeType, setActiveType] = useState<PlaceType>('library');
  const [checkedInPlaces, setCheckedInPlaces] = useState<Set<string>>(new Set());

  const t = translations[language]?.library || translations['en'].library;

  const fetchPlaces = () => {
    if (navigator.geolocation) {
      setLoading(true);
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          const libs = await findNearbyPlaces(latitude, longitude, activeType, language);
          setPlaces(libs);
          setLoading(false);
        },
        (error) => {
          console.error(error);
          setLocationError(language === 'tr' ? "Konum erişimine izin verin." : "Please enable location access.");
          setLoading(false);
        }
      );
    } else {
      setLocationError(language === 'tr' ? "Tarayıcı konum özelliğini desteklemiyor." : "Geolocation is not supported by this browser.");
    }
  };

  useEffect(() => {
    fetchPlaces();
  }, [language, activeType]);

  const getRandomUsers = () => {
    const count = Math.floor(Math.random() * 3) + 1;
    return MOCK_USERS.slice(0, count);
  };

  const handleCheckIn = (e: React.MouseEvent, place: Library) => {
    e.stopPropagation();
    if (checkedInPlaces.has(place.name)) return;
    
    const newVisit: VisitedLocation = {
        id: Date.now().toString(),
        name: place.name,
        type: activeType,
        date: new Date().toLocaleDateString(),
        address: place.address
    };
    
    if (onVisitLocation) onVisitLocation(newVisit);
    
    setCheckedInPlaces(prev => new Set(prev).add(place.name));
  };

  const TypeButton = ({ type, icon: Icon, label }: { type: PlaceType, icon: any, label: string }) => (
    <button
        onClick={() => setActiveType(type)}
        className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold transition-all whitespace-nowrap ${
            activeType === type 
            ? 'bg-indigo-600 text-white shadow-md' 
            : 'bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-slate-700'
        }`}
    >
        <Icon className="w-4 h-4" />
        {label}
    </button>
  );

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-800 h-full overflow-hidden flex flex-col">
      <div className="p-6 border-b border-gray-100 dark:border-slate-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
            <div>
                <h2 className="text-2xl font-serif font-bold text-gray-800 dark:text-white">{t.title}</h2>
                <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">{t.subtitle}</p>
            </div>
        </div>
        
        <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
            <TypeButton type="library" icon={LibraryIcon} label={t.types?.library || "Libraries"} />
            <TypeButton type="bookstore" icon={Bookmark} label={t.types?.bookstore || "Bookstores"} />
            <TypeButton type="secondhand" icon={BookCopy} label={({ en: 'Secondhand', tr: 'Sahaflar', da: 'Antikvariater' } as any)[language] || 'Secondhand'} />
            <TypeButton type="museum" icon={Landmark} label={t.types?.museum || "Museums"} />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/50 dark:bg-slate-950/50">
        {loading && (
           <div className="space-y-4">
            {[1, 2, 3].map((i) => (
                <div key={i} className="p-5 rounded-2xl border border-gray-100 dark:border-slate-700 bg-white dark:bg-slate-800 animate-pulse">
                    <div className="flex justify-between items-start">
                        <div className="space-y-2 flex-1">
                            <div className="h-5 bg-gray-200 dark:bg-slate-700 rounded w-1/3"></div>
                            <div className="h-3 bg-gray-200 dark:bg-slate-700 rounded w-1/4"></div>
                            <div className="h-3 bg-gray-200 dark:bg-slate-700 rounded w-2/3"></div>
                        </div>
                         <div className="w-20 h-8 bg-gray-200 dark:bg-slate-700 rounded-lg"></div>
                    </div>
                </div>
            ))}
           </div>
        )}

        {locationError && (
          <div className="p-4 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-xl text-sm">
            {locationError}
          </div>
        )}

        {!loading && places.map((place, index) => {
          const activeUsers = getRandomUsers();
          const isSelected = selectedPlace === index;
          const isCheckedIn = checkedInPlaces.has(place.name);

          return (
            <div 
              key={index}
              onClick={() => setSelectedPlace(index)}
              className={`group relative p-5 rounded-2xl border transition-all cursor-pointer hover:shadow-md ${isSelected ? 'border-indigo-500 bg-indigo-50/30 dark:bg-indigo-900/20' : 'border-gray-100 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-indigo-200 dark:hover:border-indigo-800'}`}
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h3 className="font-bold text-gray-800 dark:text-gray-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors flex items-center gap-2">
                      {place.name}
                      {place.mapsUri && (
                          <a 
                            href={place.mapsUri} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="text-gray-400 hover:text-blue-500 transition-colors"
                            title="View on Google Maps"
                          >
                              <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                      )}
                  </h3>
                  <div className="flex flex-wrap items-center gap-3 text-xs mt-1.5">
                     {place.rating && (
                         <span className="flex items-center text-amber-500 font-bold bg-amber-50 dark:bg-amber-900/20 px-1.5 py-0.5 rounded">
                             <Star className="w-3 h-3 fill-current mr-1" />
                             {place.rating}
                         </span>
                     )}
                     <span className="flex items-center text-gray-500 dark:text-gray-400">
                         <MapPin className="w-3 h-3 mr-1" /> {place.distance || t.distance}
                     </span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-500 mt-2">{place.address}</p>
                </div>
                <button 
                    onClick={(e) => handleCheckIn(e, place)}
                    disabled={isCheckedIn}
                    className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors shrink-0 ml-3 ${
                        isCheckedIn 
                        ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' 
                        : 'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-300 hover:bg-indigo-600 hover:text-white'
                    }`}
                >
                    {isCheckedIn ? <CheckCircle className="w-3.5 h-3.5" /> : <Navigation className="w-3.5 h-3.5" />}
                    {isCheckedIn ? t.checkedIn : t.checkIn}
                </button>
              </div>

              <div className="mt-4 pt-4 border-t border-dashed border-gray-200 dark:border-slate-700">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-1">
                    <Users className="w-3 h-3 text-indigo-500" />
                    <span className="text-xs font-medium text-gray-600 dark:text-gray-400">{t.readers}</span>
                  </div>
                </div>
                
                <div className="flex -space-x-2 mt-2 overflow-hidden py-1">
                  {activeUsers.map((user, idx) => (
                    <img 
                      key={idx}
                      className="inline-block h-8 w-8 rounded-full ring-2 ring-white dark:ring-slate-800 object-cover" 
                      src={user.avatar} 
                      alt={user.name}
                      title={`${user.name} is reading ${user.book}`}
                    />
                  ))}
                </div>
              </div>
            </div>
          );
        })}

        {!loading && places.length === 0 && !locationError && (
          <div className="text-center py-10 text-gray-400">
            {t.noLibs}
          </div>
        )}
      </div>
    </div>
  );
};

export default LibraryFinder;