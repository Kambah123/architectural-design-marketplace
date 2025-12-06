import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { ArrowLeft, Heart, Bookmark, Eye, Download, Share, MapPin, Globe, CheckCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface DesignDetailProps {
  designId: string;
  onBack: () => void;
}

export function DesignDetail({ designId, onBack }: DesignDetailProps) {
  const design = useQuery(api.designs.get, { id: designId as any });
  const userInteractions = useQuery(api.designs.getUserInteractions, { designId: designId as any });
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  
  const likeDesign = useMutation(api.designs.like);
  const saveDesign = useMutation(api.designs.save);

  const handleLike = async () => {
    try {
      const liked = await likeDesign({ designId: designId as any });
      toast.success(liked ? "Design liked!" : "Like removed");
    } catch (error) {
      toast.error("Failed to like design");
    }
  };

  const handleSave = async () => {
    try {
      const saved = await saveDesign({ designId: designId as any });
      toast.success(saved ? "Design saved!" : "Save removed");
    } catch (error) {
      toast.error("Failed to save design");
    }
  };

  const handleShare = async () => {
    try {
      await navigator.share({
        title: design?.title,
        text: design?.description,
        url: window.location.href,
      });
    } catch (error) {
      // Fallback to clipboard
      navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied to clipboard!");
    }
  };

  const formatPrice = (price: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency.toUpperCase(),
      minimumFractionDigits: 0,
    }).format(price / 100);
  };

  if (design === undefined) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="bg-[#2A2D34] rounded h-8 w-32 mb-8"></div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-[#2A2D34] rounded-xl h-96"></div>
            <div className="space-y-4">
              <div className="bg-[#2A2D34] rounded h-8 w-3/4"></div>
              <div className="bg-[#2A2D34] rounded h-4 w-full"></div>
              <div className="bg-[#2A2D34] rounded h-4 w-2/3"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!design) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
        <div className="text-center py-16">
          <p className="text-gray-400 text-lg">Design not found</p>
        </div>
      </div>
    );
  }

  const images = [design.thumbnailUrl, ...design.imageUrls].filter(Boolean);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Back Button */}
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-8"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Images */}
        <div className="space-y-4">
          {/* Main Image */}
          <div className="aspect-[4/3] rounded-xl overflow-hidden bg-[#1A1D23]">
            {images[selectedImageIndex] ? (
              <img
                src={images[selectedImageIndex]}
                alt={design.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-500">
                No image available
              </div>
            )}
          </div>

          {/* Thumbnail Gallery */}
          {images.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {images.map((image, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImageIndex(index)}
                  className={`aspect-square rounded-lg overflow-hidden border-2 transition-colors ${
                    selectedImageIndex === index
                      ? "border-blue-500"
                      : "border-transparent hover:border-gray-600"
                  }`}
                >
                  <img
                    src={image || ""}
                    alt={`${design.title} ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="space-y-6">
          {/* Header */}
          <div>
            <div className="flex items-start justify-between mb-4">
              <div>
                <h1 className="text-3xl font-bold mb-2">{design.title}</h1>
                <div className="flex items-center gap-2 mb-4">
                  <span className="bg-blue-500/20 text-blue-400 px-3 py-1 rounded-full text-sm font-medium capitalize">
                    {design.category}
                  </span>
                  {design.tags.map((tag) => (
                    <span
                      key={tag}
                      className="bg-[#2A2D34] text-gray-300 px-3 py-1 rounded-full text-sm"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-blue-400 mb-1">
                  {formatPrice(design.price, design.currency)}
                </div>
              </div>
            </div>

            <p className="text-gray-300 leading-relaxed">{design.description}</p>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <button className="flex-1 bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-6 rounded-xl transition-colors">
              Purchase Design
            </button>
            <button
              onClick={handleLike}
              className={`p-3 rounded-xl border transition-colors ${
                userInteractions?.liked
                  ? "bg-red-500/20 border-red-500 text-red-400"
                  : "bg-[#1A1D23] border-[#2A2D34] text-gray-400 hover:border-red-500 hover:text-red-400"
              }`}
            >
              <Heart className={`w-5 h-5 ${userInteractions?.liked ? "fill-current" : ""}`} />
            </button>
            <button
              onClick={handleSave}
              className={`p-3 rounded-xl border transition-colors ${
                userInteractions?.saved
                  ? "bg-blue-500/20 border-blue-500 text-blue-400"
                  : "bg-[#1A1D23] border-[#2A2D34] text-gray-400 hover:border-blue-500 hover:text-blue-400"
              }`}
            >
              <Bookmark className={`w-5 h-5 ${userInteractions?.saved ? "fill-current" : ""}`} />
            </button>
            <button
              onClick={handleShare}
              className="p-3 rounded-xl border border-[#2A2D34] text-gray-400 hover:border-gray-500 hover:text-gray-300 transition-colors"
            >
              <Share className="w-5 h-5" />
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-4 gap-4 p-4 bg-[#1A1D23] rounded-xl">
            <div className="text-center">
              <div className="flex items-center justify-center mb-1">
                <Heart className="w-4 h-4 text-red-400" />
              </div>
              <div className="text-lg font-semibold">{design.likeCount}</div>
              <div className="text-xs text-gray-400">Likes</div>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center mb-1">
                <Bookmark className="w-4 h-4 text-blue-400" />
              </div>
              <div className="text-lg font-semibold">{design.saveCount}</div>
              <div className="text-xs text-gray-400">Saves</div>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center mb-1">
                <Eye className="w-4 h-4 text-green-400" />
              </div>
              <div className="text-lg font-semibold">{design.viewCount}</div>
              <div className="text-xs text-gray-400">Views</div>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center mb-1">
                <Download className="w-4 h-4 text-orange-400" />
              </div>
              <div className="text-lg font-semibold">{design.downloadCount}</div>
              <div className="text-xs text-gray-400">Downloads</div>
            </div>
          </div>

          {/* Author */}
          <div className="p-4 bg-[#1A1D23] rounded-xl">
            <h3 className="font-semibold mb-3">About the Creator</h3>
            <div className="flex items-start gap-3">
              {design.author.avatar ? (
                <img
                  src={design.author.avatar}
                  alt={design.author.name}
                  className="w-12 h-12 rounded-full object-cover"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-[#2A2D34] flex items-center justify-center">
                  <span className="text-lg font-semibold">
                    {design.author.name.charAt(0).toUpperCase()}
                  </span>
                </div>
              )}
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="font-medium">{design.author.name}</h4>
                  {design.author.isVerified && (
                    <CheckCircle className="w-4 h-4 text-blue-400" />
                  )}
                </div>
                {design.author.bio && (
                  <p className="text-sm text-gray-400 mb-2">{design.author.bio}</p>
                )}
                <div className="flex items-center gap-4 text-xs text-gray-500">
                  {design.author.location && (
                    <div className="flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      <span>{design.author.location}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
