import type { ProfileData } from "../ProfileSetup";
import { useState } from "react";

interface Step2Movies {
  profileData: ProfileData;
  setProfileData: React.Dispatch<React.SetStateAction<ProfileData>>;
  onNext: () => void;
  onBack: () => void;
}

// TODO: Update this interface when backend is ready
interface Movie {
  id: string | number;
  title: string;
  posterUrl: string;
  year?: number;
}

// Mock data - move this OUTSIDE the component
const MOCK_MOVIES: Movie[] = [
  {
    id: 1,
    title: "The Shawshank Redemption",
    posterUrl: "https://via.placeholder.com/200x300?text=Movie1",
    year: 1994,
  },
  {
    id: 2,
    title: "The Godfather",
    posterUrl: "https://via.placeholder.com/200x300?text=Movie2",
    year: 1972,
  },
  {
    id: 3,
    title: "The Dark Knight",
    posterUrl: "https://via.placeholder.com/200x300?text=Movie3",
    year: 2008,
  },
  {
    id: 4,
    title: "Pulp Fiction",
    posterUrl: "https://via.placeholder.com/200x300?text=Movie4",
    year: 1994,
  },
  {
    id: 5,
    title: "Forrest Gump",
    posterUrl: "https://via.placeholder.com/200x300?text=Movie5",
    year: 1994,
  },
  {
    id: 6,
    title: "Inception",
    posterUrl: "https://via.placeholder.com/200x300?text=Movie6",
    year: 2010,
  },
];

function Step2Movies({
  profileData,
  setProfileData,
  onNext,
  onBack,
}: Step2Movies) {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Movie[]>([]);

  // TODO: Replace with real API call when backend is ready
  const handleSearch = async () => {
    // For now, just load mock movies
    setSearchResults(MOCK_MOVIES);

    // LATER: Replace above line with this:
    // const response = await fetch(`/api/movies/search?q=${searchQuery}`);
    // const results = await response.json();
    // setSearchResults(results);
  };

  // TODO: Update to handle Movie objects instead of strings when backend is ready
  const addToLiked = (movieTitle: string) => {
    if (profileData.likedMovies.length < 5) {
      setProfileData({
        ...profileData,
        likedMovies: [...profileData.likedMovies, movieTitle],
      });
    }
  };

  const addToDisliked = (movieTitle: string) => {
    if (profileData.dislikedMovies.length < 5) {
      setProfileData({
        ...profileData,
        dislikedMovies: [...profileData.dislikedMovies, movieTitle],
      });
    }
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
    <div className="border-4 border-black p-8">
      <h2 className="text-3xl mb-6" style={{ fontFamily: "impact" }}>
        FAVOURITE MOBIES OF ALB TIMBE
      </h2>

      {/* Search Bar */}
      <div className="mb-6 flex gap-2">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyPress={(e) => e.key === "Enter" && handleSearch()}
          className="flex-1 border-4 border-black p-4 text-xl"
          style={{ fontFamily: "impact" }}
          placeholder="Search for your favourite movies..."
        />
        <button
          onClick={handleSearch}
          className="border-4 border-black px-8 py-4 hover:bg-black hover:text-white"
          style={{ fontFamily: "impact" }}
        >
          SEARCH
        </button>
      </div>

      {/* Movie Grid */}
      <div className="border-4 border-black p-6 mb-6 min-h-96">
        <div className="grid grid-cols-6 gap-4">
          {searchResults.length === 0 ? (
            <div className="col-span-6 text-center py-20">
              <p
                style={{ fontFamily: "impact" }}
                className="text-2xl text-gray-400"
              >
                Search results will appear here
              </p>
            </div>
          ) : (
            searchResults.map((movie) => (
              <div
                key={movie.id}
                className="border-2 border-black cursor-pointer hover:bg-gray-100"
              >
                <img
                  src={movie.posterUrl}
                  alt={movie.title}
                  className="w-full aspect-[2/3] object-cover"
                />
                <div className="p-2">
                  <p style={{ fontFamily: "impact" }} className="text-sm">
                    {movie.title}
                  </p>
                  <div className="flex gap-2 mt-2">
                    <button
                      onClick={() => addToLiked(movie.title)}
                      className="flex-1 border border-black px-2 py-1 text-xs hover:bg-green-200"
                      style={{ fontFamily: "impact" }}
                    >
                      LIKE
                    </button>
                    <button
                      onClick={() => addToDisliked(movie.title)}
                      className="flex-1 border border-black px-2 py-1 text-xs hover:bg-red-200"
                      style={{ fontFamily: "impact" }}
                    >
                      DISLIKE
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Selected Movies Display */}
      <div className="grid grid-cols-2 gap-6 mb-6">
        {/* Liked Movies */}
        <div>
          <h3 className="text-xl mb-3" style={{ fontFamily: "impact" }}>
            Liked Movies ({profileData.likedMovies.length}/5)
          </h3>
          <ul className="space-y-2">
            {profileData.likedMovies.map((movie: string, index: number) => (
              <li
                key={index}
                className="flex justify-between items-center border-2 border-black p-2"
                style={{ fontFamily: "impact" }}
              >
                {movie}
                <button
                  onClick={() => removeFromLiked(index)}
                  className="text-red-600 hover:text-red-800"
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Disliked Movies */}
        <div>
          <h3 className="text-xl mb-3" style={{ fontFamily: "impact" }}>
            Disliked Movies ({profileData.dislikedMovies.length}/5)
          </h3>
          <ul className="space-y-2">
            {profileData.dislikedMovies.map((movie: string, index: number) => (
              <li
                key={index}
                className="flex justify-between items-center border-2 border-black p-2"
                style={{ fontFamily: "impact" }}
              >
                {movie}
                <button
                  onClick={() => removeFromDisliked(index)}
                  className="text-red-600 hover:text-red-800"
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="flex gap-4">
        <button
          onClick={onBack}
          className="border-2 border-black px-6 py-2 hover:bg-black hover:text-white"
          style={{ fontFamily: "impact" }}
        >
          Back
        </button>
        <button
          onClick={onNext}
          disabled={
            profileData.likedMovies.length !== 5 ||
            profileData.dislikedMovies.length !== 5
          }
          className="border-2 border-black px-6 py-2 hover:bg-black hover:text-white disabled:opacity-50"
          style={{ fontFamily: "impact" }}
        >
          Next
        </button>
      </div>
    </div>
  );
}

export default Step2Movies;
