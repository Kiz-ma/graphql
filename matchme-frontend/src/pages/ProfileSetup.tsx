import { useState } from "react";

export interface ProfileData {
  name: string;
  location: string;
  bio: string;
  profilePicture: string;
  likedMovies: string[];
  dislikedMovies: string[];
}

function ProfileSetup() {
  const [currentStep, setCurrentStep] = useState(1);
  const [profileData, setProfileData] = useState<ProfileData>({
    name: "",
    location: "",
    bio: "",
    profilePicture: "",
    likedMovies: [],
    dislikedMovies: [],
  });

  const [likedInput, setLikedInput] = useState("");
  const [dislikedInput, setDislikedInput] = useState("");

  const handleChange = (field: keyof ProfileData, value: string) => {
    setProfileData({ ...profileData, [field]: value });
  };

  const addLikedMovie = () => {
    if (likedInput && profileData.likedMovies.length < 5) {
      setProfileData({
        ...profileData,
        likedMovies: [...profileData.likedMovies, likedInput],
      });
      setLikedInput("");
    }
  };

  const addDislikedMovie = () => {
    if (dislikedInput && profileData.dislikedMovies.length < 5) {
      setProfileData({
        ...profileData,
        dislikedMovies: [...profileData.dislikedMovies, dislikedInput],
      });
      setDislikedInput("");
    }
  };

  const handleNext = () => {
    setCurrentStep(currentStep + 1);
  };

  const handleBack = () => {
    setCurrentStep(currentStep - 1);
  };

  const handleSubmit = () => {
    console.log("Profile submitted:", profileData);
    alert("Profile created successfully!");
    // Save to backend or localStorage here
  };

  return (
    <div className="min-h-screen bg-white p-8">
      <div className="max-w-2xl mx-auto">
        <h1
          className="text-4xl mb-8 text-center"
          style={{ fontFamily: "impact" }}
        >
          PROFILE SETUP
        </h1>

        {/* STEP 1: BASIC INFO */}
        {currentStep === 1 && (
          <div className="border-4 border-black p-8">
            <h2 className="text-3xl mb-6" style={{ fontFamily: "impact" }}>
              Insert info to get doxxed
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block mb-2" style={{ fontFamily: "impact" }}>
                  Name
                </label>
                <input
                  value={profileData.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                  required
                  className="w-full border-2 border-black p-2"
                  style={{ fontFamily: "impact" }}
                  placeholder="John Match-me"
                />
              </div>
              <div>
                <label className="block mb-2" style={{ fontFamily: "impact" }}>
                  Location
                </label>
                <input
                  value={profileData.location}
                  onChange={(e) => handleChange("location", e.target.value)}
                  required
                  className="w-full border-2 border-black p-2"
                  style={{ fontFamily: "impact" }}
                  placeholder="Match-me city"
                />
              </div>

              <div>
                <label className="block mb-2" style={{ fontFamily: "impact" }}>
                  Bio
                </label>
                <textarea
                  value={profileData.bio}
                  onChange={(e) => handleChange("bio", e.target.value)}
                  required
                  className="w-full border-2 border-black p-2"
                  style={{ fontFamily: "impact" }}
                  placeholder="Tell us about yourself..."
                  rows={4}
                />
              </div>

              <div>
                <label className="block mb-2" style={{ fontFamily: "impact" }}>
                  Profile picture URL
                </label>
                <input
                  type="text"
                  value={profileData.profilePicture}
                  onChange={(e) =>
                    handleChange("profilePicture", e.target.value)
                  }
                  className="w-full border-2 border-black p-2"
                  style={{ fontFamily: "impact" }}
                  placeholder="https://example.com/image.png"
                />
              </div>

              <button
                onClick={handleNext}
                disabled={
                  !profileData.name || !profileData.location || !profileData.bio
                }
                className="mt-6 border-2 border-black px-6 py-2 hover:bg-black hover:text-white disabled:opacity-50"
                style={{ fontFamily: "impact" }}
              >
                NEXT
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: MOVIES */}
        {currentStep === 2 && (
          <div className="border-4 border-black p-8">
            <h2 className="text-3xl mb-6" style={{ fontFamily: "impact" }}>
              FAVOURITE MOBIES OF ALB TIMBE
            </h2>

            <div className="flex gap-2 mb-4">
              <input
                type="text"
                value={likedInput}
                onChange={(e) => setLikedInput(e.target.value)}
                className="flex-1 border-2 border-black p-2"
                style={{ fontFamily: "impact" }}
                placeholder="Enter movie title lil bro"
              />
              <button
                onClick={addLikedMovie}
                disabled={profileData.likedMovies.length >= 5}
                className="border-2 border-black px-4 py-2 hover:bg-black hover:text-white disabled:opacity-50"
                style={{ fontFamily: "impact" }}
              >
                Add liked movie lil bro
              </button>
            </div>
            <ul className="list-disc list-inside mb-8">
              {profileData.likedMovies.map((movie, index) => (
                <li key={index} style={{ fontFamily: "impact" }}>
                  {movie}
                </li>
              ))}
            </ul>

            <div className="mb-8">
              <h3 className="text-xl mb-4" style={{ fontFamily: "impact" }}>
                add 5 worst movies ever
              </h3>
              <div className="flex gap-2 mb-4">
                <input
                  type="text"
                  value={dislikedInput}
                  onChange={(e) => setDislikedInput(e.target.value)}
                  className="flex-1 border-2 border-black p-2"
                  style={{ fontFamily: "impact" }}
                  placeholder="Enter movie title lil bro"
                />
                <button
                  onClick={addDislikedMovie}
                  disabled={profileData.dislikedMovies.length >= 5}
                  className="border-2 border-black px-4 py-2 hover:bg-black hover:text-white disabled:opacity-50"
                  style={{ fontFamily: "impact" }}
                >
                  Add disliked mobies
                </button>
              </div>
              <ul className="list-disc list-inside">
                {profileData.dislikedMovies.map((movie, index) => (
                  <li key={index} style={{ fontFamily: "impact" }}>
                    {movie}
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex gap-4">
              <button
                onClick={handleBack}
                className="border-2 border-black px-6 py-2 hover:bg-black hover:text-white"
                style={{ fontFamily: "impact" }}
              >
                Back
              </button>
              <button
                onClick={handleNext}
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
        )}

        {/* STEP 3: CONFIRMATION */}
        {currentStep === 3 && (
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
                  {profileData.likedMovies.map((movie, index) => (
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
                  {profileData.dislikedMovies.map((movie, index) => (
                    <li key={index} style={{ fontFamily: "impact" }}>
                      {movie}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex gap-4 mt-8">
              <button
                onClick={handleBack}
                className="border-2 border-black px-6 py-2 hover:bg-black hover:text-white"
                style={{ fontFamily: "impact" }}
              >
                BACK
              </button>
              <button
                onClick={handleSubmit}
                className="border-2 border-black px-6 py-2 hover:bg-black hover:text-white"
                style={{ fontFamily: "impact" }}
              >
                CONFIRM PROFILE
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ProfileSetup;
