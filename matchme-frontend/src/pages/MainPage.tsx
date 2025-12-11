import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { matchingService } from "../services/matchingService";
import type {
  ProfileResponse,
  MatchListItem,
} from "../services/matchingService";

function MainPage() {
  const navigate = useNavigate();

  const [currentProfile, setCurrentProfile] = useState<ProfileResponse | null>(
    null
  );
  const [matches, setMatches] = useState<MatchListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFading, setIsFading] = useState(false);

  //const userProfile = localStorage.getItem("profile");
  //const currentUserPicture = userProfile
    // ? JSON.parse(userProfile).profilePicture
    // : "";

  // Load initial data
  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [profile, matchesList] = await Promise.all([
        matchingService.getNextProfile(),
        matchingService.getMatches(),
      ]);

      setCurrentProfile(profile);
      setMatches(matchesList);
    } catch (err) {
      console.error("error loading data:", err);
      setError("failed to load profile, try again");
    } finally {
      setLoading(false);
    }
  };

  const loadNextProfile = async () => {
    try {
      const nextProfile = await matchingService.getNextProfile();
      setCurrentProfile(nextProfile);
      setIsFading(false);
    } catch (err) {
      console.error("error loading next profile", err);
      setError("failed to load next profile");
      setIsFading(false);
    }
  };

  const handleLike = async () => {
    if (!currentProfile) return;

    try {
      setIsFading(true);
      const result = await matchingService.likeProfile(currentProfile.id); // Fixed: was "likedProfiles"

      if (result.isMatch && result.matchedUser) {
        console.log("It's a match!", result.matchedUser); // Fixed: was "matchedUserid"
        // TODO: Add match notification later

        // Reload matches list
        const updatedMatches = await matchingService.getMatches(); // Fixed: was "updateMatches"
        setMatches(updatedMatches);
      }

      setTimeout(() => {
        loadNextProfile();
      }, 300);
    } catch (err) {
      console.error("error liking profile", err);
      setError("failed to send like. try again");
      setIsFading(false);
    }
  };

  const handleDislike = async () => {
    if (!currentProfile) return;

    try {
      setIsFading(true);
      await matchingService.dislikeProfile(currentProfile.id);

      setTimeout(() => {
        loadNextProfile();
      }, 300);
    } catch (err) {
      console.error("error disliking profile", err);
      setError("failed to send dislike. try again");
      setIsFading(false);
    }
  };

  const handleMatchClick = (matchId: string) => {
    // TODO: Navigate to chat when ready
    console.log("Opening chat with:", matchId);
    navigate(`/chat/${matchId}`);
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    localStorage.removeItem("profile");
    navigate("/login");
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <p className="text-3xl" style={{ fontFamily: "impact" }}>
          Loading...
        </p>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <p
            className="text-3xl mb-4 text-red-600"
            style={{ fontFamily: "impact" }}
          >
            {error}
          </p>
          <button
            onClick={loadInitialData}
            className="border-4 border-black px-6 py-3 hover:bg-black hover:text-white"
            style={{ fontFamily: "impact" }}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // No more profiles state
  if (!currentProfile) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-3xl mb-4" style={{ fontFamily: "impact" }}>
            No more profiles available
          </p>
          <p
            className="text-xl mb-6 text-gray-600"
            style={{ fontFamily: "impact" }}
          >
            Check back later for new matches!
          </p>
          <button
            onClick={() => navigate("/dashboard")}
            className="border-4 border-black px-6 py-3 hover:bg-black hover:text-white"
            style={{ fontFamily: "impact" }}
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-black text-white py-4 px-8 flex justify-between items-center">
        <h1 className="text-3xl" style={{ fontFamily: "impact" }}>
          MATCH-ME
        </h1>
        <div className="flex gap-6">
          <button
            onClick={() => navigate("/dashboard")}
            className="hover:underline"
            style={{ fontFamily: "impact" }}
          >
            dashboard Profile
          </button>
          <button
            onClick={handleLogout}
            className="hover:underline"
            style={{ fontFamily: "impact" }}
          >
            LOGOUT
          </button>
        </div>
      </header>

      <div className="flex h-[calc(100vh-64px)]">
        {/* Left Sidebar - New Matches */}
        <div className="w-1/4 border-r-4 border-black p-4 overflow-y-auto">
          <h2 className="text-2xl mb-4" style={{ fontFamily: "impact" }}>
            New matches
          </h2>

          {/* Match avatars row */}
          <div className="flex gap-4 mb-6 overflow-x-auto pb-2">
            {matches.slice(0, 4).map((match) => (
              <div
                key={match.id}
                className="flex-shrink-0 w-16 h-16 rounded-full border-4 border-black overflow-hidden cursor-pointer hover:opacity-80 transition"
                onClick={() => handleMatchClick(match.id)}
              >
                <img
                  src={match.profilePicture}
                  alt={match.name}
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>

          {/* Match list */}
          <div className="space-y-3">
            {matches.length === 0 ? (
              <p
                className="text-gray-500 text-center py-8"
                style={{ fontFamily: "impact" }}
              >
                No matches yet. Keep swiping!
              </p>
            ) : (
              matches.map((match) => (
                <div
                  key={match.id}
                  className="border-4 border-black p-3 flex items-center gap-3 cursor-pointer hover:bg-gray-100 transition"
                  onClick={() => handleMatchClick(match.id)}
                >
                  <div className="w-12 h-12 rounded-full border-2 border-black overflow-hidden flex-shrink-0">
                    <img
                      src={match.profilePicture}
                      alt={match.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p
                      className="font-bold text-lg"
                      style={{ fontFamily: "impact" }}
                    >
                      {match.name}
                    </p>
                    {match.lastMessage && (
                      <p
                        className="text-sm truncate text-gray-600"
                        style={{ fontFamily: "impact" }}
                      >
                        {match.lastMessage}
                      </p>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Middle - Current Profile */}
        <div
          className={`flex-1 border-r-4 border-black p-8 overflow-y-auto transition-opacity duration-300 ${
            isFading ? "opacity-0" : "opacity-100"
          }`}
        >
          <div className="max-w-3xl mx-auto">
            <div className="flex gap-8 mb-6">
              {/* Profile Picture */}
              <div className="w-64 h-64 border-4 border-black overflow-hidden flex-shrink-0">
                <img
                  src={currentProfile.profilePicture}
                  alt={currentProfile.name}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Name and Location */}
              <div className="flex-1 space-y-4">
                <div className="border-4 border-black p-4">
                  <p
                    className="text-sm text-gray-600 mb-1"
                    style={{ fontFamily: "impact" }}
                  >
                    user name
                  </p>
                  <p
                    className="text-3xl font-bold"
                    style={{ fontFamily: "impact" }}
                  >
                    {currentProfile.name}
                  </p>
                </div>
                <div className="border-4 border-black p-4">
                  <p
                    className="text-sm text-gray-600 mb-1"
                    style={{ fontFamily: "impact" }}
                  >
                    location
                  </p>
                  <p
                    className="text-2xl font-bold"
                    style={{ fontFamily: "impact" }}
                  >
                    {currentProfile.location}
                  </p>
                </div>
              </div>
            </div>

            {/* Bio */}
            <div className="border-4 border-black p-6 mb-8">
              <p
                className="text-sm text-gray-600 mb-2"
                style={{ fontFamily: "impact" }}
              >
                bio
              </p>
              <p
                className="text-lg leading-relaxed"
                style={{ fontFamily: "impact" }}
              >
                {currentProfile.bio}
              </p>
            </div>

            {/* Like/Dislike Buttons */}
            <div className="flex gap-8 justify-center">
              <button
                onClick={handleLike}
                disabled={isFading}
                className="bg-lime-400 border-4 border-black px-20 py-8 text-5xl hover:bg-lime-500 transition shadow-lg disabled:opacity-50"
                style={{ fontFamily: "impact" }}
              >
                LIKE
              </button>
              <button
                onClick={handleDislike}
                disabled={isFading}
                className="bg-red-500 border-4 border-black px-20 py-8 text-5xl hover:bg-red-600 transition shadow-lg disabled:opacity-50"
                style={{ fontFamily: "impact" }}
              >
                NAH
              </button>
            </div>
          </div>
        </div>

        {/* Right Sidebar - Movies */}
        <div className="w-1/4 p-4 overflow-y-auto bg-gray-50">
          {/* Liked Movies */}
          <div className="mb-8">
            <h3
              className="text-2xl mb-4 text-lime-600 font-bold"
              style={{ fontFamily: "impact" }}
            >
              MOVIES THEY LIKE
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {currentProfile.likedMovies.map((movie, index) => (
                <div
                  key={index}
                  className="aspect-[2/3] border-4 border-black bg-white flex items-center justify-center p-3 hover:bg-lime-50 transition"
                >
                  <p
                    className="text-xs text-center break-words font-bold"
                    style={{ fontFamily: "impact" }}
                  >
                    {movie}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Disliked Movies */}
          <div>
            <h3
              className="text-2xl mb-4 text-red-600 font-bold"
              style={{ fontFamily: "impact" }}
            >
              MOVIES THEY DISLIKE
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {currentProfile.dislikedMovies.map((movie, index) => (
                <div
                  key={index}
                  className="aspect-[2/3] border-4 border-black bg-white flex items-center justify-center p-3 hover:bg-red-50 transition"
                >
                  <p
                    className="text-xs text-center break-words font-bold"
                    style={{ fontFamily: "impact" }}
                  >
                    {movie}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MainPage;
