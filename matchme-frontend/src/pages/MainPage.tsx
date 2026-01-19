import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import AlienBackground from "../components/alien-background";
import "../styles/crt-effect.css";
import type { Movie } from "../types/types.ts";

// const USE_MOCK_DATA = false;

interface Recommendation {
  id: number;
  name: string;
  profilePicture: string | null;
  location: string;
  bio: string;
  favoriteMovies: Movie[];
  dislikedMovies: Movie[];
  chatId?: string;
}

function MainPage() {
  const navigate = useNavigate();
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [animating, setAnimating] = useState(false);
  const [swipeDirection, setSwipeDirection] = useState<"left" | "right" | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // NEW: Match Overlay State
  const [showMatchOverlay, setShowMatchOverlay] = useState(false);
  const [lastMatchedUser, setLastMatchedUser] = useState<Recommendation | null>(null);

  const getDisplayImage = (pic: string | null) => {
    if (!pic) return "/default-alien-avatar.png";
    if (pic.startsWith('http')) return pic;
    return `http://localhost:9090/user-photos/${pic}`;
  };

  const fetchMovieDetails = async (id: number): Promise<Movie> => {
    try {
      const resp = await fetch(`http://localhost:9090/api/movies/${id}`);
      if (!resp.ok) return { id, title: `ID: ${id}`, posterUrl: "", year: "N/A" };
      const movieData = await resp.json();
      return {
        id: movieData.id,
        title: movieData.title,
        posterUrl: `https://image.tmdb.org/t/p/w300${movieData.poster_path}`,
        year: movieData.release_date ? new Date(movieData.release_date).getFullYear().toString() : "N/A",
      };
    } catch {
      return { id, title: `ID: ${id}`, posterUrl: "", year: "N/A" };
    }
  };

  useEffect(() => {
    const fetchRecommendations = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("authToken");
        const headers = { Authorization: `Bearer ${token}` };

        const recsResp = await fetch("http://localhost:9090/api/match/me", { headers });
        if (!recsResp.ok) throw new Error("Failed to fetch matches");

        const candidates = await recsResp.json();

        const enrichedRecs = await Promise.all(
            candidates.map(async (dto: any) => {
              try {
                const [likedMovies, dislikedMovies] = await Promise.all([
                  Promise.all((dto.favoriteMovies || []).map((mId: number) => fetchMovieDetails(mId))),
                  Promise.all((dto.dislikedMovies || []).map((mId: number) => fetchMovieDetails(mId))),
                ]);

                return {
                  id: dto.id,
                  name: dto.username,
                  profilePicture: dto.profilePictureUrl,
                  location: dto.distanceKm ? `Sector ${Math.round(dto.distanceKm)}` : "Deep Space",
                  bio: dto.bio || "No bio available",
                  favoriteMovies: likedMovies,
                  dislikedMovies: dislikedMovies,
                };
              } catch (err) {
                console.error("Error processing candidate:", err);
                return null;
              }
            })
        );

        setRecommendations(enrichedRecs.filter(Boolean) as Recommendation[]);
      } catch (err) {
        console.error("Fetch error:", err);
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
      const token = localStorage.getItem("authToken");
      const resp = await fetch(`http://localhost:9090/api/match/like/${currentRec.id}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (resp.ok) {
        const result = await resp.json();

        if (result.mutualMatch) {
          // Merge the backend's chatId into the current user's profile data
          setLastMatchedUser({
            ...currentRec,
            chatId: result.chatId
          });
          setTimeout(() => setShowMatchOverlay(true), 500);
        }
      }
    } catch (err) {
      console.error("Like error:", err);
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
      const token = localStorage.getItem("authToken");
      await fetch(`http://localhost:9090/api/match/decline/${currentRec.id}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch (err) {
      console.error("Decline error:", err);
    }

    setTimeout(() => {
      setCurrentIndex((prev) => prev + 1);
      setAnimating(false);
      setSwipeDirection(null);
    }, 500);
  };

  const currentRec = recommendations[currentIndex];

  if (loading) return (
      <div className="min-h-screen bg-black flex items-center justify-center aesthetic-effect-crt">
        <AlienBackground />
        <p className="text-4xl text-green-400 alien-glow animate-pulse font-mono" style={{ fontFamily: "Sevastopol Interface" }}>
          SCANNING FOR LIFE SIGNS...
        </p>
      </div>
  );

  return (
      <div className="aesthetic-effect-crt overflow-hidden h-screen">
        <AlienBackground />

        {/* MUTUAL MATCH OVERLAY */}
        {showMatchOverlay && lastMatchedUser && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 backdrop-blur-md">
              <div className="border-8 border-green-500 p-8 max-w-lg w-full text-center bg-black relative">
                <div className="absolute top-0 left-0 w-full h-1 bg-green-500 animate-pulse"></div>

                <h2 className="text-5xl text-green-400 alien-glow mb-2 vhs-distortion" style={{ fontFamily: "Sevastopol Interface" }}>
                  CONNECTION ESTABLISHED
                </h2>
                <p className="text-green-500/60 mb-8 tracking-widest text-xs uppercase">Mutual Interest Confirmed by Mother</p>

                <div className="mb-8 relative inline-block">
                  <img
                      src={getDisplayImage(lastMatchedUser.profilePicture)}
                      className="w-72 h-72 object-cover border-4 border-green-500 mx-auto grayscale contrast-150 brightness-75"
                      alt="Matched Subject"
                  />
                  <div className="absolute inset-0 border-2 border-green-400 animate-ping opacity-20"></div>
                </div>

                <p className="text-4xl text-green-300 mb-10 uppercase font-bold" style={{ fontFamily: "Sevastopol Interface" }}>
                  {lastMatchedUser.name}
                </p>

                <div className="flex flex-col gap-4">
                  <button
                      onClick={() => {
                        if (lastMatchedUser?.chatId) {
                          navigate(`/chat/${lastMatchedUser.chatId}`);
                        } else {
                          navigate('/chat'); // Fallback
                        }
                      }}
                      className="border-4 border-green-500 bg-green-600 py-4 text-black text-2xl font-bold alien-glow hover:bg-green-400 transition-all active:scale-95"
                      style={{ fontFamily: "Sevastopol Interface" }}
                  >
                    INITIALIZE COMM_LINK
                  </button>
                  <button
                      onClick={() => setShowMatchOverlay(false)}
                      className="text-green-500/60 text-xl hover:text-green-400 transition-all uppercase tracking-tighter"
                      style={{ fontFamily: "Sevastopol Interface" }}
                  >
                    Return to Scanner
                  </button>
                </div>
              </div>
            </div>
        )}

        <div className="min-h-screen flex flex-col md:flex-row relative z-10">
          {/* Sidebar */}
          <div className={`fixed md:static inset-0 md:inset-auto w-full md:w-64 bg-black/95 md:bg-black/90 border-r-4 border-green-500 p-6 flex flex-col gap-4 md:min-h-screen transition-transform duration-300 z-40 ${mobileMenuOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}`}>
            {["ViewProfile", "EditProfile", "dashboard", "chat"].map((route) => (
                <button
                    key={route}
                    onClick={() => { navigate(`/${route}`); setMobileMenuOpen(false); }}
                    className="border-4 border-green-500 bg-transparent hover:bg-green-500/20 py-4 px-6 text-green-400 text-3xl font-bold alien-glow transition-all text-left uppercase"
                    style={{ fontFamily: "Sevastopol Interface" }}
                >
                  {route === "dashboard" ? "CONNECTIONS" : route === "chat" ? "CHATS" : route.replace("P", " P")}
                </button>
            ))}
            <div className="flex-1"></div>
            <button onClick={() => { localStorage.clear(); navigate("/login"); setMobileMenuOpen(false); }} className="border-4 border-red-500 bg-transparent py-4 px-6 text-red-400 text-3xl font-bold alien-glow-red transition-all text-left" style={{ fontFamily: "Sevastopol Interface" }}>
              LOGOUT
            </button>
          </div>

          {/* Mobile Toggle Button */}
          <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden fixed top-4 left-4 z-50 border-4 border-green-500 bg-black/90 p-3 text-green-400 alien-glow"
              style={{ fontFamily: "Sevastopol Interface" }}
          >
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d={mobileMenuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
            </svg>
          </button>

          {mobileMenuOpen && (
              <div className="md:hidden fixed inset-0 bg-black/50 z-30" onClick={() => setMobileMenuOpen(false)} />
          )}

          <div className="flex-1 p-4 md:p-8 flex items-center justify-center">
            {!currentRec ? (
                <div className="text-center">
                  <p className="text-4xl text-green-400 alien-glow mb-6" style={{ fontFamily: "Sevastopol Interface" }}>END OF DATA STREAM</p>
                  <button onClick={() => navigate("/dashboard")} className="border-4 border-green-500 bg-green-600 px-8 py-3 text-black text-3xl font-bold alien-glow" style={{ fontFamily: "Sevastopol Interface" }}>ACCESS ARCHIVES</button>
                </div>
            ) : (
                <div className={`w-full max-w-4xl transition-all duration-500 ${swipeDirection === "right" ? "translate-x-[120%] opacity-0 rotate-12" : swipeDirection === "left" ? "-translate-x-[120%] opacity-0 -rotate-12" : ""}`}>
                  <div className="border-4 border-green-400 alien-glow bg-black/90 backdrop-blur-sm p-6 md:p-8">

                    <div className="text-center mb-6">
                      <p className="text-sm text-green-400/60 mb-2 uppercase tracking-widest" style={{ fontFamily: "Sevastopol Interface" }}>File {currentIndex + 1} of {recommendations.length}</p>
                      <h2 className="text-4xl md:text-5xl text-green-400 alien-glow vhs-distortion" style={{ fontFamily: "Sevastopol Interface" }}>SUBJECT_PROFILE</h2>
                    </div>

                    <div className="flex flex-col md:flex-row gap-6 mb-8">
                      <div className="flex-shrink-0 mx-auto md:mx-0">
                        <img src={getDisplayImage(currentRec.profilePicture)} className="w-64 h-64 object-cover border-4 border-green-500 alien-glow grayscale contrast-125" alt="Subject" />
                      </div>

                      <div className="flex-1 space-y-4">
                        {["NAME", "LOCATION", "BIO"].map((label) => (
                            <div key={label}>
                              <p className="text-sm text-green-800 font-bold mb-1" style={{ fontFamily: "Sevastopol Interface" }}>{label}:</p>
                              <div className={`border-2 border-green-500 bg-black/50 p-3 text-green-300 ${label === 'BIO' ? 'h-32 overflow-y-auto text-lg' : 'text-3xl'}`} style={{ fontFamily: "Sevastopol Interface" }}>
                                {label === 'NAME' ? currentRec.name : label === 'LOCATION' ? currentRec.location : currentRec.bio}
                              </div>
                            </div>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                      <div className="border-2 border-green-500 bg-black/50 p-4 h-48 overflow-y-auto">
                        <p className="text-2xl text-green-400 mb-3 text-center border-b border-green-900 pb-2">PREFERENCES</p>
                        <ul className="space-y-2">
                          {currentRec.favoriteMovies.map((m, i) => (
                              <li key={i} className="text-green-300 text-xl"><span className="text-green-500"></span> {m.title}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="border-2 border-orange-500 bg-black/50 p-4 h-48 overflow-y-auto">
                        <p className="text-2xl text-orange-500 mb-3 text-center border-b border-orange-900 pb-2">AVERSIONS</p>
                        <ul className="space-y-2">
                          {currentRec.dislikedMovies.map((m, i) => (
                              <li key={i} className="text-orange-400 text-xl"><span className="text-orange-500">XX</span> {m.title}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                      <button onClick={handleLike} className="border-4 border-green-500 bg-green-600 py-6 text-white text-3xl font-bold alien-glow hover:bg-green-400 transition-all">APPROVE</button>
                      <button onClick={handleDismiss} className="border-4 border-red-500 bg-red-600 py-6 text-white text-3xl font-bold alien-glow-red hover:bg-red-400 transition-all">DENY</button>
                    </div>
                  </div>
                </div>
            )}
          </div>
        </div>
      </div>
  );
}

export default MainPage;