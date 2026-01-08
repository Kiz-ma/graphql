import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Step1BasicInfo from "./ProfileSetup-windows/Step1basicInfo";
import Step2Movies from "./ProfileSetup-windows/Step2Movies";
import Step3Confirmation from "./ProfileSetup-windows/Step3Confirmation";
import AlienBackground from "../components/alien-background";
import type { ProfileData } from "./ProfileSetup";
import "../styles/crt-effect.css";

//!!!!!!EVERYTHING IS TEMPORARY, NEEDS TO BE CHANGED LATER TO WORK WITH BACKEND!!!!!!\\

function EditProfile() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [profileData, setProfileData] = useState<ProfileData>({
    name: "",
    location: "",
    bio: "",
    profilePicture: null,
    likedMovies: [],
    dislikedMovies: [],
  });
  const [loading, setLoading] = useState(true);
  const [hasProfile, setHasProfile] = useState(false);

  useEffect(() => {

    // Load existing profile from localStorage
    const savedProfile = localStorage.getItem("profile");

    if (savedProfile) {
      setProfileData(JSON.parse(savedProfile));
      setHasProfile(true);
    } else {

      // No profile exists, redirect to create one
      setHasProfile(false);
    }

    setLoading(false);
  }, []);

  const handleNext = () => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = () => {

    // Save updated profile to localStorage
    localStorage.setItem("profile", JSON.stringify(profileData));
    alert("Profile updated successfully!");
    navigate("/dashboard");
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

  if (!hasProfile) {
    return (
      <>
        <AlienBackground />
        <div className="min-h-screen flex flex-col items-center justify-center gap-6">
          <p
            className="text-4xl text-red-400 alien-glow-red text-center"
            style={{ fontFamily: "Sevastopol Interface" }}
          >
            NO PROFILE FOUND
          </p>
          <p
            className="text-2xl text-green-300 text-center"
            style={{ fontFamily: "Sevastopol Interface" }}
          >
            Please create a profile first
          </p>
          <div className="flex gap-4">
            <button
              onClick={() => navigate("/ProfileSetup")}
              className="border-4 border-green-500 bg-green-600 hover:bg-green-700 px-8 py-3 text-black hover:text-white text-2xl font-bold alien-glow transition-all"
              style={{ fontFamily: "Sevastopol Interface" }}
            >
              CREATE PROFILE
            </button>
            <button
              onClick={() => navigate("/dashboard")}
              className="border-4 border-red-500 bg-red-900/50 hover:bg-red-700 px-8 py-3 text-red-300 hover:text-white text-2xl font-bold alien-glow-red transition-all"
              style={{ fontFamily: "Sevastopol Interface" }}
            >
              BACK TO DASHBOARD
            </button>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <AlienBackground />

      <div className="min-h-screen p-8 relative z-10">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8 flex justify-between items-center">
            <p
              className="text-3xl text-green-400 alien-glow"
              style={{ fontFamily: "Sevastopol Interface" }}
            >
              Edit Profile - Step {currentStep} of 3
            </p>

            <button
              onClick={() => navigate("/dashboard")}
              className="border-4 border-red-500 bg-red-900/50 hover:bg-red-700 px-6 py-2 text-red-300 hover:text-white text-xl font-bold alien-glow-red transition-all"
              style={{ fontFamily: "Sevastopol Interface" }}
            >
              CANCEL
            </button>
          </div>

          {currentStep === 1 && (
            <Step1BasicInfo
              profileData={profileData}
              setProfileData={setProfileData}
              onNext={handleNext}
            />
          )}

          {currentStep === 2 && (
            <Step2Movies
              profileData={profileData}
              setProfileData={setProfileData}
              onNext={handleNext}
              onBack={handleBack}
            />
          )}

          {currentStep === 3 && (
            <Step3Confirmation
              profileData={profileData}
              onSubmit={handleSubmit}
              onBack={handleBack}
            />
          )}
        </div>
      </div>
    </>
  );
}

export default EditProfile;
