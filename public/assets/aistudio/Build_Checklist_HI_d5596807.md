# Wishora – Development Checklist

## Design
- [ ] Luxury + Magical visual direction
- [ ] Desktop homepage
- [ ] Mobile homepage
- [ ] Responsive navigation
- [ ] Fireworks / particle effects
- [ ] 3D gift box or lightweight fallback
- [ ] Accessible contrast and readable text

## Wish flow
- [ ] Recipient name required
- [ ] Sender name optional
- [ ] Message optional, max 200 chars
- [ ] Theme selection
- [ ] Live preview
- [ ] Edit before payment
- [ ] Unique slug generation

## Recipient experience
- [ ] Public wish page works without login
- [ ] Theme-specific animation
- [ ] Recipient name and message display correctly
- [ ] Sender name optional
- [ ] Share buttons work
- [ ] Open Graph preview configured

## Payment
- [ ] Server creates Razorpay order
- [ ] Server verifies signature
- [ ] Webhook signature verified
- [ ] Idempotency / duplicate callback handling
- [ ] Failed and cancelled payment handling
- [ ] Wish published only after verified payment
- [ ] Test mode fully checked
- [ ] Fees and ₹1 pricing reviewed

## Admin and security
- [ ] Admin login protected
- [ ] Role checks enforced server-side
- [ ] Supabase RLS enabled
- [ ] Payment records private
- [ ] Input validation and sanitization
- [ ] Rate limiting / abuse controls
- [ ] No secrets in frontend or repository

## Launch
- [ ] Mobile performance checked
- [ ] Reduced-motion support
- [ ] Privacy policy
- [ ] Terms and conditions
- [ ] Support/refund information
- [ ] Production environment variables configured
