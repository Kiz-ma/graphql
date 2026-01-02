import type { ProfileData } from "../ProfileSetup";

interface Step3Props {
  profileData: ProfileData;
  onSubmit: () => void;
  onBack: () => void;
}

function Step3Confirmation({ profileData, onSubmit, onBack }: Step3Props) {
  return (
    <div className="w-full max-w-[1600px] mx-auto border-4 border-green-400 alien-glow p-8 my-4">
      <h2
        className="text-5xl mb-8 text-green-900 text-center"
        style={{ fontFamily: "Sevastopol Interface" }}
      >
        Profile overview
      </h2>

      <div className="flex gap-8 mb-8">
        {/* Left Side - Profile Picture */}
        <div className="flex-shrink-0 w-[350px]">
          {profileData.profilePicture && (
            <div>
              <p
                className="font-bold text-3xl mb-4 text-green-600"
                style={{ fontFamily: "Sevastopol Interface" }}
              >
                Profile Picture:
              </p>
              <img
                src={profileData.profilePicture}
                alt="Profile"
                className="w-64 h-64 object-cover border-4 border-black"
              />
            </div>
          )}

          {/* Movies Lists Below Picture */}
          <div className="mt-8">
            {/* Liked Movies - Green */}
            <div className="mb-6">
              <p
                className="font-bold text-3xl mb-3 text-green-600"
                style={{ fontFamily: "Sevastopol Interface" }}
              >
                Movies you like:
              </p>
              <ul className="list-disc list-inside space-y-2">
                {profileData.likedMovies.map((movie: string, index: number) => (
                  <li
                    key={index}
                    className="text-xl text-green-600"
                    style={{ fontFamily: "Sevastopol Interface" }}
                  >
                    {movie}
                  </li>
                ))}
              </ul>
            </div>

            {/* Disliked Movies - Red */}
            <div>
              <p
                className="font-bold text-3xl mb-3 text-red-600"
                style={{ fontFamily: "Sevastopol Interface" }}
              >
                Movies you dislike:
              </p>
              <ul className="list-disc list-inside space-y-2">
                {profileData.dislikedMovies.map(
                  (movie: string, index: number) => (
                    <li
                      key={index}
                      className="text-xl text-red-600"
                      style={{ fontFamily: "Sevastopol Interface" }}
                    >
                      {movie}
                    </li>
                  )
                )}
              </ul>
            </div>
          </div>
        </div>

        {/* Right Side - Info Fields */}
        <div className="flex-1 space-y-6 min-w-0">
          {/* Name Field */}
          <div>
            <p
              className="font-bold text-3xl mb-2 text-green-600"
              style={{ fontFamily: "Sevastopol Interface" }}
            >
              Name:
            </p>
            <div
              className="border-4 border-black p-4 bg-white rounded-lg text-2xl w-full overflow-hidden"
              style={{
                fontFamily: "Sevastopol Interface",
                wordBreak: "break-word",
              }}
            >
              {profileData.name}
            </div>
          </div>

          {/* Location Field */}
          <div>
            <p
              className="font-bold text-3xl mb-2 text-green-600"
              style={{ fontFamily: "Sevastopol Interface" }}
            >
              Location:
            </p>
            <div
              className="border-4 border-black p-4 bg-white rounded-lg text-2xl w-full overflow-hidden"
              style={{
                fontFamily: "Sevastopol Interface",
                wordBreak: "break-word",
              }}
            >
              {profileData.location}
            </div>
          </div>

          {/* Bio Field - Fixed overflow */}
          <div>
            <p
              className="font-bold text-3xl mb-2 text-green-600"
              style={{ fontFamily: "Sevastopol Interface" }}
            >
              Bio:
            </p>
            <div
              className="border-4 border-black p-4 bg-white rounded-lg text-xl h-[300px] w-full overflow-y-auto overflow-x-hidden"
              style={{
                fontFamily: "Sevastopol Interface",
                wordBreak: "break-word",
                overflowWrap: "break-word",
                whiteSpace: "pre-wrap",
              }}
            >
              {profileData.bio}
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="flex gap-4 mt-8">
        <button
          onClick={onBack}
          className="border-4 border-black px-8 py-3 hover:bg-black hover:text-white text-2xl"
          style={{ fontFamily: "Sevastopol Interface" }}
        >
          BACK
        </button>
        <button
          onClick={onSubmit}
          className="border-4 border-black px-8 py-3 hover:bg-black hover:text-white text-2xl"
          style={{ fontFamily: "Sevastopol Interface" }}
        >
          CONFIRM PROFILE
        </button>
      </div>
    </div>
  );
}

export default Step3Confirmation;
