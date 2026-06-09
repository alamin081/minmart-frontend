/**
 * GoogleSeoPreview — Realistic Google SERP preview card
 * Updates live as user types in SEO fields.
 */

interface GoogleSeoPreviewProps {
  title: string;
  description: string;
  url: string;
  fallbackTitle?: string;
}

export function GoogleSeoPreview({
  title,
  description,
  url,
  fallbackTitle = 'Page Title',
}: GoogleSeoPreviewProps) {
  const displayTitle = title || fallbackTitle;
  const displayDesc = description || 'Add a meta description to improve search visibility...';

  return (
    <div className="border border-gray-200 rounded-xl p-5 bg-white">
      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-3">
        Google Search Preview
      </p>
      <div className="max-w-xl space-y-0.5">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shrink-0">
            <span className="text-white text-[9px] font-bold">M</span>
          </div>
          <div className="min-w-0">
            <p className="text-xs text-gray-700 font-medium truncate">MinMart</p>
            <p className="text-[11px] text-green-700 truncate">
              https://minmart.com › {url}
            </p>
          </div>
        </div>
        <h3 className="text-lg font-medium text-[#1a0dab] leading-snug line-clamp-1 cursor-pointer hover:underline">
          {displayTitle}
        </h3>
        <p className="text-[13px] text-gray-600 leading-relaxed line-clamp-2">
          {displayDesc}
        </p>
      </div>
    </div>
  );
}
