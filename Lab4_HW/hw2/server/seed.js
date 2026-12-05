import 'dotenv/config';
import mongoose from 'mongoose';
import Profile from './models/Profile.js';

const profiles = [
  {
    slug: 'maya',
    name: 'Maya',
    age: 27,
    location: 'Brooklyn, NY',
    bio: 'Collecting little bookstores, big sunsets, and recipes worth sharing.',
    interests: ['Film photography', 'Hiking', 'Good coffee'],
    image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=960&q=82',
    alt: 'Maya smiling outdoors in warm afternoon light',
    order: 0,
  },
  {
    slug: 'leo',
    name: 'Leo',
    age: 29,
    location: 'Queens, NY',
    bio: 'Weekend climber, weekday designer. Always down to find the best dumplings.',
    interests: ['Climbing', 'Design', 'Food'],
    image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=960&q=82',
    alt: 'Leo smiling for a portrait',
    order: 1,
  },
  {
    slug: 'amara',
    name: 'Amara',
    age: 26,
    location: 'Manhattan, NY',
    bio: 'Plant parent and live-music regular. Tell me what you are reading.',
    interests: ['Live music', 'Plants', 'Reading'],
    image: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=960&q=82',
    alt: 'Amara smiling in a bright portrait',
    order: 2,
  },
];

async function seedProfiles() {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is missing. Copy .env.example to .env and configure it.');
  }

  await mongoose.connect(process.env.MONGODB_URI);
  await Profile.bulkWrite(profiles.map((profile) => ({
    updateOne: {
      filter: { slug: profile.slug },
      update: { $set: profile },
      upsert: true,
    },
  })));
}

seedProfiles()
  .then(() => console.log(`Seeded ${profiles.length} profiles.`))
  .catch((error) => {
    console.error('Unable to seed profiles:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
