import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AlienBackground from "../components/alien-background";
import "../styles/crt-effect.css";
import type { Movie } from "../types/types.ts";

interface UserData {
  id: number;
  name: string;
  profilePictureUrl: string | null;
  online: boolean;
  lastSeen: string | null;
}

interface ProfileData {
  location: string;
  bio: string;
}

interface BioData {
  favoriteMovies: number[];
  dislikedMovies: number[];
}

interface EnrichedProfile {
  id: number;
  name: string;
  profilePicture: string | null;
  location: string;
  bio: string;
  favoriteMovies: Movie[];
  dislikedMovies: Movie[];
  isOnline: boolean;
  lastSeen: string | null;
}


function UserProfile() {
  const navigate = useNavigate();
  const { userId } = useParams<{ userId: string }>();

  const [profileData, setProfileData] = useState<EnrichedProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const getDisplayImage = (pic: string | null) => {
    if (!pic) return "/default-alien-avatar.png";
    if (pic.startsWith("http")) return pic;
    return `http://localhost:9090/user-photos/${pic}`;
  };

  // Fetch movie details helper
  const fetchMovieDetails = async (id: number): Promise<Movie> => {
    try {
      const resp = await fetch(`http://localhost:9090/api/movies/${id}`);
      if (!resp.ok)
        return { id, title: `Unknown ID: ${id}`, posterUrl: "", year: "N/A" };
      const movieData = await resp.json();
      return {
        id: movieData.id,
        title: movieData.title,
        posterUrl: `https://image.tmdb.org/t/p/w300${movieData.poster_path}`,
        year: movieData.release_date
          ? new Date(movieData.release_date).getFullYear()
          : "N/A",
      };
    } catch {
      return { id, title: `Unknown ID: ${id}`, posterUrl: "", year: "N/A" };
    }
  };


  useEffect(() => {
    const fetchProfile = async () => {
      if (!userId) {
        setError("No user ID provided");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const token = localStorage.getItem("authToken");
        const headers = {
          Authorization: `Bearer ${token}`,
        };

        // Fetch all three endpoints in parallel per requirements
        const [userResp, profileResp, bioResp] = await Promise.all([
          fetch(`http://localhost:9090/api/users/${userId}`, { headers }),
          fetch(`http://localhost:9090/api/users/${userId}/profile`, {
            headers,
          }),
          fetch(`http://localhost:9090/api/users/${userId}/bio`, { headers }),
        ]);

        // If any endpoint returns 404, user not accessible
        if (!userResp.ok || !profileResp.ok || !bioResp.ok) {
          setError("PROFILE NOT FOUND OR NOT ACCESSIBLE");
          setLoading(false);
          return;
        }

        const userData: UserData = await userResp.json();
        const profileDataResp: ProfileData = await profileResp.json();
        const bioData: BioData = await bioResp.json();

        // Fetch movie details
        const [likedMovies, dislikedMovies] = await Promise.all([
          Promise.all((bioData.favoriteMovies || []).map(fetchMovieDetails)),
          Promise.all((bioData.dislikedMovies || []).map(fetchMovieDetails)),
        ]);


        setProfileData({
          id: userData.id,
          name: userData.name,
          profilePicture: userData.profilePictureUrl,
          location: profileDataResp.location,
          bio: profileDataResp.bio,
          favoriteMovies: likedMovies,
          dislikedMovies: dislikedMovies,
          isOnline: userData.online,
          lastSeen: userData.lastSeen,
        });
      } catch (err) {
        console.error("Error fetching profile:", err);
        setError("FAILED TO LOAD PROFILE DATA");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [userId]);


  const handleDisconnect = async () => {
    if (!userId) return;

    const confirmed = window.confirm(
      "Are you sure you want to disconnect from this user?"
    );
    if (!confirmed) return;

    setActionLoading(true);
    try {
      const resp = await fetch(
        `http://localhost:9090/api/connections/${userId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
        }
      );

      if (resp.ok) {
        alert("Link severed. Returning to dashboard.");
        navigate("/dashboard");
      } else {
        alert("Failed to disconnect");
      }
    } catch (err) {
      console.error("Error disconnecting:", err);
      alert("Error disconnecting");
    } finally {
      setActionLoading(false);
    }
  };

  const handleStartChat = () => {
    if (!userId) return;
    navigate(`/chat/${userId}`);
  };

  // Render action buttons based on connection status
  const renderActionButtons = () => {
    if (actionLoading) {
      return (
        <div className="text-2xl text-green-400 alien-glow animate-pulse font-sevastopol">
          PROCESSING...
        </div>
      );
    }

    return (
      <div className="flex gap-4">
        <button
          onClick={handleStartChat}
          className="border-4 border-blue-500 bg-blue-600 hover:bg-blue-700 px-8 py-3 text-black hover:text-white text-2xl font-bold alien-glow transition-all transform hover:scale-105 font-sevastopol"
        >
          START CHAT
        </button>
        <button
          onClick={handleDisconnect}
          className="border-4 border-red-500 bg-red-900/50 hover:bg-red-700 px-6 py-3 text-red-300 hover:text-white text-xl font-bold alien-glow-red transition-all font-sevastopol"
        >
          DISCONNECT
        </button>
      </div>
    );
  };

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

  if (error || !profileData) {
    return (
      <>
        <AlienBackground />
        <div className="min-h-screen flex flex-col items-center justify-center gap-6">
          <p
            className="text-4xl text-red-400 alien-glow-red text-center"
            style={{ fontFamily: "Sevastopol Interface" }}
          >
            {error || "PROFILE NOT FOUND"}
          </p>
          <button
            onClick={() => navigate("/dashboard")}
            className="border-4 border-green-500 bg-green-900/50 hover:bg-green-700 px-8 py-3 text-green-300 hover:text-white text-2xl font-bold alien-glow transition-all"
            style={{ fontFamily: "Sevastopol Interface" }}
          >
            BACK TO MAINPAGE
          </button>
        </div>
      </>
    );
  }

  return (
    <>
      <AlienBackground />

      <div className="min-h-screen p-8 relative z-10">
        <div className="max-w-7xl mx-auto">
          {/* Top Navigation */}
          <div className="mb-8 flex justify-between items-center">
            <button
              onClick={() => navigate(-1)}
              className="border-4 border-green-500 bg-green-900/50 hover:bg-green-700 px-6 py-3 text-green-300 hover:text-white text-xl font-bold alien-glow transition-all font-sevastopol"
            >
              ← BACK
            </button>

            {renderActionButtons()}
          </div>

          {/* Profile Content */}
          <div className="w-full max-w-[1600px] mx-auto border-4 border-green-400 alien-glow p-8 bg-black/80 backdrop-blur-sm">
            <h2 className="text-5xl mb-8 text-green-400 text-center alien-glow font-sevastopol">
              User Profile
            </h2>

            <div className="flex gap-8 mb-8">
              {/* Left Side - Profile Picture and Movies */}
              <div className="flex-shrink-0 w-[350px]">
                <div className="mb-8">
                  <p className="font-bold text-3xl mb-4 text-green-400 font-sevastopol">
                    Profile Picture:
                  </p>
                  <img
                    src={getDisplayImage(profileData.profilePicture)}
                    className="w-64 h-64 object-cover border-4 border-green-500 alien-glow"
                    alt="User Profile"
                  />
                </div>

                <div className="space-y-6">
                  {/* Liked Movies Section */}
                  <div>
                    <p className="text-3xl text-green-400 font-sevastopol mb-2">
                      LIKED MOVIES:
                    </p>
                    {profileData.favoriteMovies.length > 0 ? (
                      <ul className="list-disc list-inside space-y-2">
                        {profileData.favoriteMovies.map(
                          (movie: Movie, index: number) => (
                            <li
                              key={index}
                              className="text-xl text-green-300 font-sevastopol"
                            >
                              {movie.title} ({movie.year})
                            </li>
                          )
                        )}
                      </ul>
                    ) : (
                      <p className="text-lg text-green-300/50 font-sevastopol italic">
                        No liked movies
                      </p>
                    )}
                  </div>

                  {/* Disliked Movies Section */}
                  <div>
                    <p className="text-3xl text-orange-500 alien-glow-red font-sevastopol mb-2">
                      DISLIKED MOVIES:
                    </p>
                    {profileData.dislikedMovies.length > 0 ? (
                      <ul className="list-disc list-inside space-y-2">
                        {profileData.dislikedMovies.map(
                          (movie: Movie, index: number) => (
                            <li
                              key={index}
                              className="text-xl text-orange-400 alien-glow-red font-sevastopol"
                            >
                              {movie.title} ({movie.year})
                            </li>
                          )
                        )}
                      </ul>
                    ) : (
                      <p className="text-lg text-orange-300/50 font-sevastopol italic">
                        No disliked movies
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Side - Info Fields */}
              <div className="flex-1 space-y-6 min-w-0">
                <div>
                  <div className="flex items-center gap-4 mb-2">
                    <p className="font-bold text-3xl text-green-400 font-sevastopol">
                      Name:
                    </p>
                    <div className={`w-4 h-4 rounded-full ${profileData.isOnline ? "bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.8)]" : "bg-gray-600"}`} title={profileData.isOnline ? "Online" : "Offline"} />
                    {!profileData.isOnline && profileData.lastSeen && (
                      <span className="text-lg text-green-700 font-sevastopol italic">
                        (LAST SEEN: {new Date(profileData.lastSeen).toLocaleString()})
                      </span>
                    )}
                  </div>
                  <div className="border-4 border-green-500 p-4 bg-black/50 rounded-lg text-2xl w-full text-green-300 font-sevastopol">
                    {profileData.name}
                  </div>
                </div>

                <div>
                  <p className="font-bold text-3xl mb-2 text-green-400 font-sevastopol">
                    Location:
                  </p>
                  <div className="border-4 border-green-500 p-4 bg-black/50 rounded-lg text-2xl w-full text-green-300 font-sevastopol">
                    {profileData.location}
                  </div>
                </div>

                <div>
                  <p className="font-bold text-3xl mb-2 text-green-400 font-sevastopol">
                    Bio:
                  </p>
                  <div className="border-4 border-green-500 p-4 bg-black/50 rounded-lg text-xl h-[300px] w-full overflow-y-auto text-green-300 font-sevastopol whitespace-pre-wrap">
                    {profileData.bio || "No bio provided"}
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

export default UserProfile;