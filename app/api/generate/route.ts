import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import Replicate from 'replicate';
import { v4 as uuidv4 } from 'uuid';

// Platform specifications
const PLATFORM_SPECS = {
  twitter: {
    name: 'Twitter (X)',
    image_dimensions: '1200x675',
    caption_max_length: 280,
    hashtag_best_practices: '1-2 hashtags max',
    content_style: 'concise, punchy, conversational',
  },
  pinterest: {
    name: 'Pinterest',
    image_dimensions: '1000x1500',
    caption_max_length: 500,
    hashtag_best_practices: '3-10 relevant hashtags',
    content_style: 'inspirational, tutorial-focused, SEO-optimized',
  },
  instagram: {
    name: 'Instagram',
    image_dimensions: '1080x1080',
    caption_max_length: 2200,
    hashtag_best_practices: '5-15 hashtags',
    content_style: 'engaging, storytelling, visual-first',
  },
  linkedin: {
    name: 'LinkedIn',
    image_dimensions: '1200x627',
    caption_max_length: 3000,
    hashtag_best_practices: '3-5 professional hashtags',
    content_style: 'professional, value-driven, educational',
  },
  reddit: {
    name: 'Reddit',
    image_dimensions: '1200x630',
    caption_max_length: 300,
    hashtag_best_practices: 'No hashtags (use subreddit context)',
    content_style: 'authentic, helpful, non-promotional',
  },
};

const HOOK_TYPES = [
  'curiosity_gap',
  'problem_solution',
  'social_proof',
  'transformation',
  'contrarian',
  'data_driven',
  'story_based',
];

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const productName = formData.get('productName') as string;
    const landingUrl = formData.get('landingUrl') as string;
    const niche = formData.get('niche') as string;
    const maxImages = parseInt(formData.get('maxImages') as string) || 5;
    const variantsPerPlatform = parseInt(formData.get('variantsPerPlatform') as string) || 3;
    const openaiKey = formData.get('openaiKey') as string;
    const replicateKey = formData.get('replicateKey') as string;

    if (!file) {
      return NextResponse.json({ status: 'failed', error: 'No file provided' }, { status: 400 });
    }

    const productId = uuidv4();
    const userId = uuidv4();

    // Extract content from file
    const fileBuffer = await file.arrayBuffer();
    const fileContent = await extractFileContent(Buffer.from(fileBuffer), file.type);

    // Initialize AI clients
    const openai = openaiKey ? new OpenAI({ apiKey: openaiKey }) : null;
    const replicate = replicateKey ? new Replicate({ auth: replicateKey }) : null;

    // Step 1: Research and analyze product
    const researchInsights = await analyzeProduct(fileContent, productName, niche, openai);

    // Step 2: Generate marketing assets for each platform
    const assets = [];

    for (const [platform, specs] of Object.entries(PLATFORM_SPECS)) {
      const variants = [];

      for (let i = 0; i < variantsPerPlatform; i++) {
        const hookType = HOOK_TYPES[i % HOOK_TYPES.length];

        // Generate caption and image prompt
        const content = await generatePlatformContent(
          platform,
          specs,
          hookType,
          productName,
          landingUrl,
          niche,
          researchInsights,
          openai
        );

        // Generate image if API keys provided
        let imageUrl = null;
        if (replicate && i < maxImages) {
          try {
            imageUrl = await generateImage(content.imagePrompt, replicate);
          } catch (error) {
            console.error('Image generation failed:', error);
          }
        }

        variants.push({
          hook_type: hookType,
          caption: content.caption,
          hashtags: content.hashtags,
          image_prompt: content.imagePrompt,
          image_url: imageUrl,
          predicted_performance: content.performance,
          cta: content.cta,
        });
      }

      assets.push({
        platform,
        platform_name: specs.name,
        variants,
      });
    }

    // Build response
    const response = {
      product_id: productId,
      user_id: userId,
      status: 'success',
      product_name: productName,
      landing_url: landingUrl,
      niche,
      research_insights: researchInsights,
      assets,
      generated_at: new Date().toISOString(),
    };

    return NextResponse.json(response);
  } catch (error: any) {
    console.error('Generation error:', error);
    return NextResponse.json(
      { status: 'failed', error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

async function extractFileContent(buffer: Buffer, mimeType: string): Promise<string> {
  if (mimeType === 'application/pdf') {
    try {
      const pdf = require('pdf-parse');
      const data = await pdf(buffer);
      return data.text;
    } catch (error) {
      console.error('PDF parsing error:', error);
      return 'Unable to extract PDF content';
    }
  } else if (mimeType === 'application/zip' || mimeType === 'application/x-zip-compressed') {
    try {
      const JSZip = require('jszip');
      const zip = await JSZip.loadAsync(buffer);
      let content = '';

      for (const filename of Object.keys(zip.files)) {
        const file = zip.files[filename];
        if (!file.dir && (filename.endsWith('.txt') || filename.endsWith('.md'))) {
          content += await file.async('string') + '\n\n';
        }
      }

      return content || 'No readable text files found in ZIP';
    } catch (error) {
      console.error('ZIP parsing error:', error);
      return 'Unable to extract ZIP content';
    }
  } else if (mimeType === 'text/plain') {
    return buffer.toString('utf-8');
  }

  return 'Unsupported file type';
}

async function analyzeProduct(
  content: string,
  productName: string,
  niche: string,
  openai: OpenAI | null
): Promise<any> {
  if (!openai) {
    return {
      product_type: 'Digital Product',
      key_features: ['Feature 1', 'Feature 2', 'Feature 3'],
      target_audience: 'Professionals in ' + niche,
      unique_selling_points: ['High quality', 'Comprehensive', 'Actionable'],
      pain_points: ['Common industry challenges'],
      benefits: ['Solve problems', 'Save time', 'Increase results'],
    };
  }

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `You are a marketing research analyst. Analyze the product content and extract key insights for marketing purposes. Return a JSON object with: product_type, key_features (array), target_audience, unique_selling_points (array), pain_points (array), benefits (array).`,
        },
        {
          role: 'user',
          content: `Product Name: ${productName}\nNiche: ${niche}\n\nContent:\n${content.slice(0, 8000)}`,
        },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.7,
    });

    return JSON.parse(completion.choices[0].message.content || '{}');
  } catch (error) {
    console.error('Product analysis error:', error);
    return {
      product_type: 'Digital Product',
      key_features: ['Feature 1', 'Feature 2'],
      target_audience: niche,
      unique_selling_points: ['Quality content'],
      pain_points: ['Industry challenges'],
      benefits: ['Provides solutions'],
    };
  }
}

