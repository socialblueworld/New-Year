# Wishora – New Year 2027 Website Package

यह folder Google AI Studio में Wishora वेबसाइट बनाने के लिए तैयार किया गया design + prompt package है।

## Folder में क्या है?

- `Master_Prompt/Wishora_Master_Prompt.md` — Google AI Studio के लिए पूरा development prompt।
- `Design_References/` — तीनों generated design reference images।
- `Documentation/Design_and_Feature_Explanation_HI.md` — हर screen, feature और user journey का हिंदी में explanation।
- `Documentation/AI_Studio_Steps_HI.md` — AI Studio में package इस्तेमाल करने के steps।
- `Documentation/Build_Checklist_HI.md` — development और testing checklist।

## Google AI Studio में कैसे इस्तेमाल करें?

1. Google AI Studio खोलें और Build mode में जाएँ।
2. `Design_References` folder की तीनों images upload करें।
3. `Master_Prompt/Wishora_Master_Prompt.md` खोलकर पूरा prompt copy करें और AI Studio में paste करें।
4. पहले visual frontend बनवाएँ और उसे browser preview में जाँचें।
5. इसके बाद Supabase और Razorpay integration milestone-by-milestone जोड़ें।
6. Razorpay को पहले Test Mode में जाँचें; live keys कभी prompt या frontend code में paste न करें।

## जरूरी बातें

- Design images visual references/mockups हैं; ये अपने-आप working website नहीं हैं।
- Prompt में ₹1 payment का flow बताया गया है, लेकिन actual payment के लिए backend, Razorpay account, keys और server-side verification जरूरी है।
- Razorpay की current fees/taxes और ₹1 transaction की economics launch से पहले जाँचें।
- किसी भी real customer से payment लेने से पहले privacy policy, terms, refund/support process और security testing पूरी करें।
