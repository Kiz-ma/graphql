import { ProfileData } from "../ProfileSetup";


interface Step1props {
    profileData: ProfileData;
    setProfileData: React.Dispatch<React.SetStateAction<ProfileData>>;
    onNext: () => void;
}

function Step1BasicInfo({ profileData, setProfileData, onNext}: Step1props) {
    const handleChange = (field: keyof ProfileData, value: string) => {
        setProfileData({ ...profileData, [field]: value});
    };
    
    return (
      <div className="border-4 border-black p-8">
        <h2 className="text-3xl mb-6" style={{ fontFamily: "impact" }}>
          Insert info to get doxxed
        </h2>

        <div className="space-y-4">
          <div>
            <label className="block mb-2" style={{ fontFamily: "impact " }}>
              Name
            </label>
            <input
              value={profileData.location}
              onChange={(e) => handleChange("name", e.target.value)}
              required
              className="w-full border-2 border-black p-2"
              style={{ fontFamily: "impact" }}
              placeholder="John Match-me"
            />
          </div>
          <div>
            <label className="block mb-2" style={{ fontFamily: "impact " }}>
              Location
            </label>
            <input
              value={profileData.name}
              onChange={(e) => handleChange("name", e.target.value)}
              required
              className="w-full border-2 border-black p-2"
              style={{ fontFamily: "impact" }}
              placeholder="Match-me city"
            />
          </div>

          <div>
            <label className="block mb-2" style={{ fontFamily: "impact " }}>
              Bio
            </label>
            <input
              value={profileData.bio}
              onChange={(e) => handleChange("name", e.target.value)}
              required
              className="w-full border-2 border-black p-2"
              style={{ fontFamily: "impact" }}
              placeholder="lol"
            />
          </div>

          <div>
            <label className="block mb-2" style={{ fontFamily: "impact " }}>
              Profile picture
            </label>
            <input
              type="text"
              value={profileData.profilePicture}
              onChange={(e) => handleChange("name", e.target.value)}
              className="w-full border-2 border-black p-2"
              style={{ fontFamily: "impact" }}
              placeholder="https://cdn.discordapp.com/attachments/1418693870362820709/1442795803306492007/G6gbmWiaAAAX5QU.png?ex=69295ecd&is=69280d4d&hm=25f41b7213a03a7816001509bf03f28202e7d14a3df0df043ad30202cad613b4"
            />
          </div>
        </div>
      </div>
    );
}

export default Step1BasicInfo;