async function generatePlatformContent(
  platform: string,
  specs: any,
  hookType: string,
  productName: string,
  landingUrl: string,
  niche: string,
  insights: any,
  openai: OpenAI | null
): Promise<any> {
  const defaultContent = {
    caption: `Check out ${productName}! Perfect for ${niche} professionals. ${landingUrl}`,
    hashtags: [niche.toLowerCase().replace(/\s+/g, ''), 'digital', 'product'],
    imagePrompt: `Professional marketing image for ${productName}, clean modern design, ${specs.image_dimensions}`,
    performance: { engagement_score: 7, virality_potential: 'medium' },
    cta: 'Learn more',
  };

  if (!openai) {
    return defaultContent;
  }

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `You are a viral social media marketing expert. Generate highly engaging ${platform} content optimized for ${hookType} hook type. Follow platform specs: ${JSON.stringify(specs)}. Return JSON with: caption, hashtags (array), imagePrompt, performance (engagement_score 1-10, virality_potential), cta.`,
        },
        {
          role: 'user',
          content: `Product: ${productName}
Landing URL: ${landingUrl}
Niche: ${niche}
Insights: ${JSON.stringify(insights)}

Create viral ${platform} content using ${hookType} hook. Make it highly engaging and conversion-focused.`,
        },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.9,
    });

    const result = JSON.parse(completion.choices[0].message.content || '{}');
    return { ...defaultContent, ...result };
  } catch (error) {
    console.error('Content generation error:', error);
    return defaultContent;
  }
}

async function generateImage(prompt: string, replicate: Replicate): Promise<string> {
  try {
    const output = await replicate.run(
      'black-forest-labs/flux-schnell',
      {
        input: {
          prompt,
          num_outputs: 1,
          aspect_ratio: '1:1',
          output_format: 'webp',
          output_quality: 90,
        },
      }
    ) as any;

    return Array.isArray(output) ? output[0] : output;
  } catch (error) {
    console.error('Image generation error:', error);
    throw error;
  }
}
