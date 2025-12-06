import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { DesignCard } from "./DesignCard";
import { MapPin, Globe, Edit, Settings } from "lucide-react";

export function Profile() {
  const profile = useQuery(api.profiles.current);
  const userDesigns = useQuery(
    api.profiles.getUserDesigns,
    profile ? { userId: profile.userId } : "skip"
  );

  if (profile === undefined) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="bg-[#2A2D34] rounded h-8 w-48 mb-8"></div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="bg-[#2A2D34] rounded-xl h-64"></div>
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-[#2A2D34] rounded h-6 w-32"></div>
              <div className="bg-[#2A2D34] rounded h-4 w-full"></div>
              <div className="bg-[#2A2D34] rounded h-4 w-2/3"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="text-center py-16">
          <p className="text-gray-400 text-lg">Profile not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Profile Header */}
      <div className="bg-[#1A1D23] rounded-xl p-6 mb-8">
        <div className="flex flex-col md:flex-row gap-6">
          {/* Avatar */}
          <div className="flex-shrink-0">
            {profile.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt={profile.displayName}
                className="w-24 h-24 rounded-full object-cover"
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-[#2A2D34] flex items-center justify-center">
                <span className="text-2xl font-bold">
                  {profile.displayName.charAt(0).toUpperCase()}
                </span>
              </div>
            )}
          </div>

          {/* Profile Info */}
          <div className="flex-1">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h1 className="text-2xl font-bold mb-1">{profile.displayName}</h1>
                <p className="text-gray-400">{profile.email}</p>
              </div>
              <button className="flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors">
                <Edit className="w-4 h-4" />
                Edit Profile
              </button>
            </div>

            {profile.bio && (
              <p className="text-gray-300 mb-4">{profile.bio}</p>
            )}

            <div className="flex items-center gap-4 text-sm text-gray-400">
              {profile.location && (
                <div className="flex items-center gap-1">
                  <MapPin className="w-4 h-4" />
                  <span>{profile.location}</span>
                </div>
              )}
              {profile.website && (
                <div className="flex items-center gap-1">
                  <Globe className="w-4 h-4" />
                  <a
                    href={profile.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-blue-400 transition-colors"
                  >
                    Website
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-[#2A2D34]">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-400">{userDesigns?.length || 0}</div>
            <div className="text-sm text-gray-400">Designs</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-400">{profile.totalSales}</div>
            <div className="text-sm text-gray-400">Sales</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-400">
              ${(profile.totalEarnings / 100).toFixed(2)}
            </div>
            <div className="text-sm text-gray-400">Earnings</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-400">
              {profile.isVerified ? "✓" : "—"}
            </div>
            <div className="text-sm text-gray-400">Verified</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-8">
        <div className="border-b border-[#2A2D34]">
          <nav className="flex gap-8">
            <button className="py-3 px-1 border-b-2 border-blue-500 text-blue-400 font-medium">
              My Designs
            </button>
            <button className="py-3 px-1 text-gray-400 hover:text-white transition-colors">
              Saved
            </button>
            <button className="py-3 px-1 text-gray-400 hover:text-white transition-colors">
              Purchases
            </button>
            <button className="py-3 px-1 text-gray-400 hover:text-white transition-colors">
              Analytics
            </button>
          </nav>
        </div>
      </div>

      {/* Designs Grid */}
      <div>
        {userDesigns === undefined ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-[#2A2D34] rounded-xl h-64 mb-4"></div>
                <div className="bg-[#2A2D34] rounded h-4 mb-2"></div>
                <div className="bg-[#2A2D34] rounded h-3 w-2/3"></div>
              </div>
            ))}
          </div>
        ) : userDesigns.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-gray-400 text-lg mb-4">No designs uploaded yet</p>
            <button className="px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded-lg transition-colors">
              Upload Your First Design
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {userDesigns.map((design) => (
              <DesignCard
                key={design._id}
                design={{
                  ...design,
                  author: {
                    name: profile.displayName,
                    avatar: profile.avatarUrl,
                    isVerified: profile.isVerified,
                  },
                }}
                onClick={() => {}}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
