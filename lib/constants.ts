export const STYLES = [
  { id: 'corporate', name: 'Corporate Grey', description: 'Classic grey backdrop, formal attire' },
  { id: 'tech', name: 'Modern Tech Office', description: 'Bright office, smart casual, blurred background' },
  { id: 'outdoor', name: 'Outdoor Natural Light', description: 'Sunny, natural bokeh, approachable look' },
  { id: 'studio-dark', name: 'Studio Dark', description: 'Dramatic lighting, dark background, cinematic' },
  { id: 'creative', name: 'Creative Studio', description: 'Vibrant colors, modern creative professional' },
  { id: 'executive', name: 'Executive Suite', description: 'High-end office, mahogany tones, sharp tailoring' },
  { id: 'minimalist', name: 'Minimalist White', description: 'Pure white background, soft lighting, clean and modern' },
  { id: 'urban', name: 'Urban Professional', description: 'Cityscape background, shallow depth of field, contemporary' },
  { id: 'minimalist-studio', name: 'Minimalist Studio', description: 'Clean lines, neutral tones, high-end editorial look' },
  { id: 'vintage', name: 'Vintage Professional', description: 'Warm film grain, retro styling, classic portraiture' },
  { id: 'scifi', name: 'Sci-Fi Futurism', description: 'Neon accents, holographic elements, high-tech atmosphere' },
  { id: 'cyberpunk', name: 'Cyberpunk', description: 'Neon lights, rainy city, futuristic gritty aesthetic' },
  { id: 'fantasy', name: 'High Fantasy', description: 'Ethereal lighting, magical atmosphere, fantasy attire' },
  { id: 'candid-smartphone', name: 'Candid Smartphone', description: 'Mimics a modern smartphone portrait mode, natural and approachable' },
  { id: 'vintage-film', name: '35mm Vintage Film', description: 'Analog photography aesthetic, Kodak Portra colors, natural halation' },
  { id: 'raw-documentary', name: 'Raw Documentary', description: 'Unedited, photojournalistic style, natural window light, highly realistic' },
  { id: 'custom', name: 'Custom Style...', description: 'Describe your own unique style' },
];

export const ATTIRE_OPTIONS = [
  { id: 'default', name: 'Default (Matches Style)' },
  { id: 'suit', name: 'Suit & Tie' },
  { id: 'blazer', name: 'Blazer & Open Collar' },
  { id: 'turtleneck', name: 'Turtleneck' },
  { id: 'casual', name: 'Smart Casual' },
  { id: 'dress', name: 'Formal Dress' },
  { id: 'scrubs', name: 'Medical Scrubs' },
  { id: 'academic', name: 'Academic Gown' },
  { id: 'leather', name: 'Leather Jacket' },
  { id: 'polo', name: 'Polo Shirt' },
  { id: 'sweater', name: 'V-Neck Sweater' },
  { id: 'lab-coat', name: 'Lab Coat' },
  { id: 't-shirt', name: 'Plain T-Shirt' },
  { id: 'hoodie', name: 'Tech Hoodie' },
  { id: 'chef', name: 'Chef Coat' },
  { id: 'custom', name: 'Custom Attire...' },
];

export const COLOR_OPTIONS = [
  { id: 'default', name: 'Default' },
  { id: 'navy', name: 'Navy Blue' },
  { id: 'charcoal', name: 'Charcoal Grey' },
  { id: 'earth', name: 'Earth Tones' },
  { id: 'black', name: 'All Black' },
  { id: 'white', name: 'Crisp White' },
  { id: 'forest', name: 'Forest Green' },
  { id: 'burgundy', name: 'Burgundy / Wine' },
  { id: 'pastel', name: 'Pastel Blue' },
  { id: 'beige', name: 'Neutral Beige' },
  { id: 'silver', name: 'Monochromatic Silver' },
  { id: 'crimson', name: 'Crimson Red' },
  { id: 'mustard', name: 'Mustard Yellow' },
  { id: 'teal', name: 'Deep Teal' },
  { id: 'custom', name: 'Custom Color...' },
];

