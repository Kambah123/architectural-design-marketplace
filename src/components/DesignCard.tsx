import { Heart, Bookmark } from "lucide-react";
import { Link } from "react-router-dom";

interface DesignCardProps {
  id: string;
  title: string;
  imageUrl?: string;
  authorName: string;
  authorAvatar?: string;
  likes: number;
  className?: string;
}

export function DesignCard({
  id,
  title,
  imageUrl,
  authorName,
  authorAvatar,
  likes,
  className,
}: DesignCardProps) {
  return (
    <div className={`group relative flex flex-col gap-2 break-inside-avoid mb-6 ${className}`}>
      {/* Image Container */}
      <Link to={`/design/${id}`} className="relative overflow-hidden rounded-xl bg-muted aspect-[4/5]">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-secondary/10 text-muted-foreground">
            <span className="text-xs font-medium uppercase tracking-widest">Preview</span>
          </div>
        )}

        {/* Overlay Gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

        {/* Floating Actions */}
        <div className="absolute top-3 right-3 flex flex-col gap-2 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <button className="h-8 w-8 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white hover:bg-white hover:text-black transition-colors">
            <Heart className="h-4 w-4" />
          </button>
          <button className="h-8 w-8 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white hover:bg-white hover:text-black transition-colors">
            <Bookmark className="h-4 w-4" />
          </button>
        </div>
      </Link>

      {/* Info */}
      <div className="flex justify-between items-start pt-1">
        <div>
          <h3 className="font-medium text-sm leading-tight text-foreground group-hover:text-primary transition-colors">
            {title}
          </h3>
          <div className="flex items-center gap-1.5 mt-1">
            {authorAvatar ? (
              <img src={authorAvatar} alt={authorName} className="w-4 h-4 rounded-full bg-muted object-cover" />
            ) : (
              <div className="w-4 h-4 rounded-full bg-muted" />
            )}
            <span className="text-xs text-muted-foreground">{authorName}</span>
          </div>
        </div>
        <div className="flex items-center gap-1 text-muted-foreground">
          <Heart className="w-3 h-3" />
          <span className="text-xs font-medium">{likes}</span>
        </div>
      </div>
    </div>
  );
}
