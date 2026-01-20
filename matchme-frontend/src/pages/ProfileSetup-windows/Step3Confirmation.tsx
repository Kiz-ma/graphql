import type { ProfileData, Movie } from "../../types/types.ts";

interface Step3Props {
  profileData: ProfileData;
  onSubmit: () => void;
  onBack: () => void;
}

function Step3Confirmation({ profileData, onSubmit, onBack }: Step3Props) {
  const getPreviewUrl = (pic: File | string | null): string | undefined => {
    if (!pic) return undefined;
    if (pic instanceof File) {
      return URL.createObjectURL(pic);
    }
    return `http://localhost:9090/user-photos/${pic}`;
  };

  return (
    <div className="w-full max-w-[1600px] mx-auto border-2 md:border-4 border-green-400 alien-glow p-4 md:p-8 my-2 md:my-4 bg-black/80 backdrop-blur-sm">
      <h2
        className="text-2xl md:text-3xl lg:text-5xl mb-4 md:mb-8 text-green-400 text-center alien-glow"
        style={{ fontFamily: "Sevastopol Interface" }}
      >
        PROFILE OVERVIEW
      </h2>

      {/* Mobile: Stack vertically, Desktop: Side by side */}
      <div className="flex flex-col lg:flex-row gap-4 md:gap-8 mb-4 md:mb-8">
        {/* Left Column: Image and Movies */}
        <div className="w-full lg:w-[350px] flex-shrink-0">
          {/* Profile Picture */}
          {profileData.profilePicture && (
            <div className="mb-4 md:mb-6">
              <p
                className="font-bold text-xl md:text-2xl lg:text-3xl mb-2 md:mb-4 text-green-400"
                style={{ fontFamily: "Sevastopol Interface" }}
              >
                Profile Picture:
              </p>
              <img
                src={getPreviewUrl(profileData.profilePicture)}
                alt="Profile"
                className="w-48 h-48 md:w-64 md:h-64 mx-auto lg:mx-0 object-cover border-2 md:border-4 border-green-500 alien-glow"
              />
            </div>
          )}

          {/* Favorite Genres Section */}
          <div className="mb-4 md:mb-6">
            <p
              className="font-bold text-xl md:text-2xl lg:text-3xl mb-2 md:mb-3 text-green-400"
              style={{ fontFamily: "Sevastopol Interface" }}
            >
              Favorite Genres:
            </p>
            <div className="flex flex-wrap gap-2">
              {profileData.favoriteGenres && profileData.favoriteGenres.length > 0 ? (
                profileData.favoriteGenres.map((genre, index) => (
                  <span
                    key={index}
                    className="border border-green-500 bg-green-900/30 px-3 py-1 text-base md:text-lg text-green-300"
                    style={{ fontFamily: "Sevastopol Interface" }}
                  >
                    {genre}
                  </span>
                ))
              ) : (
                <span className="text-green-600 text-lg">NONE SELECTED</span>
              )}
            </div>
          </div>

          {/* Liked Movies Section */}
          <div className="mb-4 md:mb-6">
            <p
              className="font-bold text-xl md:text-2xl lg:text-3xl mb-2 md:mb-3 text-green-400"
              style={{ fontFamily: "Sevastopol Interface" }}
            >
              Movies you like:
            </p>
            <ul className="list-disc list-inside space-y-1 md:space-y-2">
              {profileData.favoriteMovies.map((movie: Movie, index: number) => (
                <li
                  key={index}
                  className="text-base md:text-lg lg:text-xl text-green-300"
                  style={{ fontFamily: "Sevastopol Interface" }}
                >
                  {movie.title} ({movie.year})
                </li>
              ))}
            </ul>
          </div>

          {/* Disliked Movies Section */}
          <div>
            <p
              className="font-bold text-xl md:text-2xl lg:text-3xl mb-2 md:mb-3 text-orange-500 alien-glow-red"
              style={{ fontFamily: "Sevastopol Interface" }}
            >
              Movies you dislike:
            </p>
            <ul className="list-disc list-inside space-y-1 md:space-y-2">
              {profileData.dislikedMovies.map((movie: Movie, index: number) => (
                <li
                  key={index}
                  className="text-base md:text-lg lg:text-xl text-orange-400 alien-glow-red"
                  style={{ fontFamily: "Sevastopol Interface" }}
                >
                  {movie.title} ({movie.year})
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right Column: Info Fields (Name, Location, Bio) */}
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

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3 md:gap-4 mt-4 md:mt-8">
        <button
          onClick={onBack}
          className="border-2 md:border-4 border-green-500 bg-green-900/50 hover:bg-green-700 px-6 md:px-8 py-2 md:py-3 text-green-300 hover:text-white text-lg md:text-xl lg:text-2xl font-bold alien-glow transition-all"
          style={{ fontFamily: "Sevastopol Interface" }}
        >
          BACK
        </button>
        <button
          onClick={onSubmit}
          className="flex-1 border-2 md:border-4 border-green-500 bg-green-600 hover:bg-green-700 px-6 md:px-8 py-2 md:py-3 text-black hover:text-white text-lg md:text-xl lg:text-2xl font-bold alien-glow transition-all transform hover:scale-105"
          style={{ fontFamily: "Sevastopol Interface" }}
        >
          CONFIRM PROFILE
        </button>
      </div>
    </div>
  );
}

export default Step3Confirmation;