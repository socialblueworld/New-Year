# WISHORA – NEW YEAR 2027
## Google AI Studio Master Build Prompt

Act as a senior full-stack engineer, UI/UX designer, 2D/3D web animation specialist, and security-conscious software architect.

Build a complete, responsive New Year 2027 personalized wishing platform named **Wishora**. Use the uploaded design reference images as visual guidance. The final website must combine two visual directions:
- Luxury: midnight black, deep navy, rich gold, elegant typography and premium gift visuals.
- Magical: purple/blue atmosphere, glowing stars, colorful fireworks, particles and dreamy lighting.

Do not make a generic greeting-card website. Create a polished digital-gifting experience.

## A. Product concept and user journey
A visitor creates a personalized New Year wish for someone, previews it, pays ₹1, and receives a unique shareable URL. The recipient opens the link for free; no login or payment is required to view it.

Primary flow:
1. Landing page
2. Create wish – enter details
3. Choose a theme
4. Preview the personalized wish
5. Pay ₹1
6. Verify payment securely on the backend
7. Generate/publish the unique wish URL
8. Show a gift-opening success animation
9. Share through WhatsApp, Telegram, native share or copy link
10. Recipient opens the personalized animated wish page

## B. Design references
Study all uploaded reference images:
- 01_Wishora_Initial_Design_Concept.png
- 02_Wishora_Full_User_Flow_Design.png
- 03_Wishora_Luxury_Magical_Combined_Design.png

Use them as visual inspiration for layout, mood, color, spacing, cards, typography, fireworks, gift box, form, theme selector, payment panel, success state, recipient view and admin dashboard. Improve readability and responsive behavior rather than copying any illegible generated text from the images.

## C. Visual design system
Suggested palette:
- Midnight: #080817
- Deep navy: #10152F
- Royal purple: #32106D
- Electric violet: #8B35FF
- Luxury gold: #FFD36A
- Warm gold: #F5A623
- Neon blue: #287BFF
- White: #FFFFFF

Use:
- Dark cinematic backgrounds with subtle gradients
- Gold and violet glow accents
- Glassmorphism panels with readable contrast
- Elegant serif display typography for “Happy New Year 2027”
- Clean sans-serif typography for forms and controls
- Rounded cards and clear button hierarchy
- Restrained use of glow; keep text readable
- Responsive layouts for small phones, tablets and desktop

## D. Homepage
Create a cinematic hero section:
- Starry midnight sky
- Fireworks in the background
- Large “Happy New Year 2027” title
- Subheading: “A New Year. A New Beginning.”
- Supporting text: “Make Someone’s New Year Special with a Personalized Wish.”
- Main CTA: “Create a Wish ❤️”
- Secondary CTA: “Explore Designs”
- Decorative gift box, lanterns, balloons or snowman as lightweight visual elements
- Optional music toggle; never autoplay audio without user interaction
- Sound toggle and reduced-motion support

Keep the first screen focused and fast. On mobile, prioritize the title, CTA and wish creation entry point.

## E. Wish creation flow
Build a clear stepper with these steps:
1. Details
2. Choose Design
3. Preview
4. Payment
5. Ready

Fields:
- Recipient name (required)
- Sender name (optional)
- Personal message (optional, max 200 characters)

Include validation, helpful error messages, a character counter and a back/edit option. Do not lose entered data when moving between steps.

## F. Wish themes
Create at least five selectable themes, each with a thumbnail and live preview:
1. Golden Luxury – golden fireworks, elegant gold typography and glowing particles
2. Romantic – floating hearts, pink/purple light and gentle motion
3. Magical Night – galaxy, stars, aurora-like gradients and magical particles
4. Celebration – colorful balloons, confetti and energetic fireworks
5. Royal Blue – blue fireworks, cool lighting and gold highlights

Themes must be data-driven so an admin can enable/disable them later. Each theme should have a lightweight mobile fallback.

## G. Preview and recipient experience
Show a preview using the actual entered names and message. Allow editing before payment.

After payment is verified, create a unique, hard-to-guess public slug and a URL such as:
`/wish/<unique-slug>`

Recipient page:
- Open without login
- Show a short cinematic intro
- Reveal “Happy New Year 2027”
- Reveal recipient name
- Reveal personal message
- Reveal sender name
- Use the selected theme’s visual effects
- Provide “Share This Wish” and “Create Your Own Wish” actions
- Include a sound toggle if audio exists
- Respect reduced-motion preferences

Do not expose internal database IDs or payment details on public pages.

## H. Payment and security
Integrate Razorpay only through a secure backend/serverless API.

