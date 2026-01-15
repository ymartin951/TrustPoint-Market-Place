import React, { useState } from 'react';
import { Sparkles, RefreshCw, X } from 'lucide-react';
import { AI_DESCRIPTION_ENABLED } from '../config/features';

interface AIDescriptionGeneratorProps {
  imageUrl: string;
  category?: string;
  condition?: 'new' | 'used' | 'refurbished';
  location?: string;
  onDescriptionGenerated: (description: string) => void;
  disabled?: boolean;
}

export function AIDescriptionGenerator({
  imageUrl,
  category,
  condition,
  location,
  onDescriptionGenerated,
  disabled,
}: AIDescriptionGeneratorProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showInfo, setShowInfo] = useState(false);

  if (!AI_DESCRIPTION_ENABLED) {
    return null;
  }

  const generateDescription = async () => {
    setIsGenerating(true);
    setError(null);

    try {
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

      const response = await fetch(
        `${supabaseUrl}/functions/v1/generate-product-description`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${supabaseAnonKey}`,
          },
          body: JSON.stringify({
            imageUrl,
            category,
            condition,
            location,
          }),
        }
      );

      const data = await response.json();

      if (data.error) {
        setError(data.error);
        return;
      }

      if (data.description) {
        onDescriptionGenerated(data.description);
      }
    } catch (err) {
      console.error('Error generating description:', err);
      setError('Failed to generate description. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={generateDescription}
          disabled={disabled || isGenerating || !imageUrl}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg font-medium hover:from-purple-700 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          {isGenerating ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              Generate Description with AI
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => setShowInfo(!showInfo)}
          className="text-sm text-gray-600 hover:text-gray-800 underline"
        >
          How it works?
        </button>
      </div>

      {showInfo && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1 space-y-2">
              <h4 className="font-semibold text-blue-900">AI Description Generator</h4>
              <p className="text-sm text-blue-800">
                Our AI analyzes your product image to create a clear, honest description
                that helps buyers understand what you're selling.
              </p>
              <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
                <li>Describes what's visible in the image</li>
                <li>Highlights key features and condition</li>
                <li>Uses simple, buyer-friendly language</li>
                <li>You can edit the description before publishing</li>
              </ul>
              <button
                type="button"
                onClick={() => setShowInfo(false)}
                className="text-sm text-blue-600 hover:text-blue-800 font-medium"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <X className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm text-red-800">{error}</p>
              <button
                type="button"
                onClick={() => setError(null)}
                className="text-sm text-red-600 hover:text-red-800 font-medium mt-1"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}

      {!imageUrl && (
        <p className="text-sm text-gray-500">
          Upload an image first to generate a description
        </p>
      )}
    </div>
  );
}
