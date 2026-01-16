import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import AlienBackground from "../components/alien-background";
import "../styles/crt-effect.css";
import type { Movie } from "../types/types.ts";

// Set to true to use mock data for testing, false to use real API
const USE_MOCK_DATA = true;

// Mock data for testing the UI
const MOCK_RECOMMENDATIONS: Recommendation[] = [
  {
    id: 1,
    name: "Zyx-7 from Andromeda",
    profilePicture: null,
    location: "Andromeda Galaxy, Sector 7G",
    bio: "Intergalactic traveler seeking someone to explore the cosmos with. Love sci-fi films and quantum mechanics. My three hearts beat for adventure! 👽✨",
    favoriteMovies: [
      { id: 550, title: "The Matrix", posterUrl: "", year: "1999" },
      { id: 680, title: "Blade Runner", posterUrl: "", year: "1982" },
      { id: 78, title: "Alien", posterUrl: "", year: "1979" },
      { id: 424, title: "The Shining", posterUrl: "", year: "1980" },
      { id: 424, title: "The Shining", posterUrl: "", year: "1980" },
    ],
    dislikedMovies: [
      { id: 19995, title: "Avatar", posterUrl: "", year: "2009" },
      { id: 24428, title: "The Avengers", posterUrl: "", year: "2012" },
    ],
  },
  {
    id: 2,
    name: "Nova-Prime",
    profilePicture: null,
    location: "Mars Colony, Olympus Mons",
    bio: "Former space marine turned philosopher. Looking for deep conversations about existence and horror films. Warning: I take my movie opinions very seriously.",
    favoriteMovies: [
      { id: 807, title: "Se7en", posterUrl: "", year: "1995" },
      { id: 155, title: "The Dark Knight", posterUrl: "", year: "2008" },
      { id: 13, title: "Forrest Gump", posterUrl: "", year: "1994" },
    ],
    dislikedMovies: [
      {
        id: 671,
        title: "Harry Potter and the Philosopher's Stone",
        posterUrl: "",
        year: "2001",
      },
      { id: 2105, title: "Shrek 2", posterUrl: "", year: "2004" },
      { id: 862, title: "Toy Story", posterUrl: "", year: "1995" },
    ],
  },
  {
    id: 3,
    name: "Captain Xenon",
    profilePicture: null,
    location: "Jupiter Station, Europa Base",
    bio: "Starship captain with a passion for classic cinema. I've seen every star system and every Kubrick film. Let's explore together!",
    favoriteMovies: [
      { id: 389, title: "12 Angry Men", posterUrl: "", year: "1957" },
      { id: 240, title: "The Godfather", posterUrl: "", year: "1972" },
      { id: 129, title: "Spirited Away", posterUrl: "", year: "2001" },
      { id: 496243, title: "Parasite", posterUrl: "", year: "2019" },
    ],
    dislikedMovies: [
      {
        id: 299536,
        title: "Avengers: Infinity War",
        posterUrl: "",
        year: "2018",
      },
      {
        id: 118340,
        title: "Guardians of the Galaxy",
        posterUrl: "",
        year: "2014",
      },
    ],
  },
];

interface Recommendation {
  id: number;
  name: string;
  profilePicture: string | null;
  location: string;
  bio: string;
  favoriteMovies: Movie[];
  dislikedMovies: Movie[];
}