Required behavior:
- Create Razorpay orders on the server
- Keep Razorpay secret keys only in server environment variables
- Verify payment signatures on the server
- Verify webhook signatures
- Make payment processing idempotent to prevent duplicate fulfillment
- Store order ID, payment ID, amount, currency and status
- Publish the wish only after verified successful payment
- Handle failed, pending, cancelled and duplicate callbacks
- Never trust a frontend “payment successful” flag or screenshot
- Use Razorpay test mode until credentials and live configuration are ready

IMPORTANT: Before launch, check Razorpay’s current fees, taxes and minimum practical transaction economics. A ₹1 price may not be commercially viable after payment processing costs. Do not claim the ₹1 model is profitable without calculating actual costs.

If credentials are unavailable, build a clearly labeled development/test integration and document exactly what is needed. Do not fake production payments.

## I. Backend and database
Use Supabase PostgreSQL. Suggested tables:

### wishes
- id (UUID)
- unique_slug (unique)
- recipient_name
- sender_name (nullable)
- personal_message (nullable)
- selected_theme_id
- status (draft, pending_payment, published, disabled)
- created_at
- published_at

### payments
- id (UUID)
- wish_id
- razorpay_order_id (unique)
- razorpay_payment_id (nullable, unique)
- amount
- currency
- status
- verified_at
- created_at

### themes
- id
- slug
- name
- description
- preview_image
- is_active
- sort_order

### admin_users
Use Supabase Auth and role/authorization controls. Do not store plain-text passwords.

Security:
- Enable Row Level Security
- Public users can read only published wishes
- Public users must not read payment records
- Restrict writes to trusted server-side functions
- Protect admin routes and admin operations
- Validate and sanitize user input
- Add reasonable rate limiting and abuse prevention

## J. Admin dashboard
Create a protected admin dashboard with:
- Total wishes
- Successful payments
- Total gross revenue
- Failed/pending payments
- Active themes
- Recent wishes
- Search and filter wishes
- View payment status and transaction references
- Enable/disable themes
- Disable/remove inappropriate public wishes
- Basic date-range analytics

Do not use fake hardcoded production statistics. Use clearly marked sample data only in demo mode.

## K. Social sharing and metadata
Provide:
- WhatsApp share
- Telegram share
- Copy link
- Native Web Share API when supported

Suggested WhatsApp message:
“Someone has created a special New Year surprise for you! 🎁❤️ Open your surprise here: <wish-url>”

Set page title, description and Open Graph metadata for public wish pages. If possible, generate a preview image for each wish using a safe server-side approach.

## L. Technical implementation
Preferred stack:
- React + Vite + TypeScript
- Tailwind CSS
- Framer Motion for UI transitions
- GSAP for timeline/scroll animation where useful
- Three.js / React Three Fiber for selected 3D objects
- Supabase for database and admin authentication
- Razorpay for payment
- Serverless/backend endpoints for order creation, verification and webhooks

Use modular components and sensible folders. Avoid putting all code in one file.

Suggested components:
- Navbar
- HeroSection
- FireworksBackground
- GiftBox3D
- WishStepper
- WishDetailsForm
- ThemeGallery
- WishPreview
- PaymentPanel
- GiftOpeningAnimation
- RecipientWishPage
- ShareButtons
- AdminLayout
- AdminDashboard

## M. Performance, accessibility and reliability
- Mobile-first responsive design
- Lazy-load 3D assets
- Compress and optimize images
- Avoid heavy 3D scenes on low-end devices
- Provide a 2D fallback
- Respect prefers-reduced-motion
- Ensure keyboard navigation and visible focus states
- Use accessible labels and sufficient contrast
- Show loading, empty, error and success states
- Prevent layout shifts
- Test on narrow mobile screens

## N. Required deliverables
Provide:
1. Complete working source code
2. package.json with correct scripts
3. .env.example with variable names only, no secrets
4. Supabase SQL schema and RLS policies
5. Backend/serverless payment endpoints
6. Razorpay setup instructions
7. Local development instructions
8. Deployment instructions for Vercel or Render
9. A concise test checklist for the full user journey

## O. Build order
Build in milestones and keep the app runnable after each milestone:
1. Project setup and responsive visual shell
2. Homepage and visual system
3. Wish form, theme gallery and live preview
4. Recipient page and share actions using demo data
5. Supabase schema and integration
6. Secure Razorpay test integration
7. Admin dashboard
8. Performance, accessibility and end-to-end testing

Start by implementing the frontend visual experience and core navigation. Then proceed milestone by milestone. Do not pretend an integration is complete if credentials or backend configuration are missing. Clearly report what is implemented, what is in demo mode, and what setup remains.
