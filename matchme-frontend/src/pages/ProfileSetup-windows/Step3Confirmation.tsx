import { ProfileData } from "../../pages/ProfileSetup";


interface Step1BasicInfo {
  profileData: ProfileData;
  setProfileData: React.Dispatch<React.SetStateAction<ProfileData>>;
  onNext: () => void;
}

export default Step3Confirmation;