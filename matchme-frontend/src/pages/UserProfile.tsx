import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AlienBackground from "../components/alien-background";
import "../styles/crt-effect.css";
import type { Movie } from "../types/types.ts";

interface UserData {
  id: number;
  name: string;
  profilePicture: string | null;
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
}

type ConnectionStatus =
  | "not_connected"
  | "pending_sent"
  | "pending_received"
  | "connected"
  | "unknown";

function UserProfile() {
  const navigate = useNavigate();
  const { userId } = useParams<{ userId: string }>();

  const [profileData, setProfileData] = useState<EnrichedProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [connectionStatus, setConnectionStatus] =
    useState<ConnectionStatus>("unknown");
  const [actionLoading, setActionLoading] = useState(false);

  const getDisplayImage = (pic: string | null) => {
    if (!pic) return "/default-alien-avatar.png";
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

  // Fetch connection status
  const fetchConnectionStatus = async (
    targetUserId: string
  ): Promise<ConnectionStatus> => {
    try {
      // Check if connected
      const connectionsResp = await fetch(
        "http://localhost:9090/api/connections",
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      if (connectionsResp.ok) {
        const connections = await connectionsResp.json();
        if (
          connections.some((conn: any) => conn.id === parseInt(targetUserId))
        ) {
          return "connected";
        }
      }

      // Check pending requests (sent and received)
      const requestsResp = await fetch(
        "http://localhost:9090/api/connection-requests",
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      if (requestsResp.ok) {
        const requests = await requestsResp.json();
        const sentRequest = requests.sent?.some(
          (req: any) => req.id === parseInt(targetUserId)
        );
        const receivedRequest = requests.received?.some(
          (req: any) => req.id === parseInt(targetUserId)
        );

        if (sentRequest) return "pending_sent";
        if (receivedRequest) return "pending_received";
      }

      return "not_connected";
    } catch (err) {
      console.error("Error fetching connection status:", err);
      return "unknown";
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

        const token = localStorage.getItem("token");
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
        const profileData: ProfileData = await profileResp.json();
        const bioData: BioData = await bioResp.json();

        // Fetch movie details
        const [likedMovies, dislikedMovies] = await Promise.all([
          Promise.all((bioData.favoriteMovies || []).map(fetchMovieDetails)),
          Promise.all((bioData.dislikedMovies || []).map(fetchMovieDetails)),
        ]);

        // Fetch connection status
        const status = await fetchConnectionStatus(userId);
        setConnectionStatus(status);

        setProfileData({
          id: userData.id,
          name: userData.name,
          profilePicture: userData.profilePicture,
          location: profileData.location,
          bio: profileData.bio,
          favoriteMovies: likedMovies,
          dislikedMovies: dislikedMovies,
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

  // Handle connection actions
  const handleSendRequest = async () => {
    if (!userId) return;

    setActionLoading(true);
    try {
      const resp = await fetch(
        `http://localhost:9090/api/connection-requests/${userId}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      if (resp.ok) {
        setConnectionStatus("pending_sent");
      } else {
        alert("Failed to send connection request");
      }
    } catch (err) {
      console.error("Error sending request:", err);
      alert("Error sending connection request");
    } finally {
      setActionLoading(false);
    }
  };

  const handleAcceptRequest = async () => {
    if (!userId) return;

    setActionLoading(true);
    try {
      const resp = await fetch(
        `http://localhost:9090/api/connection-requests/${userId}/accept`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      if (resp.ok) {
        setConnectionStatus("connected");
      } else {
        alert("Failed to accept connection request");
      }
    } catch (err) {
      console.error("Error accepting request:", err);
      alert("Error accepting connection request");
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectRequest = async () => {
    if (!userId) return;

    setActionLoading(true);
    try {
      const resp = await fetch(
        `http://localhost:9090/api/connection-requests/${userId}/reject`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      if (resp.ok) {
        setConnectionStatus("not_connected");
      } else {
        alert("Failed to reject connection request");
      }
    } catch (err) {
      console.error("Error rejecting request:", err);
      alert("Error rejecting connection request");
    } finally {
      setActionLoading(false);
    }
  };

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
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      if (resp.ok) {
        setConnectionStatus("not_connected");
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

    switch (connectionStatus) {
      case "not_connected":
        return (
          <button
            onClick={handleSendRequest}
            className="border-4 border-green-500 bg-green-600 hover:bg-green-700 px-8 py-3 text-black hover:text-white text-2xl font-bold alien-glow transition-all transform hover:scale-105 font-sevastopol"
          >
            SEND CONNECTION REQUEST
          </button>
        );

      case "pending_sent":
        return (
          <div className="border-4 border-yellow-500 bg-yellow-900/50 px-8 py-3 text-yellow-300 text-2xl font-bold alien-glow font-sevastopol">
            CONNECTION REQUEST SENT
          </div>
        );

      case "pending_received":
        return (
          <div className="flex gap-4">
            <button
              onClick={handleAcceptRequest}
              className="border-4 border-green-500 bg-green-600 hover:bg-green-700 px-6 py-3 text-black hover:text-white text-xl font-bold alien-glow transition-all font-sevastopol"
            >
              ACCEPT REQUEST
            </button>
            <button
              onClick={handleRejectRequest}
              className="border-4 border-red-500 bg-red-600 hover:bg-red-700 px-6 py-3 text-black hover:text-white text-xl font-bold alien-glow-red transition-all font-sevastopol"
            >
              REJECT REQUEST
            </button>
          </div>
        );

      case "connected":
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

      default:
        return null;
    }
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
                  <p className="font-bold text-3xl mb-2 text-green-400 font-sevastopol">
                    Name:
                  </p>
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

                {/* Connection Status Indicator */}
                <div className="pt-4">
                  <p className="font-bold text-2xl mb-2 text-green-400 font-sevastopol">
                    Connection Status:
                  </p>
                  <div
                    className={`border-4 p-3 rounded-lg text-xl font-sevastopol ${
                      connectionStatus === "connected"
                        ? "border-green-500 bg-green-900/30 text-green-300"
                        : connectionStatus === "pending_sent" ||
                          connectionStatus === "pending_received"
                        ? "border-yellow-500 bg-yellow-900/30 text-yellow-300"
                        : "border-gray-500 bg-gray-900/30 text-gray-300"
                    }`}
                  >
                    {connectionStatus === "connected" && "✓ CONNECTED"}
                    {connectionStatus === "pending_sent" && "⏳ REQUEST SENT"}
                    {connectionStatus === "pending_received" &&
                      "📨 REQUEST RECEIVED"}
                    {connectionStatus === "not_connected" && "○ NOT CONNECTED"}
                    {connectionStatus === "unknown" && "? UNKNOWN STATUS"}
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