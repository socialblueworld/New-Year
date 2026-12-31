# Google AI Studio में Wishora बनाने के Steps

## तैयारी
- इस package को extract करें।
- `Design_References` में मौजूद तीनों PNG images तैयार रखें।
- `Master_Prompt/Wishora_Master_Prompt.md` खोलें।

## Step 1 – AI Studio खोलें
Google AI Studio में Build mode खोलें और नया project शुरू करें।

## Step 2 – Images upload करें
तीनों design reference images upload करें:
1. 01_Wishora_Initial_Design_Concept.png
2. 02_Wishora_Full_User_Flow_Design.png
3. 03_Wishora_Luxury_Magical_Combined_Design.png

AI को बताएं कि images visual reference हैं और generated text को हूबहू copy करने की जरूरत नहीं है।

## Step 3 – Master Prompt paste करें
`Wishora_Master_Prompt.md` का पूरा content copy करके prompt में paste करें।

## Step 4 – पहले frontend जाँचें
पहले इन चीजों को चलाकर देखें:
- Homepage और navigation
- Mobile responsive layout
- Wish details form
- Theme selection
- Live preview
- Demo recipient wish page
- Animations और sound toggles

## Step 5 – Backend जोड़ें
Frontend सही होने के बाद Supabase project बनाकर SQL schema और RLS policies लागू करवाएँ। Environment variables को hosting platform के secure settings में रखें।

## Step 6 – Payment जोड़ें
Razorpay account और server-side endpoints configure करें। पहले Test Mode में order creation, signature verification, webhook, failed payment और duplicate callback जाँचें।

## Step 7 – Admin और deployment
Admin authorization, analytics, theme management और wish moderation जाँचें। फिर Vercel/Render पर deploy करें।

## Step 8 – Launch से पहले
- Real payment test
- Mobile test
- Privacy policy और terms
- Refund/support details
- Abuse/spam prevention
- Performance check
- Secret key audit
- ₹1 pricing economics check

## Troubleshooting prompt
अगर AI Studio अधूरा code बनाए, तो उसे एक बार में सब rewrite करने के बजाय कहें:
“Inspect the existing project, identify the incomplete feature, preserve all working functionality, and implement only the missing feature. Run the app and fix build/runtime errors. Do not replace working code unnecessarily.”
