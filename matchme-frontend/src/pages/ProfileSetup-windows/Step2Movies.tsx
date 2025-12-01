import type { ProfileData } from "../ProfileSetup";
import { useState } from "react";

interface Step2Movies {
  profileData: ProfileData;
  setProfileData: React.Dispatch<React.SetStateAction<ProfileData>>;
  onNext: () => void;
  onBack: () => void;
}

function Step2Movies({
  profileData,
  setProfileData,
  onNext,
  onBack,
}: Step2Movies) {
  const [likedInput, setLikedInput] = useState("");
  const [dislikedInput, setDislikedInput] = useState("");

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

  return (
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
        {profileData.likedMovies.map((movie: string, index: number) => (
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
          {profileData.dislikedMovies.map((movie: string, index: number) => (
            <li key={index} style={{ fontFamily: "impact" }}>
              {movie}
            </li>
          ))}
        </ul>
      </div>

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
