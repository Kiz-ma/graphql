import type { ProfileData } from "../ProfileSetup";
import { useState } from "react";

interface Step2Movies {
  profileData: ProfileData;
  setProfileData: React.Dispatch<React.SetStateAction<ProfileData>>;
  onNext: () => void;
  onBack: () => void;
}

interface Movie {
  id: string | number;
  title: string;
  posterUrl: string;
  year?: number;
}

function Step2Movies({
  profileData,
  setProfileData,
  onNext,
  onBack,
}: Step2Movies) {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Movie[]>([]);
  const [searching, setSearching] = useState(false);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;

    try {
      setSearching(true);
      const response = await fetch(
        `http://localhost:9090/api/movies/search?query=${encodeURIComponent(
          searchQuery
        )}`
      );

      if (!response.ok) {
        throw new Error("Failed to search movies");
      }

      const data = await response.json();
      const movies = data.results || [];
      const today = new Date();

      const transformedMovies = movies
        .filter((movie: any) => {
          if (!movie.release_date) return false;
          const releaseDate = new Date(movie.release_date);
          return releaseDate <= today;
        })
        .map((movie: any) => ({
          id: movie.id,
          title: movie.title || movie.original_title,
          posterUrl: movie.poster_path
            ? `https://image.tmdb.org/t/p/w200${movie.poster_path}`
            : "https://via.placeholder.com/200x300?text=No+Poster",
          year: new Date(movie.release_date).getFullYear(),
        }));

      setSearchResults(transformedMovies);
    } catch (error) {
      console.error("Error searching movies:", error);
      alert("Failed to search movies. Please try again.");
    } finally {
      setSearching(false);
    }
  };

  const addToLiked = (movieTitle: string) => {
    if (profileData.likedMovies.length >= 5) {
      return;
    }

    if (profileData.likedMovies.includes(movieTitle)) {
      alert("You've already liked this movie!");
      return;
    }

    if (profileData.dislikedMovies.includes(movieTitle)) {
      alert(
        "You've already disliked this movie! Remove it from dislikes first."
      );
      return;
    }

    setProfileData({
      ...profileData,
      likedMovies: [...profileData.likedMovies, movieTitle],
    });
  };

  const addToDisliked = (movieTitle: string) => {
    if (profileData.dislikedMovies.length >= 5) {
      return;
    }

    if (profileData.dislikedMovies.includes(movieTitle)) {
      alert("You've already disliked this movie!");
      return;
    }

    if (profileData.likedMovies.includes(movieTitle)) {
      alert("You've already liked this movie! Remove it from likes first.");
      return;
    }

    setProfileData({
      ...profileData,
      dislikedMovies: [...profileData.dislikedMovies, movieTitle],
    });
  };

  const removeFromLiked = (index: number) => {
    const newLiked = profileData.likedMovies.filter((_, i) => i !== index);
    setProfileData({ ...profileData, likedMovies: newLiked });
  };

  const removeFromDisliked = (index: number) => {
    const newDisliked = profileData.dislikedMovies.filter(
      (_, i) => i !== index
    );
    setProfileData({ ...profileData, dislikedMovies: newDisliked });
  };

  return (
    <div className="w-full max-w-[1600px] mx-auto border-4 border-green-400 alien-glow p-8 my-4 bg-black/80 backdrop-blur-sm">
      <h2
        className="text-5xl mb-6 text-green-400 text-center alien-glow"
        style={{ fontFamily: "Sevastopol Interface" }}
      >
        SELECT YOUR FAVOURITE AND LEAST FAVOURITE MOVIES
      </h2>

      <div className="mb-6 flex gap-2">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyPress={(e) => e.key === "Enter" && handleSearch()}
          className="flex-1 border-4 border-green-500/50 bg-black/50 p-4 text-3xl text-green-300 placeholder-green-700 focus:border-green-400 focus:outline-none"
          style={{ fontFamily: "Sevastopol Interface" }}
          placeholder="Search for da movies..."
        />

        <button
          onClick={handleSearch}
          disabled={searching || !searchQuery.trim()}
          className="border-4 border-green-500 bg-green-600 hover:bg-green-700 px-8 py-4 text-black hover:text-white disabled:opacity-50 disabled:bg-gray-700 whitespace-nowrap font-bold alien-glow transition-all"
          style={{ fontFamily: "Sevastopol Interface" }}
        >
          {searching ? "SEARCHING..." : "SEARCH"}
        </button>
      </div>

      <div className="flex gap-6 mb-6 justify-center">
        <div className="w-[1000px] border-4 border-green-500 bg-black/50 p-6 h-[600px] overflow-y-auto">
          <div className="grid grid-cols-4 gap-4">
            {searchResults.length === 0 ? (
              <div className="col-span-4 flex items-center justify-center h-[550px]">
                <p
                  style={{ fontFamily: "Sevastopol Interface" }}
                  className="text-4xl text-green-500 alien-glow"
                >
                  {searching
                    ? "Searching..."
                    : "Search results will appear here"}
                </p>
              </div>
            ) : (
              searchResults.map((movie) => (
                <div
                  key={movie.id}
                  className="border-2 border-green-500 cursor-pointer hover:bg-green-900/30 bg-black/70 transition-all"
                >
                  <img
                    src={movie.posterUrl}
                    alt={movie.title}
                    className="w-full aspect-[2/3] object-cover"
                  />

                  <div className="p-2">
                    <p
                      style={{ fontFamily: "Sevastopol Interface" }}
                      className="text-lg text-green-300 alien-glow mb-2"
                    >
                      {movie.title}
                    </p>

                    <div className="flex gap-2 mt-2">
                      <button
                        onClick={() => addToLiked(movie.title)}
                        disabled={
                          profileData.likedMovies.length >= 5 ||
                          profileData.likedMovies.includes(movie.title) ||
                          profileData.dislikedMovies.includes(movie.title)
                        }
                        className="flex-1 border border-green-500 bg-green-900/50 px-1 py-1 text-2xl hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                        style={{ fontFamily: "Sevastopol Interface" }}
                      >
                        {profileData.likedMovies.includes(movie.title)
                          ? "✅"
                          : "👍"}
                      </button>

                      <button
                        onClick={() => addToDisliked(movie.title)}
                        disabled={
                          profileData.dislikedMovies.length >= 5 ||
                          profileData.dislikedMovies.includes(movie.title) ||
                          profileData.likedMovies.includes(movie.title)
                        }
                        className="flex-1 border border-red-500 bg-red-900/50 px-1 py-1 text-2xl hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                        style={{ fontFamily: "Sevastopol Interface" }}
                      >
                        {profileData.dislikedMovies.includes(movie.title)
                          ? "❌"
                          : "👎"}
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="w-[500px] flex flex-col gap-6">
          {/* Liked Movies */}
          <div className="bg-black/50 border-4 border-green-500 p-4 rounded-lg">
            <h3
              className="text-green-400 alien-glow text-4xl mb-3"
              style={{ fontFamily: "Sevastopol Interface" }}
            >
              Liked Movies ({profileData.likedMovies.length}/5)
            </h3>

            <div className="space-y-2 max-h-[270px] overflow-y-auto">
              {profileData.likedMovies.length === 0 ? (
                <p
                  className="text-green-600 text-2xl"
                  style={{ fontFamily: "Sevastopol Interface" }}
                >
                  No liked movies yet
                </p>
              ) : (
                <ul className="space-y-2">
                  {profileData.likedMovies.map(
                    (movie: string, index: number) => (
                      <li
                        key={index}
                        className="flex justify-between items-center border-2 border-green-500 p-2 bg-green-900/30"
                        style={{ fontFamily: "Sevastopol Interface" }}
                      >
                        <span className="text-green-300 text-lg">{movie}</span>

                        <button
                          onClick={() => removeFromLiked(index)}
                          className="text-red-500 hover:text-red-300 font-bold text-xl"
                        >
                          ✕
                        </button>
                      </li>
                    )
                  )}
                </ul>
              )}
            </div>
          </div>

          {/* Disliked Movies */}
          <div className="bg-black/50 border-4 border-orange-500 p-4 rounded-lg">
            <h3
              className="text-orange-400 alien-glow-red text-4xl mb-3"
              style={{ fontFamily: "Sevastopol Interface" }}
            >
              Disliked Movies ({profileData.dislikedMovies.length}/5)
            </h3>

            <div className="space-y-2 max-h-[270px] overflow-y-auto">
              {profileData.dislikedMovies.length === 0 ? (
                <p
                  className="text-orange-600 text-2xl alien-glow-red"
                  style={{ fontFamily: "Sevastopol Interface" }}
                >
                  No disliked movies yet
                </p>
              ) : (
                <ul className="space-y-2">
                  {profileData.dislikedMovies.map(
                    (movie: string, index: number) => (
                      <li
                        key={index}
                        className="flex justify-between items-center border-2 border-orange-500 p-2 bg-orange-900/30 alien-glow-red"
                        style={{ fontFamily: "Sevastopol Interface" }}
                      >
                        <span className="text-orange-300 text-lg">{movie}</span>

                        <button
                          onClick={() => removeFromDisliked(index)}
                          className="text-red-500 hover:text-red-300 font-bold text-xl"
                        >
                          ✕
                        </button>
                      </li>
                    )
                  )}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="flex gap-4">
        <button
          onClick={onBack}
          className="border-4 border-green-500 bg-green-900/50 hover:bg-green-700 px-6 py-2 text-green-300 hover:text-white text-2xl font-bold alien-glow transition-all"
          style={{ fontFamily: "Sevastopol Interface" }}
        >
          Back
        </button>

        <button
          onClick={onNext}
          disabled={
            profileData.likedMovies.length !== 5 ||
            profileData.dislikedMovies.length !== 5
          }
          className="border-4 border-green-500 bg-green-600 hover:bg-green-700 px-6 py-2 text-black hover:text-white disabled:opacity-50 disabled:bg-gray-700 text-2xl font-bold alien-glow transition-all"
          style={{ fontFamily: "Sevastopol Interface" }}
        >
          Next
        </button>
      </div>
    </div>
  );
}

export default Step2Movies;
