import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Step1BasicInfo from "./ProfileSetup-windows/Step1basicInfo";
import Step2Movies from "./ProfileSetup-windows/Step2Movies";
import Step3Confirmation from "./ProfileSetup-windows/Step3Confirmation";
import AlienBackground from "../components/alien-background";
import "../styles/crt-effect.css";

export interface ProfileData {
  name: string;
  location: string;
  bio: string;
  profilePicture: string;
  likedMovies: string[];
  dislikedMovies: string[];
}

function ProfileSetup() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [profileData, setProfileData] = useState<ProfileData>({
    name: "",
    location: "",
    bio: "",
    profilePicture: "",
    likedMovies: [],
    dislikedMovies: [],
  });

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
    // needs to be changed later, so profiles saves to backend
    console.log("Profile data:", profileData);
    localStorage.setItem("profile", JSON.stringify(profileData));
    navigate("/dashboard");
  };

  return (
    <>
      <AlienBackground />

      <div className="min-h-screen p-8 relative z-10">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <p
              className="text-3xl text-green-400 alien-glow"
              style={{ fontFamily: "Sevastopol Interface" }}
            >
              Step {currentStep} of 3: Profile Setup
            </p>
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

export default ProfileSetup;
