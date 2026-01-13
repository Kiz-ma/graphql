import { useState } from "react";
import type { ProfileData } from "../../types/types";

interface Step1Props {
  profileData: ProfileData;
  setProfileData: React.Dispatch<React.SetStateAction<ProfileData>>;
  onNext: () => void;
}

interface GeoResult {
  display_name: string;
  lat: string;
  lon: string;
}

function Step1BasicInfo({ profileData, setProfileData, onNext }: Step1Props) {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [geoResults, setGeoResults] = useState<GeoResult[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);

  // Handle file input changes
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setProfileData({ ...profileData, profilePicture: file });
      setImagePreview(URL.createObjectURL(file));
    }
  };

  // Determine the correct preview URL
  const getPreviewUrl = () => {
    if (imagePreview) return imagePreview;
    const pic = profileData.profilePicture;
    if (!pic) return "/default-alien-avatar.png";
    if (pic instanceof File) return URL.createObjectURL(pic);
    return `http://localhost:9090/user-photos/${pic}`;
  };

  // 🌍 GEOLOCATION SEARCH LOGIC
  const handleLocationSearch = async () => {
    if (!profileData.location.trim()) return;

    setIsScanning(true);
    setGeoResults([]);
    setShowDropdown(false);

    try {
      // Using OpenStreetMap (Nominatim) - Free, no key required for low volume
      const response = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(profileData.location)}`
      );
      const data = await response.json();
      setGeoResults(data);
      setShowDropdown(true);
    } catch (error) {
      console.error("Satellite uplink failed:", error);
    } finally {
      setIsScanning(false);
    }
  };

  const selectLocation = (result: GeoResult) => {
    setProfileData({
      ...profileData,
      location: result.display_name,
      latitude: parseFloat(result.lat),
      longitude: parseFloat(result.lon)
    });
    setShowDropdown(false);
  };

  return (
      <div className="w-full max-w-[1600px] mx-auto border-4 border-green-400 alien-glow p-8 my-4 bg-black/80 backdrop-blur-sm">
        <h2 className="text-5xl mb-8 text-green-400 text-center alien-glow font-sevastopol">
          IDENTITY CONFIGURATION
        </h2>

        <div className="flex gap-8">
          {/* Left Column: Photo Upload */}
          <div className="w-1/3 flex flex-col items-center">
            <div className="w-64 h-64 border-4 border-green-500 mb-4 relative overflow-hidden group">
              <img
                  src={getPreviewUrl()}
                  alt="Profile Preview"
                  className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-green-900/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                <p className="text-green-300 font-bold font-sevastopol">UPLOAD_NEW</p>
              </div>
            </div>

            <label className="cursor-pointer border-4 border-green-500 bg-green-900/30 hover:bg-green-600 hover:text-black text-green-400 px-6 py-2 font-bold transition-all font-sevastopol">
              SELECT IMAGE
              <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
              />
            </label>
          </div>

          {/* Right Column: Inputs */}
          <div className="flex-1 space-y-6">

            {/* Name Input */}
            <div>
              <label className="block text-2xl text-green-400 mb-2 font-sevastopol">FULL DESIGNATION (NAME)</label>
              <input
                  type="text"
                  value={profileData.name}
                  onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                  className="w-full bg-black/50 border-4 border-green-500 p-4 text-2xl text-green-300 focus:outline-none focus:border-green-300 font-sevastopol placeholder-green-800"
                  placeholder="ENTER NAME..."
              />
            </div>

            {/* 🌍 Location Search Input */}
            <div className="relative">
              <label className="block text-2xl text-green-400 mb-2 font-sevastopol">SECTOR LOCATION</label>
              <div className="flex gap-2">
                <input
                    type="text"
                    value={profileData.location}
                    onChange={(e) => setProfileData({ ...profileData, location: e.target.value })}
                    onKeyDown={(e) => e.key === "Enter" && handleLocationSearch()}
                    className="flex-1 bg-black/50 border-4 border-green-500 p-4 text-2xl text-green-300 focus:outline-none focus:border-green-300 font-sevastopol placeholder-green-800"
                    placeholder="ENTER CITY..."
                />
                <button
                    onClick={handleLocationSearch}
                    disabled={isScanning}
                    className="border-4 border-green-500 bg-green-900/30 hover:bg-green-600 text-green-300 hover:text-black px-6 font-bold font-sevastopol min-w-[140px]"
                >
                  {isScanning ? "SCANNING..." : "SCAN"}
                </button>
              </div>

              {/* Coordinates Display (Visual Confirmation) */}
              {profileData.latitude !== undefined && profileData.longitude !== undefined && (
                  <p className="text-green-600 text-sm mt-1 font-mono">
                    COORDS LOCKED: {profileData.latitude.toFixed(4)}, {profileData.longitude.toFixed(4)}
                  </p>
              )}

              {/* Dropdown Results */}
              {showDropdown && geoResults.length > 0 && (
                  <div className="absolute z-50 w-full mt-2 bg-black border-4 border-green-500 max-h-60 overflow-y-auto">
                    {geoResults.map((result, index) => (
                        <div
                            key={index}
                            onClick={() => selectLocation(result)}
                            className="p-3 hover:bg-green-900/50 cursor-pointer text-green-300 font-sevastopol border-b border-green-900 last:border-0"
                        >
                          {result.display_name}
                        </div>
                    ))}
                  </div>
              )}
            </div>

            {/* Bio Input */}
            <div>
              <label className="block text-2xl text-green-400 mb-2 font-sevastopol">BIOGRAPHICAL DATA</label>
              <textarea
                  value={profileData.bio}
                  onChange={(e) => setProfileData({ ...profileData, bio: e.target.value })}
                  className="w-full h-32 bg-black/50 border-4 border-green-500 p-4 text-xl text-green-300 focus:outline-none focus:border-green-300 font-sevastopol placeholder-green-800 resize-none"
                  placeholder="ENTER BIO..."
              />
            </div>

            <div className="flex justify-end pt-4">
              <button
                  onClick={onNext}
                  disabled={!profileData.name || !profileData.location}
                  className="border-4 border-green-500 bg-green-600 hover:bg-green-500 text-black px-8 py-3 text-2xl font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed font-sevastopol"
              >
                INITIATE PHASE 2
              </button>
            </div>
          </div>
        </div>
      </div>
  );
}

export default Step1BasicInfo;