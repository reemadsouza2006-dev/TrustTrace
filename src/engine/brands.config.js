// Data-only brand database (80+ brands across 9 categories).
const b = (id, domains, category, { aliases = [], subdomains = [], threshold = 0.78, keywords = [] } = {}) => ({
  id,
  aliases,
  domains,
  subdomains,
  category,
  threshold,
  keywords,
});

export const BRANDS = [
  // Indian Banks (12)
  b('sbi', ['sbi.co.in', 'onlinesbi.sbi', 'onlinesbi.com', 'sbi.bank.in'], 'indian-bank', { aliases: ['onlinesbi', 'statebank'] }),
  b('hdfc', ['hdfcbank.com', 'hdfc.com'], 'indian-bank', { aliases: ['hdfcbank'] }),
  b('icici', ['icicibank.com', 'icici.com'], 'indian-bank', { aliases: ['icicibank'] }),
  b('axisbank', ['axisbank.com'], 'indian-bank', { aliases: ['axis'] }),
  b('kotak', ['kotak.com', 'kotakbank.com'], 'indian-bank', { aliases: ['kotakmahindra'] }),
  b('pnb', ['pnbindia.in', 'netpnb.com'], 'indian-bank', { aliases: ['punjabnationalbank'] }),
  b('bob', ['bankofbaroda.in', 'bobibanking.com'], 'indian-bank', { aliases: ['bankofbaroda'] }),
  b('canarabank', ['canarabank.in', 'canarabank.com'], 'indian-bank', { aliases: ['canara'] }),
  b('unionbank', ['unionbankofindia.co.in'], 'indian-bank'),
  b('indusind', ['indusind.com'], 'indian-bank'),
  b('yesbank', ['yesbank.in'], 'indian-bank'),
  b('idfcfirst', ['idfcfirstbank.com'], 'indian-bank', { aliases: ['idfc'] }),

  // Payments & Fintech (10)
  b('paytm', ['paytm.com'], 'payments'),
  b('phonepe', ['phonepe.com'], 'payments'),
  b('gpay', ['pay.google.com', 'google.com'], 'payments', { aliases: ['googlepay'] }),
  b('razorpay', ['razorpay.com'], 'payments'),
  b('paypal', ['paypal.com'], 'payments'),
  b('stripe', ['stripe.com'], 'payments'),
  b('bhim', ['bhimupi.org.in'], 'payments'),
  b('npci', ['npci.org.in'], 'payments'),
  b('cred', ['cred.club'], 'payments'),
  b('mobikwik', ['mobikwik.com'], 'payments'),

  // Technology (12)
  b('microsoft', ['microsoft.com', 'live.com', 'outlook.com', 'office.com'], 'technology', { aliases: ['msft', 'outlook'] }),
  b('google', ['google.com', 'google.co.in', 'gmail.com', 'accounts.google.com'], 'technology', { aliases: ['gmail'] }),
  b('apple', ['apple.com', 'icloud.com'], 'technology', { aliases: ['icloud'] }),
  b('adobe', ['adobe.com'], 'technology'),
  b('oracle', ['oracle.com'], 'technology'),
  b('cisco', ['cisco.com'], 'technology'),
  b('intel', ['intel.com'], 'technology'),
  b('nvidia', ['nvidia.com'], 'technology'),
  b('samsung', ['samsung.com'], 'technology'),
  b('lenovo', ['lenovo.com'], 'technology'),
  b('dell', ['dell.com'], 'technology'),
  b('zoom', ['zoom.us'], 'technology'),

  // Social Media & Messaging (9)
  b('whatsapp', ['whatsapp.com'], 'social'),
  b('facebook', ['facebook.com', 'fb.com'], 'social'),
  b('instagram', ['instagram.com'], 'social'),
  b('twitter', ['twitter.com', 'x.com'], 'social'),
  b('linkedin', ['linkedin.com'], 'social'),
  b('telegram', ['telegram.org', 't.me'], 'social'),
  b('snapchat', ['snapchat.com'], 'social'),
  b('reddit', ['reddit.com'], 'social'),
  b('discord', ['discord.com'], 'social'),

  // E-commerce (10)
  b('amazon', ['amazon.in', 'amazon.com'], 'ecommerce'),
  b('flipkart', ['flipkart.com'], 'ecommerce'),
  b('myntra', ['myntra.com'], 'ecommerce'),
  b('ajio', ['ajio.com'], 'ecommerce'),
  b('meesho', ['meesho.com'], 'ecommerce'),
  b('nykaa', ['nykaa.com'], 'ecommerce'),
  b('ebay', ['ebay.com'], 'ecommerce'),
  b('shopify', ['shopify.com'], 'ecommerce'),
  b('walmart', ['walmart.com'], 'ecommerce'),
  b('aliexpress', ['aliexpress.com'], 'ecommerce'),

  // Entertainment (7)
  b('netflix', ['netflix.com'], 'entertainment'),
  b('spotify', ['spotify.com'], 'entertainment'),
  b('hotstar', ['hotstar.com'], 'entertainment'),
  b('primevideo', ['primevideo.com'], 'entertainment'),
  b('youtube', ['youtube.com'], 'entertainment'),
  b('twitch', ['twitch.tv'], 'entertainment'),
  b('sony', ['sonyliv.com', 'sony.com'], 'entertainment', { aliases: ['sonyliv'] }),

  // Developer Platforms (7)
  b('github', ['github.com'], 'developer'),
  b('gitlab', ['gitlab.com'], 'developer'),
  b('bitbucket', ['bitbucket.org'], 'developer'),
  b('npmjs', ['npmjs.com'], 'developer'),
  b('vercel', ['vercel.com'], 'developer'),
  b('netlify', ['netlify.com'], 'developer'),
  b('stackoverflow', ['stackoverflow.com'], 'developer'),

  // Cloud (6)
  b('aws', ['aws.amazon.com', 'amazon.com'], 'cloud'),
  b('azure', ['azure.microsoft.com', 'microsoft.com'], 'cloud'),
  b('cloudflare', ['cloudflare.com'], 'cloud'),
  b('digitalocean', ['digitalocean.com'], 'cloud'),
  b('heroku', ['heroku.com'], 'cloud'),
  b('dropbox', ['dropbox.com'], 'cloud'),

  // Travel & Government/Utility (9)
  b('irctc', ['irctc.co.in'], 'travel'),
  b('makemytrip', ['makemytrip.com'], 'travel'),
  b('goibibo', ['goibibo.com'], 'travel'),
  b('indigo', ['goindigo.in'], 'travel', { aliases: ['goindigo'] }),
  b('airbnb', ['airbnb.com'], 'travel'),
  b('booking', ['booking.com'], 'travel'),
  b('uidai', ['uidai.gov.in'], 'government', { aliases: ['aadhaar', 'aadhar'] }),
  b('incometax', ['incometax.gov.in'], 'government'),
  b('cybercrime', ['cybercrime.gov.in'], 'government'),
  b('epfo', ['epfindia.gov.in'], 'government', { aliases: ['epfindia'] }),
];

export const verifiedInstitutions = [
  {
    id: 'aiet',
    name: "Alva's Institute of Engineering & Technology",
    type: 'education',
    officialDomains: ['aiet.org.in', 'aiet.edu.in'],
    aliases: ['aiet', "alva's institute"],
  },
  {
    id: 'ajiet',
    name: 'A J Institute of Engineering & Technology',
    type: 'education',
    officialDomains: ['ajiet.edu.in'],
    aliases: ['ajiet', 'a j institute'],
  },
];