function MainPage() {
  const navigate = useNavigate();
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [animating, setAnimating] = useState(false);
  const [swipeDirection, setSwipeDirection] = useState<"left" | "right" | null>(
    null
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const getDisplayImage = (pic: string | null) => {
    if (!pic) return "/default-alien-avatar.png";
    return `http://localhost:9090/user-photos/${pic}`;
  };

  // Fetch movie details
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

  // Fetch recommendations from backend
  useEffect(() => {
    const fetchRecommendations = async () => {
      // Use mock data for testing if flag is enabled
      if (USE_MOCK_DATA) {
        setLoading(true);
        // Simulate loading delay
        setTimeout(() => {
          setRecommendations(MOCK_RECOMMENDATIONS);
          setLoading(false);
        }, 1000);
        return;
      }

      // Real API calls
      try {
        setLoading(true);
        const token = localStorage.getItem("token");
        const headers = { Authorization: `Bearer ${token}` };

        // Get recommendation IDs
        const recsResp = await fetch(
          "http://localhost:9090/api/recommendations",
          { headers }
        );
        if (!recsResp.ok) {
          setRecommendations([]);
          setLoading(false);
          return;
        }

        const recIds: number[] = await recsResp.json();

        // Fetch full data for each recommendation
        const enrichedRecs = await Promise.all(
          recIds.map(async (id) => {
            try {
              const [userResp, profileResp, bioResp] = await Promise.all([
                fetch(`http://localhost:9090/api/users/${id}`, { headers }),
                fetch(`http://localhost:9090/api/users/${id}/profile`, {
                  headers,
                }),
                fetch(`http://localhost:9090/api/users/${id}/bio`, { headers }),
              ]);

              if (!userResp.ok || !profileResp.ok || !bioResp.ok) return null;

              const userData = await userResp.json();
              const profileData = await profileResp.json();
              const bioData = await bioResp.json();

              // Fetch movie details
              const [likedMovies, dislikedMovies] = await Promise.all([
                Promise.all(
                  (bioData.favoriteMovies || []).map(fetchMovieDetails)
                ),
                Promise.all(
                  (bioData.dislikedMovies || []).map(fetchMovieDetails)
                ),
              ]);

              return {
                id: userData.id,
                name: userData.name,
                profilePicture: userData.profilePicture,
                location: profileData.location,
                bio: profileData.bio,
                favoriteMovies: likedMovies,
                dislikedMovies: dislikedMovies,
              };
            } catch (err) {
              console.error(`Error fetching user ${id}:`, err);
              return null;
            }
          })
        );

        setRecommendations(enrichedRecs.filter(Boolean) as Recommendation[]);
      } catch (err) {
        console.error("Error fetching recommendations:", err);
        setRecommendations([]);
      } finally {
        setLoading(false);
      }
    };

    fetchRecommendations();
  }, []);

  const handleLike = async () => {
    if (animating || currentIndex >= recommendations.length) return;

    const currentRec = recommendations[currentIndex];
    setAnimating(true);
    setSwipeDirection("right");

    try {
      const token = localStorage.getItem("token");
      await fetch(
        `http://localhost:9090/api/connection-requests/${currentRec.id}`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        }
      );
    } catch (err) {
      console.error("Error sending connection request:", err);
    }

    setTimeout(() => {
      setCurrentIndex((prev) => prev + 1);
      setAnimating(false);
      setSwipeDirection(null);
    }, 500);
  };

  const handleDismiss = async () => {
    if (animating || currentIndex >= recommendations.length) return;

    const currentRec = recommendations[currentIndex];
    setAnimating(true);
    setSwipeDirection("left");

    try {
      const token = localStorage.getItem("token");
      await fetch(
        `http://localhost:9090/api/recommendations/${currentRec.id}/dismiss`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        }
      );
    } catch (err) {
      console.error("Error dismissing recommendation:", err);
    }

    setTimeout(() => {
      setCurrentIndex((prev) => prev + 1);
      setAnimating(false);
      setSwipeDirection(null);
    }, 500);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const currentRec = recommendations[currentIndex];

  if (loading) {
    return (
      <>
        <AlienBackground />
        <div className="min-h-screen flex items-center justify-center">
          <p
            className="text-4xl text-green-400 alien-glow animate-pulse"
            style={{ fontFamily: "Sevastopol Interface" }}
          >
            LOADING RECOMMENDATIONS...
          </p>
        </div>
      </>
    );
  }

  return (
    <>
      <AlienBackground />

      <div className="min-h-screen flex flex-col md:flex-row relative z-10">
        {/* Mobile Menu Button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden fixed top-4 left-4 z-50 border-4 border-green-500 bg-black/90 p-3 text-green-400 hover:text-green-300 alien-glow"
          style={{ fontFamily: "Sevastopol Interface" }}
        >
          <svg
            className="w-8 h-8"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            {mobileMenuOpen ? (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={3}
                d="M6 18L18 6M6 6l12 12"
              />
            ) : (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={3}
                d="M4 6h16M4 12h16M4 18h16"
              />
            )}
          </svg>
        </button>

        {/* Left Sidebar Navigation */}
        <div
          className={`
            fixed md:static inset-0 md:inset-auto
            w-full md:w-64 
            bg-black/95 md:bg-black/90 
            border-r-4 border-green-500 
            p-6 
            flex flex-col gap-4 
            md:min-h-screen
            transition-transform duration-300 ease-in-out
            z-40
            ${
              mobileMenuOpen
                ? "translate-x-0"
                : "-translate-x-full md:translate-x-0"
            }
          `}
        >
          <button
            onClick={() => {
              navigate("/ViewProfile");
              setMobileMenuOpen(false);
            }}
            className="border-4 border-green-500 bg-transparent hover:bg-green-500/20 py-4 px-6 text-green-400 hover:text-green-300 text-3xl font-bold alien-glow transition-all text-left"
            style={{ fontFamily: "Sevastopol Interface" }}
          >
            VIEW PROFILE
          </button>

          <button
            onClick={() => {
              navigate("/EditProfile");
              setMobileMenuOpen(false);
            }}
            className="border-4 border-green-500 bg-transparent hover:bg-green-500/20 py-4 px-6 text-green-400 hover:text-green-300 text-3xl font-bold alien-glow transition-all text-left"
            style={{ fontFamily: "Sevastopol Interface" }}
          >
            EDIT PROFILE
          </button>

          <button
            onClick={() => {
              navigate("/dashboard");
              setMobileMenuOpen(false);
            }}
            className="border-4 border-green-500 bg-transparent hover:bg-green-500/20 py-4 px-6 text-green-400 hover:text-green-300 text-3xl font-bold alien-glow transition-all text-left"
            style={{ fontFamily: "Sevastopol Interface" }}
          >
            CONNECTIONS
          </button>

          <button
            onClick={() => {
              navigate("/chat");
              setMobileMenuOpen(false);
            }}
            className="border-4 border-green-500 bg-transparent hover:bg-green-500/20 py-4 px-6 text-green-400 hover:text-green-300 text-3xl font-bold alien-glow transition-all text-left"
            style={{ fontFamily: "Sevastopol Interface" }}
          >
            CHATS
          </button>

          <div className="flex-1"></div>

          <button
            onClick={() => {
              handleLogout();
              setMobileMenuOpen(false);
            }}
            className="border-4 border-red-500 bg-transparent hover:bg-red-500/20 py-4 px-6 text-red-400 hover:text-red-300 text-3xl font-bold alien-glow-red transition-all text-left"
            style={{ fontFamily: "Sevastopol Interface" }}
          >
            LOGOUT
          </button>
        </div>

        {/* Overlay for mobile menu */}
        {mobileMenuOpen && (
          <div
            className="md:hidden fixed inset-0 bg-black/50 z-30"
            onClick={() => setMobileMenuOpen(false)}
          />
        )}

        {/* Main Content Area */}
        <div className="flex-1 p-4 md:p-8 flex items-center justify-center">
          {!currentRec ? (
            <div className="text-center">
              <p
                className="text-4xl text-green-400 alien-glow mb-6"
                style={{ fontFamily: "Sevastopol Interface" }}
              >
                NO MORE RECOMMENDATIONS
              </p>
              <p
                className="text-3xl text-green-300 mb-8"
                style={{ fontFamily: "Sevastopol Interface" }}
              >
                Check back later for new matches!
              </p>
              <button
                onClick={() => navigate("/dashboard")}
                className="border-4 border-green-500 bg-green-600 hover:bg-green-700 px-8 py-3 text-black hover:text-white text-3xl font-bold alien-glow transition-all"
                style={{ fontFamily: "Sevastopol Interface" }}
              >
                VIEW CONNECTIONS
              </button>
            </div>
          ) : (
            <div
              className={`w-full max-w-4xl transition-all duration-500 ${
                swipeDirection === "right"
                  ? "translate-x-[120%] opacity-0 rotate-12"
                  : swipeDirection === "left"
                  ? "-translate-x-[120%] opacity-0 -rotate-12"
                  : "translate-x-0 opacity-100 rotate-0"
              }`}
            >
              <div className="border-4 border-green-400 alien-glow bg-black/90 backdrop-blur-sm p-6 md:p-8">
                {/* Header */}
                <div className="text-center mb-6">
                  <p
                    className="text-sm text-green-400/60 mb-2"
                    style={{ fontFamily: "Sevastopol Interface" }}
                  >
                    RECOMMENDATION {currentIndex + 1} / {recommendations.length}
                  </p>
                  <h2
                    className="text-4xl md:text-5xl text-green-400 alien-glow vhs-distortion"
                    style={{ fontFamily: "Sevastopol Interface" }}
                  >
                    MATCH-ME
                  </h2>
                </div>

                {/* Profile Content */}
                <div className="flex flex-col md:flex-row gap-6 mb-8">
                  {/* Left: Profile Picture */}
                  <div className="flex-shrink-0 mx-auto md:mx-0">
                    <div
                      onClick={() => navigate(`/profile/${currentRec.id}`)}
                      className="cursor-pointer hover:scale-105 transition-transform"
                    >
                      <img
                        src={getDisplayImage(currentRec.profilePicture)}
                        className="w-64 h-64 object-cover border-4 border-green-500 alien-glow"
                        alt="Profile"
                      />
                    </div>
                  </div>

                  {/* Right: Info */}
                  <div className="flex-1 space-y-4">
                    <div>
                      <p
                        className="text-sm text-green-400/60 mb-1"
                        style={{ fontFamily: "Sevastopol Interface" }}
                      >
                        NAME:
                      </p>
                      <div
                        className="border-2 border-green-500 bg-black/50 p-3 text-3xl text-green-300"
                        style={{ fontFamily: "Sevastopol Interface" }}
                      >
                        {currentRec.name}
                      </div>
                    </div>

                    <div>
                      <p
                        className="text-sm text-green-400/60 mb-1"
                        style={{ fontFamily: "Sevastopol Interface" }}
                      >
                        LOCATION:
                      </p>
                      <div
                        className="border-2 border-green-500 bg-black/50 p-3 text-3xl text-green-300"
                        style={{ fontFamily: "Sevastopol Interface" }}
                      >
                        {currentRec.location}
                      </div>
                    </div>

                    <div>
                      <p
                        className="text-sm text-green-400/60 mb-1"
                        style={{ fontFamily: "Sevastopol Interface" }}
                      >
                        BIO:
                      </p>
                      <div
                        className="border-2 border-green-500 bg-black/50 p-3 h-32 overflow-y-auto text-lg text-green-300 whitespace-pre-wrap"
                        style={{ fontFamily: "Sevastopol Interface" }}
                      >
                        {currentRec.bio || "No bio provided"}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Movies Section */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                  {/* Liked Movies */}
                  <div>
                    <p
                      className="text-3xl text-green-400 mb-3 text-center"
                      style={{ fontFamily: "Sevastopol Interface" }}
                    >
                      MOVIES THEY LIKE
                    </p>
                    <div className="border-2 border-green-500 bg-black/50 p-4 h-48 overflow-y-auto text-xl">
                      {currentRec.favoriteMovies.length > 0 ? (
                        <ul className="space-y-2">
                          {currentRec.favoriteMovies
                            .slice(0, 4)
                            .map((movie, idx) => (
                              <li
                                key={idx}
                                className="text-green-300 flex items-center gap-2 2xl"
                                style={{ fontFamily: "Sevastopol Interface" }}
                              >
                                <span className="text-green-500">●</span>
                                {movie.title} ({movie.year})
                              </li>
                            ))}
                        </ul>
                      ) : (
                        <p
                          className="text-green-300/50 italic"
                          style={{ fontFamily: "Sevastopol Interface" }}
                        >
                          No movies listed
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Disliked Movies */}
                  <div>
                    <p
                      className="text-3xl text-orange-500 alien-glow-red mb-3 text-center"
                      style={{ fontFamily: "Sevastopol Interface" }}
                    >
                      MOVIES THEY DISLIKE
                    </p>
                    <div className="border-2 border-orange-500 bg-black/50 p-4 h-48 overflow-y-auto text-xl alien-glow-red">
                      {currentRec.dislikedMovies.length > 0 ? (
                        <ul className="space-y-2">
                          {currentRec.dislikedMovies
                            .slice(0, 4)
                            .map((movie, idx) => (
                              <li
                                key={idx}
                                className="text-orange-400 flex items-center gap-2"
                                style={{ fontFamily: "Sevastopol Interface" }}
                              >
                                <span className="text-orange-500 2xl alien-glow-red">●</span>
                                {movie.title} ({movie.year})
                              </li>
                            ))}
                        </ul>
                      ) : (
                        <p
                          className="text-orange-300/50 italic"
                          style={{ fontFamily: "Sevastopol Interface" }}
                        >
                          No movies listed
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-2 gap-6">
                  <button
                    onClick={handleLike}
                    disabled={animating}
                    className="border-4 border-green-500 bg-green-600 hover:bg-green-700 disabled:bg-green-900 disabled:opacity-50 py-6 text-white hover:text-white disabled:text-gray-500 text-3xl font-bold alien-glow transition-all transform hover:scale-105 active:scale-95"
                    style={{ fontFamily: "Sevastopol Interface" }}
                  >
                    ❤
                  </button>

                  <button
                    onClick={handleDismiss}
                    disabled={animating}
                    className="border-4 border-red-500 bg-red-600 hover:bg-red-700 disabled:bg-red-900 disabled:opacity-50 py-6 text-white hover:text-white disabled:text-gray-500 text-3xl font-bold alien-glow-red transition-all transform hover:scale-105 active:scale-95"
                    style={{ fontFamily: "Sevastopol Interface" }}
                  >
                    ✕
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default MainPage;