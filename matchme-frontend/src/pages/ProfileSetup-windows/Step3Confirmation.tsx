import type { ProfileData } from "../ProfileSetup";

interface Step3Props {
  profileData: ProfileData;
  onSubmit: () => void;
  onBack: () => void;
}

function Step3Confirmation({ profileData, onSubmit, onBack }: Step3Props) {
  return (
    <div className="border-4 border-black p-8">
      <h2 className="text-3xl mb-6" style={{ fontFamily: "impact" }}>
        Profile overview
      </h2>

      <div className="space-y-4 mb-8">
        <div>
          <p className="font-bold" style={{ fontFamily: "impact" }}>
            Name:
          </p>
          <p style={{ fontFamily: "impact" }}>{profileData.name}</p>
        </div>
        <div>
          <p className="font-bold" style={{ fontFamily: "impact" }}>
            Location:
          </p>
          <p style={{ fontFamily: "impact" }}>{profileData.location}</p>
        </div>
        <div>
          <p className="font-bold" style={{ fontFamily: "impact" }}>
            Bio:
          </p>
          <p style={{ fontFamily: "impact" }}>{profileData.bio}</p>
        </div>
        {profileData.profilePicture && (
          <div>
            <p className="font-bold" style={{ fontFamily: "impact" }}>
              Profile Picture:
            </p>
            <img
              src={profileData.profilePicture}
              alt="Profile"
              className="w-32 h-32 object-cover border-2 border-black mt-2"
            />
          </div>
        )}
        <div>
          <p className="font-bold" style={{ fontFamily: "impact" }}>
            Movies you like:
          </p>
          <ul className="list-disc list-inside">
            {profileData.likedMovies.map((movie: string, index: number) => (
              <li key={index} style={{ fontFamily: "impact" }}>
                {movie}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="font-bold" style={{ fontFamily: "impact" }}>
            Movies you dislike:
          </p>
          <ul className="list-disc list-inside">
            {profileData.dislikedMovies.map((movie: string, index: number) => (
              <li key={index} style={{ fontFamily: "impact" }}>
                {movie}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="flex gap-4 mt-8">
        <button
          onClick={onBack}
          className="border-2 border-black px-6 py-2 hover:bg-black hover:text-white"
          style={{ fontFamily: "impact" }}
        >
          BACK
        </button>
        <button
          onClick={onSubmit}
          className="border-2 border-black px-6 py-2 hover:bg-black hover:text-white"
          style={{ fontFamily: "impact" }}
        >
          CONFIRM PROFILE
        </button>
      </div>
    </div>
  );
}

export default Step3Confirmation;
