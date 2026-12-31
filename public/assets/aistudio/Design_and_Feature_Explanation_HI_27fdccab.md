# Wishora – Design और Features का हिंदी में विवरण

## 1. वेबसाइट का उद्देश्य
Wishora एक personalized New Year greeting platform है। कोई व्यक्ति किसी दोस्त, परिवार के सदस्य या खास व्यक्ति के नाम से animated New Year wish बनाता है, preview देखता है, भुगतान करता है और unique link WhatsApp/Telegram आदि पर भेजता है। Recipient link खोलकर wish मुफ्त में देख सकता है।

## 2. Design direction: Luxury + Magical
दोनों visual styles को मिलाकर इस्तेमाल करना है:

### Luxury layer
- Midnight black / deep navy background
- Golden 2027 typography
- Golden gift box और warm glowing lights
- Elegant serif heading
- Premium gold CTA buttons

### Magical layer
- Purple और electric-blue gradients
- Star particles और aurora-like glow
- Pink, blue और gold fireworks
- Floating hearts, balloons और confetti
- Smooth reveal transitions

महत्वपूर्ण: दोनों styles का balance रखें। हर जगह glow और animation न भरें; text readable और interface साफ रहे।

## 3. Design reference images
1. `01_Wishora_Initial_Design_Concept.png`
   - शुरुआती homepage, form, themes, payment, success state और admin layout का concept।
2. `02_Wishora_Full_User_Flow_Design.png`
   - पूरे user journey का panel-by-panel reference: landing, details, theme, preview, payment, generating animation, share page और admin।
3. `03_Wishora_Luxury_Magical_Combined_Design.png`
   - Luxury + Magical visual direction का combined reference, desktop/mobile और dashboard overview।

Images में AI-generated text या छोटे UI labels पूरी तरह सही न भी हों; इन्हें visual guidance समझें, exact copy नहीं।

## 4. User journey – step by step

### Screen 1: Landing / Home
User वेबसाइट खोलता है। उसे animated New Year hero, 2027 title, fireworks और “Create a Wish” button दिखता है। Music optional हो और user के click के बिना start न हो।

### Screen 2: Wish details
User भरता है:
- Recipient Name — जरूरी
- Sender Name — optional
- Personal Message — optional, अधिकतम 200 characters

Form में validation और character counter होना चाहिए।

### Screen 3: Theme selection
User पाँच themes में से चुनता है:
- Golden Luxury
- Romantic
- Magical Night
- Celebration
- Royal Blue

हर theme का thumbnail और live preview हो।

### Screen 4: Preview
User recipient name, sender name और message के साथ final preview देखता है। Payment से पहले वापस जाकर edit कर सकता है।

### Screen 5: Payment
Price ₹1 दिखे। Razorpay Checkout server-created order के साथ खुले। Payment signature backend पर verify होने के बाद ही wish publish हो।

### Screen 6: Gift opening / success
Verified payment के बाद gift box open animation, glow और fireworks दिखें। फिर “Your Wish is Ready” और unique URL दिखे।

### Screen 7: Recipient wish page
Recipient बिना login/payment link खोलता है। Animation क्रम से 2027, recipient name, personal message और sender name reveal करती है। Share और Create Your Own Wish buttons उपलब्ध हों।

### Screen 8: Admin dashboard
केवल authorized admin देख सके:
- Total wishes
- Successful payments
- Gross revenue
- Pending/failed payments
- Active themes
- Recent wishes
- Wish search/filter
- Theme enable/disable
- Inappropriate wish disable/delete

## 5. Core functional features
- Responsive mobile-first design
- Multi-step wish form
- Live theme preview
- Unique shareable URL
- WhatsApp / Telegram / Copy Link / Native Share
- Optional music and sound toggle
- 2D fireworks, particles and transitions
- Selected 3D gift box / balloons / 2027 typography
- Supabase database
- Secure Razorpay integration
- Protected admin dashboard
- Open Graph metadata for link previews

## 6. Payment security – बहुत जरूरी
- Frontend से payment success मानकर wish publish न करें।
- Razorpay order backend से create हो।
- Signature और webhook server पर verify हों।
- Duplicate webhook/payment callback से duplicate wish/payment न बने।
- Secret keys सिर्फ server environment variables में रहें।
- Payment pending/failed/cancelled states भी संभालें।
- पहले Razorpay Test Mode में पूरा flow test करें।

₹1 price final करने से पहले current gateway fees, taxes और अन्य खर्चों की गणना करें। ₹1 पर transaction करना जरूरी रूप से लाभदायक नहीं होगा।

## 7. Performance और mobile
- 3D assets lazy-load हों।
- Low-end mobile पर lightweight 2D fallback हो।
- `prefers-reduced-motion` support करें।
- Images compress हों।
- Main page जल्दी load हो।
- Form और buttons छोटे screens पर आसानी से इस्तेमाल हों।
- Animations content को पढ़ने से न रोकें।

## 8. MVP में पहले क्या बनाना है?
पहले:
1. Homepage
2. Wish form
3. Theme selection
4. Preview
5. Demo recipient page
6. Share link UI

इसके बाद:
7. Supabase
8. Razorpay test integration
9. Admin dashboard
10. Security, mobile और deployment testing
