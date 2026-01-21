import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AlienBackground from "../components/alien-background";
import "../styles/crt-effect.css";
import type { Movie, Actor } from "../types/types.ts";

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
  favoriteGenres: string[];
  dislikedGenres: string[];
  favoriteActors: number[];
  dislikedActors: number[];
}

interface EnrichedProfile {
  id: number;
  name: string;
  profilePicture: string | null;
  location: string;
  bio: string;
  favoriteMovies: Movie[];
  dislikedMovies: Movie[];
  favoriteGenres: string[];
  dislikedGenres: string[];
  favoriteActors: Actor[];
  dislikedActors: Actor[];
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

  const fetchActorDetails = async (id: number): Promise<Actor> => {
    try {
      const resp = await fetch(`http://localhost:9090/api/movies/actors/${id}`);
      if (!resp.ok)
        return { id, name: `Unknown ID: ${id}`, profilePath: "" };
      const actorData = await resp.json();
      return {
        id: actorData.id,
        name: actorData.name,
        profilePath: actorData.profile_path ? `https://image.tmdb.org/t/p/w300${actorData.profile_path}` : "https://via.placeholder.com/300x450?text=No+Photo"
      };
    } catch {
      return { id, name: `Unknown ID: ${id}`, profilePath: "" };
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

        // Fetch details
        const [likedMovies, dislikedMovies, favActors, dislikedActors] = await Promise.all([
          Promise.all((bioData.favoriteMovies || []).map(fetchMovieDetails)),
          Promise.all((bioData.dislikedMovies || []).map(fetchMovieDetails)),
          Promise.all((bioData.favoriteActors || []).map(fetchActorDetails)),
          Promise.all((bioData.dislikedActors || []).map(fetchActorDetails)),
        ]);


        setProfileData({
          id: userData.id,
          name: userData.name,
          profilePicture: userData.profilePictureUrl,
          location: profileDataResp.location,
          bio: profileDataResp.bio,
          favoriteMovies: likedMovies,
          dislikedMovies: dislikedMovies,
          favoriteGenres: bioData.favoriteGenres || [],
          dislikedGenres: bioData.dislikedGenres || [],
          favoriteActors: favActors,
          dislikedActors: dislikedActors,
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
              {/* Left Side - Profile Picture and Content */}
              <div className="flex-shrink-0 w-[400px]">
                <div className="mb-8">
                  <p className="font-bold text-3xl mb-4 text-green-400 font-sevastopol">
                    Profile Picture:
                  </p>
                  <img
                    src={getDisplayImage(profileData.profilePicture)}
                    className="w-full h-80 object-cover border-4 border-green-500 alien-glow"
                    alt="User Profile"
                  />
                </div>

                {/* Movies Section */}
                <div className="space-y-8 mb-8">
                  <div>
                    <p className="text-3xl text-green-400 font-sevastopol mb-3 border-b-2 border-green-900 pb-1">
                      LIKED MOVIES:
                    </p>
                    {profileData.favoriteMovies.length > 0 ? (
                      <ul className="list-disc list-inside space-y-2">
                        {profileData.favoriteMovies.map((movie: Movie, index: number) => (
                          <li key={index} className="text-xl text-green-300 font-sevastopol">
                            {movie.title} ({movie.year})
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-lg text-green-300/50 font-sevastopol italic pl-4">No Liked Movies</p>
                    )}
                  </div>

                  <div>
                    <p className="text-3xl text-orange-500 alien-glow-red font-sevastopol mb-3 border-b-2 border-orange-900 pb-1">
                      DISLIKED MOVIES:
                    </p>
                    {profileData.dislikedMovies.length > 0 ? (
                      <ul className="list-disc list-inside space-y-2">
                        {profileData.dislikedMovies.map((movie: Movie, index: number) => (
                          <li key={index} className="text-xl text-orange-400 alien-glow-red font-sevastopol">
                            {movie.title} ({movie.year})
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-lg text-orange-300/50 font-sevastopol italic pl-4">No Aversions recorded</p>
                    )}
                  </div>
                </div>

                {/* Actors Section */}
                <div className="space-y-8">
                  <div>
                    <p className="text-3xl text-green-400 font-sevastopol mb-3 border-b-2 border-green-900 pb-1">
                      FAVORITE ACTORS:
                    </p>
                    {profileData.favoriteActors.length > 0 ? (
                      <ul className="list-disc list-inside space-y-2">
                        {profileData.favoriteActors.map((actor: Actor, index: number) => (
                          <li key={index} className="text-xl text-green-300 font-sevastopol">
                            {actor.name}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-lg text-green-300/50 font-sevastopol italic pl-4">None Selected</p>
                    )}
                  </div>

                  <div>
                    <p className="text-3xl text-orange-500 alien-glow-red font-sevastopol mb-3 border-b-2 border-orange-900 pb-1">
                      DISLIKED ACTORS:
                    </p>
                    {profileData.dislikedActors.length > 0 ? (
                      <ul className="list-disc list-inside space-y-2">
                        {profileData.dislikedActors.map((actor: Actor, index: number) => (
                          <li key={index} className="text-xl text-orange-400 alien-glow-red font-sevastopol">
                            {actor.name}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-lg text-orange-300/50 font-sevastopol italic pl-4">None Selected</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Side - Genres and Bio */}
              <div className="flex-1 space-y-8 min-w-0">
                {/* Basic Info */}
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <p className="font-bold text-4xl text-green-400 font-sevastopol">Name:</p>
                    <div className={`w-6 h-6 rounded-full ${profileData.isOnline ? "bg-green-500 shadow-[0_0_12px_rgba(34,197,94,0.9)]" : "bg-gray-600"}`} title={profileData.isOnline ? "Online" : "Offline"} />
                    {!profileData.isOnline && profileData.lastSeen && (
                      <span className="text-xl text-green-800 font-sevastopol italic">
                        (LAST SEEN: {new Date(profileData.lastSeen).toLocaleString()})
                      </span>
                    )}
                  </div>
                  <div className="border-4 border-green-500 p-6 bg-black/50 text-4xl text-green-300 font-sevastopol alien-glow">
                    {profileData.name}
                  </div>
                </div>

                <div>
                  <p className="font-bold text-3xl mb-3 text-green-400 font-sevastopol">Location:</p>
                  <div className="border-4 border-green-500 p-4 bg-black/50 text-2xl text-green-300 font-sevastopol">
                    {profileData.location}
                  </div>
                </div>

                {/* Genres Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div>
                    <p className="text-2xl text-green-400 font-sevastopol mb-3 border-b-2 border-green-900 pb-1 uppercase tracking-tighter">Liked Genres:</p>
                    <div className="flex flex-wrap gap-2">
                      {profileData.favoriteGenres.length > 0 ? profileData.favoriteGenres.map(g => (
                        <span key={g} className="px-3 py-1 border-2 border-green-500 bg-green-900/30 text-green-300 text-lg font-sevastopol uppercase tracking-widest">{g}</span>
                      )) : <span className="text-green-800 italic font-sevastopol">N/A</span>}
                    </div>
                  </div>
                  <div>
                    <p className="text-2xl text-orange-500 alien-glow-red font-sevastopol mb-3 border-b-2 border-orange-900 pb-1 uppercase tracking-tighter">Disliked Genres:</p>
                    <div className="flex flex-wrap gap-2">
                      {profileData.dislikedGenres.length > 0 ? profileData.dislikedGenres.map(g => (
                        <span key={g} className="px-3 py-1 border-2 border-orange-500 bg-orange-900/30 text-orange-400 text-lg font-sevastopol uppercase tracking-widest alien-glow-red">{g}</span>
                      )) : <span className="text-orange-900 italic font-sevastopol">None</span>}
                    </div>
                  </div>
                </div>

                <div>
                  <p className="font-bold text-3xl mb-3 text-green-400 font-sevastopol">Bio:</p>
                  <div className="border-4 border-green-500 p-6 bg-black/50 h-[350px] overflow-y-auto text-2xl text-green-300 font-sevastopol whitespace-pre-wrap leading-relaxed">
                    {profileData.bio || "ACCESSING NEURAL FILES... BIO DATA MISSING."}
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