import Stripe from 'stripe'

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2023-10-16',
})

export const PLANS = {
  creator: {
    name: 'Creator',
    priceId: process.env.STRIPE_PRICE_CREATOR!,
    price: 19,
    credits: 50,
    features: ['50 tracks/month', 'Your voice as lead', '3 backing vocal layers', 'MP3 & WAV export', '5 albums'],
  },
  producer: {
    name: 'Producer',
    priceId: process.env.STRIPE_PRICE_PRODUCER!,
    price: 49,
    credits: 200,
    features: ['200 tracks/month', 'Your voice as lead', '6 backing vocal layers', 'Studio-master export', 'Unlimited albums', 'Stem export'],
  },
  label: {
    name: 'Label',
    priceId: process.env.STRIPE_PRICE_LABEL!,
    price: 149,
    credits: 1000,
    features: ['1000 tracks/month', 'Multi-artist voices', '6 backing vocal layers', 'Studio-master export', 'Unlimited albums', 'Stem export', 'Priority generation'],
  },
}
