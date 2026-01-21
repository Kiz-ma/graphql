import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import AlienBackground from "../components/alien-background";
import "../styles/crt-effect.css";
import { userService } from "../api/userService.ts";
import type { ProfileData, Movie, Actor } from "../types/types.ts";

function ViewProfile() {
  const navigate = useNavigate();
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);

  const getDisplayImage = (pic: string | File | null) => {
    if (!pic) return "/default-alien-avatar.png";

    if (pic instanceof File) {
      return URL.createObjectURL(pic);
    }
    return `http://localhost:9090/user-photos/${pic}`;
  };

  useEffect(() => {
    const fetchProfileAndMovies = async () => {
      try {
        setLoading(true);
        const data = await userService.getMyProfile();

        // Function to fetch full movie details for a given ID
        const fetchMovieDetails = async (id: number): Promise<Movie> => {
          const resp = await fetch(`http://localhost:9090/api/movies/${id}`);
          if (!resp.ok) return { id, title: `Unknown ID: ${id}`, posterUrl: "", year: "N/A" };
          const movieData = await resp.json();
          return {
            id: movieData.id,
            title: movieData.title,
            posterUrl: `https://image.tmdb.org/t/p/w300${movieData.poster_path}`,
            year: movieData.release_date ? new Date(movieData.release_date).getFullYear().toString() : "N/A"
          };
        };

        const fetchActorDetails = async (id: number): Promise<Actor> => {
          const resp = await fetch(`http://localhost:9090/api/movies/actors/${id}`);
          if (!resp.ok) return { id: id.toString(), name: `ID: ${id}`, profilePath: "" };
          const actorData = await resp.json();
          return {
            id: actorData.id.toString(),
            name: actorData.name,
            profilePath: actorData.profile_path ? `https://image.tmdb.org/t/p/w300${actorData.profile_path}` : ""
          };
        };

        // Fetch all liked and disliked movie and actor objects in parallel
        const [likedObjects, dislikedObjects, likedActors, dislikedActors] = await Promise.all([
          Promise.all((data.favoriteMovies || []).map(fetchMovieDetails)),
          Promise.all((data.dislikedMovies || []).map(fetchMovieDetails)),
          Promise.all((data.favoriteActors || []).map(fetchActorDetails)),
          Promise.all((data.dislikedActors || []).map(fetchActorDetails)),
        ]);

        setProfileData({
          name: `${data.firstName} ${data.lastName}`,
          profilePicture: data.profilePictureUrl,
          location: data.location || "Unknown",
          favoriteMovies: likedObjects,
          dislikedMovies: dislikedObjects,
          favoriteGenres: data.favoriteGenres || [],
          dislikedGenres: data.dislikedGenres || [],
          favoriteActors: likedActors,
          dislikedActors: dislikedActors,
          bio: data.bio || ""
        });
      } catch (err) {
        console.error("Enrichment failed:", err);
        setProfileData(null);
      } finally {
        setLoading(false);
      }
    };

    fetchProfileAndMovies();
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
          {/* Top Buttons Header Removed per request */}

          <div className="w-full max-w-[1600px] mx-auto border-4 border-green-400 alien-glow p-8 bg-black/80 backdrop-blur-sm">
            <h2 className="text-5xl mb-8 text-green-400 text-center alien-glow font-sevastopol">
              Your Profile
            </h2>

            <div className="flex flex-col lg:flex-row gap-8 mb-8">
              {/* Left Side - Profile Picture and Content */}
              <div className="flex-shrink-0 w-full lg:w-[400px]">
                {profileData.profilePicture && (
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
                )}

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
                <div>
                  <p className="font-bold text-3xl mb-3 text-green-400 font-sevastopol">Name:</p>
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

                <button
                  onClick={() => navigate("/EditProfile")}
                  className="w-full border-4 border-green-500 bg-green-900/50 hover:bg-green-700 p-4 text-green-300 hover:text-white text-3xl font-bold alien-glow transition-all font-sevastopol mt-8"
                >
                  EDIT PROFILE DATA
                </button>
              </div>
            </div>
          </div> {/* Close Border Box */}
        </div> {/* Close Max-w Container */}
      </div> {/* Close Main Padding Div */}
    </>
  );
}
export default ViewProfile;