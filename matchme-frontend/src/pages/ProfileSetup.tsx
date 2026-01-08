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
  profilePicture: File | null;
  likedMovies: number[];
  dislikedMovies: number[];
}

function ProfileSetup() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [profileData, setProfileData] = useState<ProfileData>({
    name: "",
    location: "",
    bio: "",
    profilePicture: null,
    likedMovies: [],
    dislikedMovies: [],
  });

  const handleNext = () => {
    if (currentStep < 3) setCurrentStep(currentStep + 1);
  };

  const handleBack = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const handleSubmit = async () => {
    setLoading(true);
    setErrorMessage(null);

    const token = localStorage.getItem("authToken"); // or authService.getToken()
    if (!token) {
      setErrorMessage("CRITICAL ERROR: No authentication token found.");
      return;
    }

    const formData = new FormData();

    // Package the profile info into a JSON Blob
    const profileDto = {
      name: profileData.name,
      location: profileData.location,
      bio: profileData.bio,
      likedMovies: profileData.likedMovies,
      dislikedMovies: profileData.dislikedMovies
    };

    formData.append("data", new Blob([JSON.stringify(profileDto)], {
      type: "application/json"
    }));

    // Append the image if it exists
    if (profileData.profilePicture instanceof File) {
      formData.append("image", profileData.profilePicture);
    }

    try {
      const response = await fetch("http://localhost:9090/api/users/me", {
        method: "PATCH",
        headers: {
          "Authorization": `Bearer ${token}`,
          // Note: Do NOT set Content-Type header here
        },
        body: formData,
      });

      if (response.status === 403) {
        throw new Error("Access Denied: Check backend CORS/Security settings.");
      }

      if (!response.ok) {
        const errorData = await response.text();
        throw new Error(errorData || "Transmission failed");
      }

      navigate("/ViewProfile");
    } catch (error: any) {
      setErrorMessage(error.message); // ✅ Use it here
    } finally {
      setLoading(false); // ✅ Turn off loading spinner/disabled state
    }
  };

  return (
      <>
        <AlienBackground />
        <div className="min-h-screen p-8 relative z-10">
          <div className="max-w-7xl mx-auto">
            <div className="mb-8">
              <p className="text-3xl text-green-400 alien-glow" style={{ fontFamily: "Sevastopol Interface" }}>
                Step {currentStep} of 3: Profile Setup
              </p>
            </div>

            {errorMessage && (
                <div className="mb-4 p-4 bg-red-900/40 border border-red-500 text-red-200 alien-glow">
                  CRITICAL ERROR: {errorMessage}
                </div>
            )}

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
                <div className={loading ? "opacity-50 pointer-events-none" : ""}>
                  <Step3Confirmation
                      profileData={profileData}
                      onSubmit={handleSubmit}
                      onBack={handleBack}
                  />
                  {loading && (
                      <p className="text-green-500 mt-4 text-center animate-pulse" style={{ fontFamily: "Sevastopol Interface" }}>
                        TRANSMITTING TO SEVASTOPOL SERVER...
                      </p>
                  )}
                </div>
            )}
          </div>
        </div>
      </>
  );
}

export default ProfileSetup;