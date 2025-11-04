'use client';

import { useState } from 'react';
import { useDropzone } from 'react-dropzone';

export default function Home() {
  const [formData, setFormData] = useState({
    productName: '',
    landingUrl: '',
    niche: '',
    maxImages: 5,
    variantsPerPlatform: 3,
    openaiKey: '',
    replicateKey: '',
  });
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: (acceptedFiles) => {
      if (acceptedFiles.length > 0) {
        setFile(acceptedFiles[0]);
      }
    },
    accept: {
      'application/pdf': ['.pdf'],
      'application/zip': ['.zip'],
      'text/plain': ['.txt'],
    },
    maxFiles: 1,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      alert('Please upload a product file');
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const fileData = new FormData();
      fileData.append('file', file);
      fileData.append('productName', formData.productName);
      fileData.append('landingUrl', formData.landingUrl);
      fileData.append('niche', formData.niche);
      fileData.append('maxImages', formData.maxImages.toString());
      fileData.append('variantsPerPlatform', formData.variantsPerPlatform.toString());
      fileData.append('openaiKey', formData.openaiKey);
      fileData.append('replicateKey', formData.replicateKey);

      const response = await fetch('/api/generate', {
        method: 'POST',
        body: fileData,
      });

      const data = await response.json();
      setResult(data);
    } catch (error) {
      console.error('Error:', error);
      setResult({ status: 'failed', error: 'Failed to generate marketing assets' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            AI Organic Marketing Agent
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            Upload your digital product and generate viral marketing assets for all platforms
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* File Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Product File (PDF/ZIP/TXT)
              </label>
              <div
                {...getRootProps()}
                className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                  isDragActive
                    ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20'
                    : 'border-gray-300 dark:border-gray-600 hover:border-purple-400'
                }`}
              >
                <input {...getInputProps()} />
                <div className="space-y-2">
                  <svg
                    className="mx-auto h-12 w-12 text-gray-400"
                    stroke="currentColor"
                    fill="none"
                    viewBox="0 0 48 48"
                  >
                    <path
                      d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  {file ? (
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      <span className="font-medium text-purple-600 dark:text-purple-400">
                        {file.name}
                      </span>{' '}
                      selected
                    </p>
                  ) : (
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      Drag and drop your file here, or click to select
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Product Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Product Name
                </label>
                <input
                  type="text"
                  required
                  value={formData.productName}
                  onChange={(e) => setFormData({ ...formData, productName: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 dark:bg-gray-700 dark:text-white"
                  placeholder="e.g., Ultimate SEO Guide"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Landing URL
                </label>
                <input
                  type="url"
                  required
                  value={formData.landingUrl}
                  onChange={(e) => setFormData({ ...formData, landingUrl: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 dark:bg-gray-700 dark:text-white"
                  placeholder="https://yourproduct.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Niche
              </label>
              <input
                type="text"
                required
                value={formData.niche}
                onChange={(e) => setFormData({ ...formData, niche: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 dark:bg-gray-700 dark:text-white"
                placeholder="e.g., Digital Marketing, SaaS, Fitness"
              />
            </div>

            {/* Generation Settings */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Max Images
                </label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={formData.maxImages}
                  onChange={(e) => setFormData({ ...formData, maxImages: parseInt(e.target.value) })}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 dark:bg-gray-700 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Variants Per Platform
                </label>
                <input
                  type="number"
                  min="1"
                  max="5"
                  value={formData.variantsPerPlatform}
                  onChange={(e) =>
                    setFormData({ ...formData, variantsPerPlatform: parseInt(e.target.value) })
                  }
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 dark:bg-gray-700 dark:text-white"
                />
              </div>
            </div>

            {/* API Keys */}
            <div className="space-y-4 border-t pt-6 dark:border-gray-700">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                API Keys (Optional - for image generation)
              </h3>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  OpenAI API Key
                </label>
                <input
                  type="password"
                  value={formData.openaiKey}
                  onChange={(e) => setFormData({ ...formData, openaiKey: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 dark:bg-gray-700 dark:text-white"
                  placeholder="sk-..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Replicate API Token (for FLUX image generation)
                </label>
                <input
                  type="password"
                  value={formData.replicateKey}
                  onChange={(e) => setFormData({ ...formData, replicateKey: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 dark:bg-gray-700 dark:text-white"
                  placeholder="r8_..."
                />
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Without API keys, you'll receive image generation prompts instead of actual images.
              </p>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 flex items-center justify-center"
            >
              {loading ? (
                <>
                  <svg
                    className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Generating Assets...
                </>
              ) : (
                'Generate Marketing Assets'
              )}
            </button>
          </form>

          {/* Results */}
          {result && (
            <div className="mt-8 border-t pt-8 dark:border-gray-700">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                Generated Assets
              </h2>

              {result.status === 'failed' ? (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                  <p className="text-red-800 dark:text-red-300">{result.error || 'Generation failed'}</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Research Insights */}
                  {result.research_insights && (
                    <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-6">
                      <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-300 mb-3">
                        Research Insights
                      </h3>
                      <div className="space-y-2 text-sm text-blue-800 dark:text-blue-200">
                        <p><strong>Product Type:</strong> {result.research_insights.product_type}</p>
                        <p><strong>Key Features:</strong> {result.research_insights.key_features?.join(', ')}</p>
                        <p><strong>Target Audience:</strong> {result.research_insights.target_audience}</p>
                        <p><strong>Unique Selling Points:</strong> {result.research_insights.unique_selling_points?.join(', ')}</p>
                      </div>
                    </div>
                  )}

                  {/* Assets by Platform */}
                  {result.assets && result.assets.map((platformAssets: any, idx: number) => (
                    <div key={idx} className="border dark:border-gray-700 rounded-lg p-6">
                      <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 capitalize">
                        {platformAssets.platform}
                      </h3>

                      {platformAssets.variants.map((variant: any, vIdx: number) => (
                        <div key={vIdx} className="mb-6 last:mb-0 pb-6 last:pb-0 border-b last:border-b-0 dark:border-gray-700">
                          <div className="flex items-center justify-between mb-3">
                            <h4 className="font-medium text-gray-900 dark:text-white">
                              Variant {vIdx + 1}
                            </h4>
                            <span className="text-xs bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200 px-2 py-1 rounded">
                              {variant.hook_type}
                            </span>
                          </div>

                          {/* Image or Prompt */}
                          {variant.image_url ? (
                            <div className="mb-4">
                              <img
                                src={variant.image_url}
                                alt={`${platformAssets.platform} variant ${vIdx + 1}`}
                                className="w-full max-w-md rounded-lg shadow-md"
                              />
                            </div>
                          ) : variant.image_prompt && (
                            <div className="mb-4 bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
                              <p className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Image Generation Prompt:
                              </p>
                              <p className="text-sm text-gray-600 dark:text-gray-400 font-mono">
                                {variant.image_prompt}
                              </p>
                              <button
                                onClick={() => navigator.clipboard.writeText(variant.image_prompt)}
                                className="mt-2 text-xs bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 px-3 py-1 rounded"
                              >
                                Copy Prompt
                              </button>
                            </div>
                          )}

                          {/* Caption */}
                          <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4">
                            <div className="flex items-center justify-between mb-2">
                              <p className="text-xs font-medium text-gray-700 dark:text-gray-300">
                                Caption:
                              </p>
                              <button
                                onClick={() => navigator.clipboard.writeText(variant.caption)}
                                className="text-xs bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 px-3 py-1 rounded"
                              >
                                Copy
                              </button>
                            </div>
                            <p className="text-sm text-gray-800 dark:text-gray-200 whitespace-pre-wrap">
                              {variant.caption}
                            </p>
                            {variant.hashtags && variant.hashtags.length > 0 && (
                              <div className="mt-2 flex flex-wrap gap-1">
                                {variant.hashtags.map((tag: string, tIdx: number) => (
                                  <span
                                    key={tIdx}
                                    className="text-xs bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300 px-2 py-1 rounded"
                                  >
                                    #{tag}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>

                          {/* Performance Prediction */}
                          {variant.predicted_performance && (
                            <div className="mt-3 text-xs text-gray-600 dark:text-gray-400">
                              <span className="font-medium">Predicted Performance:</span>{' '}
                              {variant.predicted_performance.engagement_score}/10 engagement,{' '}
                              {variant.predicted_performance.virality_potential}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ))}

                  {/* Download JSON */}
                  <div className="flex justify-center">
                    <button
                      onClick={() => {
                        const blob = new Blob([JSON.stringify(result, null, 2)], {
                          type: 'application/json',
                        });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = 'marketing-assets.json';
                        a.click();
                      }}
                      className="bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-6 rounded-lg transition-colors"
                    >
                      Download Complete JSON
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
