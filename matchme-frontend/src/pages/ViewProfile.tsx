import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import AlienBackground from "../components/alien-background";
import "../styles/crt-effect.css";
import {userService} from "../api/userService.ts";

interface DisplayProfile {
  name: string;
  location: string;
  bio: string;
  profilePicture: string | null; // Changed to string
  likedMovies: string[];
  dislikedMovies: string[];
}

function ViewProfile() {
  const navigate = useNavigate();
  const [profileData, setProfileData] = useState<DisplayProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const getDisplayImage = (picFilename: string | null) => {
    if (!picFilename) return "/default-alien-avatar.png";
    return `http://localhost:9090/user-photos/${picFilename}`;
  };

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const data = await userService.getMyProfile();

        setProfileData({
          name: `${data.firstName} ${data.lastName}`,
          profilePicture: data.profilePictureUrl,
          location: data.location || "Unknown",
          likedMovies: data.likedMovies || [],
          dislikedMovies: data.dislikedMovies || [],
          bio: data.bio || ""
        });
      } catch (err) {
        console.error("Fetch failed:", err);
        setProfileData(null);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  if (loading) {
    return (
        <>
          <AlienBackground />
          <div className="min-h-screen flex items-center justify-center">
            <p
                className="text-4xl text-green-400 alien-glow animate-pulse"
                style={{ fontFamily: "Sevastopol Interface" }}
            >
              LOADING PROFILE...
            </p>
          </div>
        </>
    );
  }

  if (!profileData) {
    return (
        <>
          <AlienBackground />
          <div className="min-h-screen flex flex-col items-center justify-center gap-6">
            <p
                className="text-4xl text-red-400 alien-glow-red text-center"
                style={{ fontFamily: "Sevastopol Interface" }}
            >
              NO PROFILE FOUND
            </p>
            <p
                className="text-2xl text-green-300 text-center"
                style={{ fontFamily: "Sevastopol Interface" }}
            >
              Create your profile to get started
            </p>
            <div className="flex gap-4">
              <button
                  onClick={() => navigate("/ProfileSetup")}
                  className="border-4 border-green-500 bg-green-600 hover:bg-green-700 px-8 py-3 text-black hover:text-white text-2xl font-bold alien-glow transition-all"
                  style={{ fontFamily: "Sevastopol Interface" }}
              >
                CREATE PROFILE
              </button>
              <button
                  onClick={() => navigate("/dashboard")}
                  className="border-4 border-green-500 bg-green-900/50 hover:bg-green-700 px-8 py-3 text-green-300 hover:text-white text-2xl font-bold alien-glow transition-all"
                  style={{ fontFamily: "Sevastopol Interface" }}
              >
                BACK TO MAINPAGE
              </button>
            </div>
          </div>
        </>
    );
  }

  return (
      <>
        <AlienBackground />

        <div className="min-h-screen p-8 relative z-10">
          <div className="max-w-7xl mx-auto">
            {/* Top Buttons */}
            <div className="mb-8 flex justify-between items-center">
              <button
                  onClick={() => navigate("/dashboard")}
                  className="border-4 border-green-500 bg-green-900/50 hover:bg-green-700 px-6 py-3 text-green-300 hover:text-white text-xl font-bold alien-glow transition-all"
                  style={{ fontFamily: "Sevastopol Interface" }}
              >
                ← BACK TO MAINPAGE
              </button>

              <button
                  onClick={() => navigate("/EditProfile")}
                  className="border-4 border-green-500 bg-green-600 hover:bg-green-700 px-8 py-3 text-black hover:text-white text-2xl font-bold alien-glow transition-all transform hover:scale-105"
                  style={{ fontFamily: "Sevastopol Interface" }}
              >
                EDIT PROFILE
              </button>
            </div>

            <div className="w-full max-w-[1600px] mx-auto border-4 border-green-400 alien-glow p-8 bg-black/80 backdrop-blur-sm">
              <h2
                  className="text-5xl mb-8 text-green-400 text-center alien-glow"
                  style={{ fontFamily: "Sevastopol Interface" }}
              >
                Your Profile
              </h2>

              <div className="flex gap-8 mb-8">
                {/* Left Side - Profile Picture */}
                <div className="flex-shrink-0 w-[350px]">
                  {profileData.profilePicture && (
                      <div>
                        <p
                            className="font-bold text-3xl mb-4 text-green-400"
                            style={{ fontFamily: "Sevastopol Interface" }}
                        >
                          Profile Picture:
                        </p>
                        <img
                            src={getDisplayImage(profileData.profilePicture)}
                            className="border-4 border-green-500 alien-glow"
                            alt="User Profile"
                        />
                      </div>
                  )}

                  <div className="mt-8">
                    {/* Liked Movies */}
                    <div className="mb-6">
                      <p
                          className="font-bold text-3xl mb-3 text-green-400"
                          style={{ fontFamily: "Sevastopol Interface" }}
                      >
                        Movies you like:
                      </p>
                      {profileData.likedMovies.length > 0 ? (
                          <ul className="list-disc list-inside space-y-2">
                            {profileData.likedMovies.map((movie, index) => (
                                <li
                                    key={index}
                                    className="text-xl text-green-300"
                                    style={{ fontFamily: "Sevastopol Interface" }}
                                >
                                  {movie}
                                </li>
                            ))}
                          </ul>
                      ) : (
                          <p className="text-green-600 text-xl" style={{ fontFamily: "Sevastopol Interface" }}>
                            No liked movies yet
                          </p>
                      )}
                    </div>

                    {/* Disliked Movies */}
                    <div>
                      <p
                          className="font-bold text-3xl mb-3 text-red-400 alien-glow-red"
                          style={{ fontFamily: "Sevastopol Interface" }}
                      >
                        Movies you dislike:
                      </p>
                      {profileData.dislikedMovies.length > 0 ? (
                          <ul className="list-disc list-inside space-y-2">
                            {profileData.dislikedMovies.map((movie, index) => (
                                <li
                                    key={index}
                                    className="text-xl text-red-300 alien-glow-red"
                                    style={{ fontFamily: "Sevastopol Interface" }}
                                >
                                  {movie}
                                </li>
                            ))}
                          </ul>
                      ) : (
                          <p className="text-red-600 text-xl" style={{ fontFamily: "Sevastopol Interface" }}>
                            No disliked movies yet
                          </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right Side - Info Fields */}
                <div className="flex-1 space-y-6 min-w-0">
                  <div>
                    <p className="font-bold text-3xl mb-2 text-green-400" style={{ fontFamily: "Sevastopol Interface" }}>
                      Name:
                    </p>
                    <div className="border-4 border-green-500 p-4 bg-black/50 rounded-lg text-2xl w-full text-green-300" style={{ fontFamily: "Sevastopol Interface", wordBreak: "break-word" }}>
                      {profileData.name}
                    </div>
                  </div>

                  <div>
                    <p className="font-bold text-3xl mb-2 text-green-400" style={{ fontFamily: "Sevastopol Interface" }}>
                      Location:
                    </p>
                    <div className="border-4 border-green-500 p-4 bg-black/50 rounded-lg text-2xl w-full text-green-300" style={{ fontFamily: "Sevastopol Interface", wordBreak: "break-word" }}>
                      {profileData.location}
                    </div>
                  </div>

                  <div>
                    <p className="font-bold text-3xl mb-2 text-green-400" style={{ fontFamily: "Sevastopol Interface" }}>
                      Bio:
                    </p>
                    <div className="border-4 border-green-500 p-4 bg-black/50 rounded-lg text-xl h-[300px] w-full overflow-y-auto text-green-300" style={{ fontFamily: "Sevastopol Interface", whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
                      {profileData.bio}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </>
  );
}

export default ViewProfile;