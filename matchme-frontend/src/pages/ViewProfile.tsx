import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import AlienBackground from "../components/alien-background";
import "../styles/crt-effect.css";
import { userService } from "../api/userService.ts";
import type { ProfileData, Movie } from "../types/types.ts";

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

        const fetchMovieDetails = async (id: number): Promise<Movie> => {
          const resp = await fetch(`http://localhost:9090/api/movies/${id}`);
          if (!resp.ok)
            return {
              id,
              title: `Unknown ID: ${id}`,
              posterUrl: "",
              year: "N/A",
            };
          const movieData = await resp.json();
          return {
            id: movieData.id,
            title: movieData.title,
            posterUrl: `https://image.tmdb.org/t/p/w300${movieData.poster_path}`,
            year: movieData.release_date
              ? new Date(movieData.release_date).getFullYear()
              : "N/A",
          };
        };

        const [likedObjects, dislikedObjects] = await Promise.all([
          Promise.all((data.likedMovies || []).map(fetchMovieDetails)),
          Promise.all((data.dislikedMovies || []).map(fetchMovieDetails)),
        ]);

        setProfileData({
          name: `${data.firstName} ${data.lastName}`,
          profilePicture: data.profilePictureUrl,
          location: data.location || "Unknown",
          likedMovies: likedObjects,
          dislikedMovies: dislikedObjects,
          bio: data.bio || "",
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
        <div className="min-h-screen flex items-center justify-center px-4">
          <p
            className="text-2xl md:text-3xl lg:text-4xl text-green-400 alien-glow animate-pulse text-center"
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
        <div className="min-h-screen flex flex-col items-center justify-center gap-4 md:gap-6 px-4">
          <p
            className="text-2xl md:text-3xl lg:text-4xl text-red-400 alien-glow-red text-center"
            style={{ fontFamily: "Sevastopol Interface" }}
          >
            NO PROFILE FOUND
          </p>
          <p
            className="text-lg md:text-xl lg:text-2xl text-green-300 text-center"
            style={{ fontFamily: "Sevastopol Interface" }}
          >
            Create your profile to get started
          </p>
          <div className="flex flex-col sm:flex-row gap-3 md:gap-4 w-full max-w-md">
            <button
              onClick={() => navigate("/ProfileSetup")}
              className="border-2 md:border-4 border-green-500 bg-green-600 hover:bg-green-700 px-6 md:px-8 py-2 md:py-3 text-black hover:text-white text-lg md:text-xl lg:text-2xl font-bold alien-glow transition-all"
              style={{ fontFamily: "Sevastopol Interface" }}
            >
              CREATE PROFILE
            </button>
            <button
              onClick={() => navigate("/dashboard")}
              className="border-2 md:border-4 border-green-500 bg-green-900/50 hover:bg-green-700 px-6 md:px-8 py-2 md:py-3 text-green-300 hover:text-white text-lg md:text-xl lg:text-2xl font-bold alien-glow transition-all"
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

      <div className="min-h-screen p-4 md:p-8 relative z-10">
        <div className="max-w-7xl mx-auto">
          {/* Top Buttons - Responsive */}
          <div className="mb-4 md:mb-8 flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 md:gap-4">
            <button
              onClick={() => navigate("/dashboard")}
              className="border-2 md:border-4 border-green-500 bg-green-900/50 hover:bg-green-700 px-4 md:px-6 py-2 md:py-3 text-green-300 hover:text-white text-base md:text-lg lg:text-xl font-bold alien-glow transition-all"
              style={{ fontFamily: "Sevastopol Interface" }}
            >
              ← BACK TO MAINPAGE
            </button>

            <button
              onClick={() => navigate("/EditProfile")}
              className="border-2 md:border-4 border-green-500 bg-green-600 hover:bg-green-700 px-6 md:px-8 py-2 md:py-3 text-black hover:text-white text-lg md:text-xl lg:text-2xl font-bold alien-glow transition-all transform hover:scale-105"
              style={{ fontFamily: "Sevastopol Interface" }}
            >
              EDIT PROFILE
            </button>
          </div>

          {/* Main Profile Container - Responsive */}
          <div className="w-full max-w-[1600px] mx-auto border-2 md:border-4 border-green-400 alien-glow p-4 md:p-8 bg-black/80 backdrop-blur-sm">
            <h2
              className="text-3xl md:text-4xl lg:text-5xl mb-4 md:mb-8 text-green-400 text-center alien-glow"
              style={{ fontFamily: "Sevastopol Interface" }}
            >
              Your Profile
            </h2>

            {/* Mobile: Stack vertically, Desktop: Side by side */}
            <div className="flex flex-col lg:flex-row gap-6 md:gap-8 mb-4 md:mb-8">
              {/* Left Side - Profile Picture and Movies */}
              <div className="w-full lg:w-[350px] flex-shrink-0">
                {/* Profile Picture */}
                {profileData.profilePicture && (
                  <div className="mb-6 md:mb-8">
                    <p
                      className="font-bold text-xl md:text-2xl lg:text-3xl mb-3 md:mb-4 text-green-400"
                      style={{ fontFamily: "Sevastopol Interface" }}
                    >
                      Profile Picture:
                    </p>
                    <img
                      src={getDisplayImage(profileData.profilePicture)}
                      className="w-48 h-48 md:w-64 md:h-64 mx-auto lg:mx-0 object-cover border-2 md:border-4 border-green-500 alien-glow"
                      alt="User Profile"
                    />
                  </div>
                )}

                {/* Movies Section */}
                <div className="space-y-4 md:space-y-6">
                  {/* Liked Movies */}
                  <div>
                    <p
                      className="text-xl md:text-2xl lg:text-3xl text-green-400 mb-2"
                      style={{ fontFamily: "Sevastopol Interface" }}
                    >
                      LIKED_MDS:
                    </p>
                    <ul className="list-disc list-inside space-y-1 md:space-y-2">
                      {profileData.likedMovies.map(
                        (movie: Movie, index: number) => (
                          <li
                            key={index}
                            className="text-base md:text-lg lg:text-xl text-green-300"
                            style={{ fontFamily: "Sevastopol Interface" }}
                          >
                            {movie.title} ({movie.year})
                          </li>
                        )
                      )}
                    </ul>
                  </div>

                  {/* Disliked Movies */}
                  <div>
                    <p
                      className="text-xl md:text-2xl lg:text-3xl text-orange-500 alien-glow-red mb-2"
                      style={{ fontFamily: "Sevastopol Interface" }}
                    >
                      DISLIKED_MDS:
                    </p>
                    <ul className="list-disc list-inside space-y-1 md:space-y-2">
                      {profileData.dislikedMovies.map(
                        (movie: Movie, index: number) => (
                          <li
                            key={index}
                            className="text-base md:text-lg lg:text-xl text-orange-400 alien-glow-red"
                            style={{ fontFamily: "Sevastopol Interface" }}
                          >
                            {movie.title} ({movie.year})
                          </li>
                        )
                      )}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Right Side - Info Fields */}
              <div className="flex-1 space-y-4 md:space-y-6 min-w-0">
                {/* Name */}
                <div>
                  <p
                    className="font-bold text-xl md:text-2xl lg:text-3xl mb-2 text-green-400"
                    style={{ fontFamily: "Sevastopol Interface" }}
                  >
                    Name:
                  </p>
                  <div
                    className="border-2 md:border-4 border-green-500 p-3 md:p-4 bg-black/50 rounded-lg text-lg md:text-xl lg:text-2xl w-full text-green-300 break-words"
                    style={{ fontFamily: "Sevastopol Interface" }}
                  >
                    {profileData.name}
                  </div>
                </div>

                {/* Location */}
                <div>
                  <p
                    className="font-bold text-xl md:text-2xl lg:text-3xl mb-2 text-green-400"
                    style={{ fontFamily: "Sevastopol Interface" }}
                  >
                    Location:
                  </p>
                  <div
                    className="border-2 md:border-4 border-green-500 p-3 md:p-4 bg-black/50 rounded-lg text-lg md:text-xl lg:text-2xl w-full text-green-300 break-words"
                    style={{ fontFamily: "Sevastopol Interface" }}
                  >
                    {profileData.location}
                  </div>
                </div>

                {/* Bio */}
                <div>
                  <p
                    className="font-bold text-xl md:text-2xl lg:text-3xl mb-2 text-green-400"
                    style={{ fontFamily: "Sevastopol Interface" }}
                  >
                    Bio:
                  </p>
                  <div
                    className="border-2 md:border-4 border-green-500 p-3 md:p-4 bg-black/50 rounded-lg text-base md:text-lg lg:text-xl h-[200px] md:h-[250px] lg:h-[300px] w-full overflow-y-auto text-green-300 whitespace-pre-wrap break-words"
                    style={{ fontFamily: "Sevastopol Interface" }}
                  >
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