export const ASPECT_RATIOS = [
  { id: '1:1', name: 'Square (1:1)' },
  { id: '3:4', name: 'Portrait (3:4)' },
  { id: '4:3', name: 'Landscape (4:3)' },
  { id: '9:16', name: 'Story (9:16)' },
  { id: '16:9', name: 'Widescreen (16:9)' },
  { id: '1:4', name: 'Ultra Tall (1:4)' },
  { id: '4:1', name: 'Ultra Wide (4:1)' },
];

export const BACKGROUND_OPTIONS = [
  { id: 'default', name: 'Default (Matches Style)', description: 'Matches the selected style naturally' },
  { id: 'modern-office', name: 'Modern Office', description: 'Bright, contemporary office space with glass walls' },
  { id: 'solid-gray', name: 'Solid Gray Studio', description: 'Clean, neutral gray seamless paper backdrop' },
  { id: 'solid-white', name: 'Solid White Studio', description: 'Pure white seamless paper backdrop, high key lighting' },
  { id: 'cozy-cafe', name: 'Cozy Cafe', description: 'Warm, inviting coffee shop interior with soft lighting' },
  { id: 'high-rise', name: 'High-rise Window', description: 'City skyline view through a large office window' },
  { id: 'outdoor-nature', name: 'Outdoor Nature', description: 'Lush green trees and natural sunlight' },
  { id: 'bookshelf', name: 'Library / Bookshelf', description: 'Classic wooden bookshelves filled with books' },
  { id: 'industrial', name: 'Industrial Loft', description: 'Exposed brick walls, large windows, and concrete floors' },
  { id: 'gradient', name: 'Subtle Gradient', description: 'A smooth, professional color gradient background' },
  { id: 'beach', name: 'Sunny Beach', description: 'Ocean waves, sandy beach, bright sunlight' },
  { id: 'mountains', name: 'Mountain Peaks', description: 'Snow-capped mountains in the distance' },
  { id: 'abstract', name: 'Abstract Shapes', description: 'Floating geometric shapes and soft colors' },
  { id: 'custom', name: 'Custom Background...', description: 'Describe your own background' },
];

export const EYEWEAR_OPTIONS = [
  { id: 'none', name: 'None' },
  { id: 'professional', name: 'Professional Glasses' },
  { id: 'stylish', name: 'Stylish Frames' },
  { id: 'rimless', name: 'Rimless Glasses' },
  { id: 'thick-black', name: 'Thick Black Frames' },
  { id: 'tortoise', name: 'Tortoise Shell Frames' },
  { id: 'gold-wire', name: 'Gold Wire Frames' },
  { id: 'reading', name: 'Reading Glasses (Lowered)' },
  { id: 'sunglasses', name: 'Sunglasses (Outdoor only)' },
  { id: 'aviators', name: 'Aviator Sunglasses' },
  { id: 'cat-eye', name: 'Cat-Eye Frames' },
  { id: 'custom', name: 'Custom Eyewear...' },
];

export const HAIRSTYLE_OPTIONS = [
  { id: 'original', name: 'Original (Maintain)' },
  { id: 'neat', name: 'Neat & Professional' },
  { id: 'slicked', name: 'Slicked Back' },
  { id: 'natural', name: 'Natural Volume' },
  { id: 'short', name: 'Short & Clean' },
  { id: 'long-wavy', name: 'Long & Wavy' },
  { id: 'tight-curls', name: 'Tight Curls' },
  { id: 'buzz-cut', name: 'Buzz Cut' },
  { id: 'side-part', name: 'Side Part' },
  { id: 'messy', name: 'Messy Texture' },
  { id: 'bob-cut', name: 'Bob Cut' },
  { id: 'bald', name: 'Bald / Shaved Head' },
  { id: 'ponytail', name: 'High Ponytail' },
  { id: 'braids', name: 'Braided Hair' },
  { id: 'custom', name: 'Custom Hairstyle...' },
];

