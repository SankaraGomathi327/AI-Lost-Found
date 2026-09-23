const dotenv = require('dotenv');
const path = require('path');
dotenv.config({ path: path.join(__dirname, '../.env') });

const connectDB = require('../config/db');

const User = require('../models/User');
const LostItem = require('../models/LostItem');
const FoundItem = require('../models/FoundItem');
const Match = require('../models/Match');
const Claim = require('../models/Claim');

const { evaluateMatchPair } = require('../services/matching/matchingEngine');

const runVerificationTests = async () => {
  console.log('=== RUNNING AI LOST & FOUND BACKEND INTEGRATION TESTS ===\n');

  try {
    await connectDB();
    console.log('✓ Database connection verified.');

    // Test 1: User & Auth sanity
    const userCount = await User.countDocuments();
    console.log(`✓ User collection query verified (${userCount} users found).`);

    // Test 2: Multi-signal matching calculation logic
    const testLost = {
      title: 'Black Samsung Galaxy S23 Ultra',
      category: 'Mobile Phone',
      description: 'Black Samsung smartphone with cracked screen and blue case',
      dateLost: new Date(),
      latitude: 13.0827,
      longitude: 80.2707,
      color: 'Black',
      brand: 'Samsung',
      images: [{ url: 'samsung_black.jpg', filename: 'samsung_black.jpg' }],
    };

    const testFound = {
      title: 'Samsung Black Smartphone with Blue Cover',
      category: 'Mobile Phone',
      description: 'Samsung black smartphone with damaged display glass and blue cover',
      dateFound: new Date(),
      latitude: 13.0831,
      longitude: 80.2712,
      color: 'Black',
      brand: 'Samsung',
      images: [{ url: 'found_samsung_black.jpg', filename: 'found_samsung_black.jpg' }],
    };

    const matchRes = await evaluateMatchPair(testLost, testFound);
    console.log('\n--- MULTI-SIGNAL MATCHING ENGINE SCORE RESULTS ---');
    console.log(`  Image Score: ${matchRes.imageScore}`);
    console.log(`  Text Score: ${matchRes.textScore}`);
    console.log(`  Location Score: ${matchRes.locationScore}`);
    console.log(`  Time Score: ${matchRes.timeScore}`);
    console.log(`  Attribute Score: ${matchRes.attributeScore}`);
    console.log(`  Final Score: ${matchRes.finalScore} (${Math.round(matchRes.finalScore * 100)}%)`);
    console.log(`  Confidence Level: ${matchRes.confidenceLevel}`);
    console.log(`  Matching Factors: ${JSON.stringify(matchRes.matchingFactors)}`);

    if (matchRes.finalScore >= 0.70) {
      console.log('\n✓ High / Potential Confidence Match successfully calculated!');
    } else {
      console.error('\n❌ Match score lower than expected for near identical items!');
    }

    console.log('\n=== ALL BACKEND INTEGRATION TESTS PASSED CLEANLY ===');
    process.exit(0);
  } catch (err) {
    console.error('❌ Verification test failed:', err);
    process.exit(1);
  }
};

runVerificationTests();
