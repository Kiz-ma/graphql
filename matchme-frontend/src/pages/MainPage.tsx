import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

interface UserProfile {
  id: string;
  name: string;
  location: string;
  bio: string;
  profilePicture: string;
  likedMovies: string[];
  dislikedMovies: string[];
}

interface Match {
  id: string;
  name: string;
  profilePicture: string;
  lastMessage?: string;
}

function MainPage() {
  const navigate = useNavigate();

  // TODO: Replace with actual API calls to backend
  const [currentProfile, setCurrentProfile] = useState<UserProfile | null>(
    null
  );
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);

  // Mock data - will be replaced with API calls
  useEffect(() => {
    //===============================================
    //      EVERYTHING HERE IS GONNA BE REPLACED
    //===============================================
    setTimeout(() => {
      setCurrentProfile({
        id: "1",
        name: "John Doe",
        location: "New York, NY",
        bio: "Movie enthusiast and coffee lover. Looking for someone to binge-watch classics with! I love discussing plot twists and character development.",
        profilePicture: "https://via.placeholder.com/300",
        likedMovies: [
          "The Godfather",
          "Pulp Fiction",
          "The Shawshank Redemption",
          "Inception",
          "The Dark Knight",
        ],
        dislikedMovies: [
          "Cats",
          "The Emoji Movie",
          "Dragonball Evolution",
          "The Last Airbender",
          "Movie 43",
        ],
      });

      setMatches([
        {
          id: "1",
          name: "Alice Smith",
          profilePicture: "https://via.placeholder.com/50",
          lastMessage: "Hey! Love your movie taste!",
        },
        {
          id: "2",
          name: "Bob Johnson",
          profilePicture: "https://via.placeholder.com/50",
          lastMessage: "Wanna watch something together?",
        },
        {
          id: "3",
          name: "Charlie Brown",
          profilePicture: "https://via.placeholder.com/50",
          lastMessage: "Have you seen the new Marvel movie?",
        },
        {
          id: "4",
          name: "Diana Prince",
          profilePicture: "https://via.placeholder.com/50",
          lastMessage: "Thanks for the match!",
        },
      ]);

      setLoading(false);
    }, 500);

    // TODO: Replace above with actual API calls:
    // fetchCurrentProfile();
    // fetchMatches();
  }, []);

  const handleLike = async () => {
    if (!currentProfile) return;

    console.log("Liked:", currentProfile.name);

    // TODO: Send like to backend
    // await fetch('/api/swipe/like', {
    //   method: 'POST',
    //   body: JSON.stringify({ targetUserId: currentProfile.id })
    // });

    // Load next profile
    loadNextProfile();
  };

  const handleDislike = async () => {
    if (!currentProfile) return;

    console.log("Disliked:", currentProfile.name);

    // TODO: Send dislike to backend
    // await fetch('/api/swipe/dislike', {
    //   method: 'POST',
    //   body: JSON.stringify({ targetUserId: currentProfile.id })
    // });

    // Load next profile
    loadNextProfile();
  };

  const loadNextProfile = () => {
    // TODO: Fetch next profile from backend
    alert("Next profile will load here (backend integration needed)");
  };

  const handleMatchClick = (matchId: string) => {
    console.log("Opening chat with match:", matchId);
    // TODO: Navigate to chat or open chat modal
    alert(`Chat with match ${matchId} (to be implemented)`);
  };

  const handleLogout = () => {
    // TODO: Add proper logout logic
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/login");
  };

  //===============================================
  //      EVERYTHING HERE IS GONNA BE REPLACED
  //===============================================

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <p className="text-3xl" style={{ fontFamily: "impact" }}>
          Loading...
        </p>
      </div>
    );
  }

  if (!currentProfile) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-3xl mb-4" style={{ fontFamily: "impact" }}>
            No more profiles available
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
            {matches.map((match) => (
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
            ))}
          </div>
        </div>

        {/* Middle - Current Profile */}
        <div className="flex-1 border-r-4 border-black p-8 overflow-y-auto">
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
                className="bg-lime-400 border-4 border-black px-20 py-8 text-5xl hover:bg-lime-500 transition shadow-lg"
                style={{ fontFamily: "impact" }}
              >
                LIKE
              </button>
              <button
                onClick={handleDislike}
                className="bg-red-500 border-4 border-black px-20 py-8 text-5xl hover:bg-red-600 transition shadow-lg"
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