export const POSE_OPTIONS = [
  { id: 'original', name: 'Original Pose' },
  { id: 'frontal', name: 'Frontal Portrait' },
  { id: 'three-quarter', name: '3/4 Turn' },
  { id: 'side', name: 'Side Profile' },
  { id: 'over-shoulder', name: 'Looking Over Shoulder' },
  { id: 'tilted', name: 'Tilted Head (Friendly)' },
  { id: 'arms-crossed', name: 'Arms Crossed (Confident)' },
  { id: 'chin-rest', name: 'Chin Rested on Hand' },
  { id: 'low-angle', name: 'Low Angle (Authoritative)' },
  { id: 'high-angle', name: 'High Angle (Approachable)' },
  { id: 'walking', name: 'Mid-Stride Walking' },
  { id: 'leaning', name: 'Leaning on Desk/Wall' },
  { id: 'custom', name: 'Custom Pose...' },
];

export const LIGHTING_PRESETS = [
  { id: 'natural', name: 'Natural / Soft', description: 'Even, soft light from a large window' },
  { id: 'rembrandt', name: 'Rembrandt', description: 'Classic dramatic lighting with a triangle of light on the cheek' },
  { id: 'butterfly', name: 'Butterfly / Paramount', description: 'Glamour lighting with a small shadow under the nose' },
  { id: 'split', name: 'Split Lighting', description: 'Dramatic light hitting exactly half the face' },
  { id: 'rim', name: 'Rim / Backlight', description: 'Light from behind to create a halo effect and separate from background' },
  { id: 'cinematic', name: 'Cinematic Blue/Orange', description: 'High-contrast teal and orange cinematic lighting' },
  { id: 'ring', name: 'Ring Light', description: 'Modern, flat, even light popular for social media' },
  { id: 'golden', name: 'Golden Hour', description: 'Warm, low-angle sunlight' },
  { id: 'neon', name: 'Neon Glow', description: 'Vibrant pink and blue neon lighting' },
  { id: 'harsh', name: 'Harsh Sunlight', description: 'Direct, bright sunlight with hard shadows' },
  { id: 'custom', name: 'Custom Lighting...', description: 'Describe your own lighting setup' },
];

export const CAMERA_PRESETS = [
  { id: 'default', name: 'Default (AI Choice)', description: 'Balanced standard lens' },
  { id: '85mm', name: '85mm Portrait Lens', description: 'Flattering compression, creamy bokeh, ideal for headshots' },
  { id: '35mm', name: '35mm Environmental', description: 'Wider angle, includes more context, storytelling feel' },
  { id: '105mm', name: '105mm Macro', description: 'Extreme detail, intense focus on eyes and expression' },
  { id: '50mm', name: '50mm Nifty Fifty', description: 'Natural human eye perspective, versatile and honest' },
];

export const TEXTURE_OPTIONS = [
  { id: 'smooth', name: 'Smooth / Clean', prompt: 'smooth skin, clean digital look' },
  { id: 'natural', name: 'Natural Texture', prompt: 'natural skin texture, visible pores, slight imperfections' },
  { id: 'raw', name: 'Raw / Gritty', prompt: 'high frequency texture, micro-contrast, unretouched, raw file aesthetic' },
  { id: 'film', name: 'Analog Film', prompt: 'film grain, halation, soft focus, Kodak Portra 400 emulation' },
];

export const MODEL_OPTIONS = [
  { id: 'gemini-2.5-flash-image', name: 'Gemini 2.5 Flash (Free)', isPaid: false },
  { id: 'gemini-3-pro-image-preview', name: 'Gemini 3 Pro (Paid)', isPaid: true },
  { id: 'gemini-3.1-flash-image-preview', name: 'Gemini 3.1 Flash (Paid)', isPaid: true },
];
