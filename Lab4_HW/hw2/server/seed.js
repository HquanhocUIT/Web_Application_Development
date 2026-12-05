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
    image: '/images/maya.webp',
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
    image: '/images/leo.webp',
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
    image: '/images/amara.webp',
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
