import { ProfileData } from "../../pages/ProfileSetup";


interface Step2Movies {
  profileData: ProfileData;
  setProfileData: React.Dispatch<React.SetStateAction<ProfileData>>;
  onNext: () => void;
}

export default Step2Movies;