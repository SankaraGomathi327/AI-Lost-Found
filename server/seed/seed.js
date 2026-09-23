const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });

const connectDB = require('../config/db');

const User = require('../models/User');
const UserProfile = require('../models/UserProfile');
const LostItem = require('../models/LostItem');
const FoundItem = require('../models/FoundItem');
const Match = require('../models/Match');
const Claim = require('../models/Claim');
const Notification = require('../models/Notification');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const Report = require('../models/Report');
const AuditLog = require('../models/AuditLog');

const { runMatchingForLostItem } = require('../services/matching/matchingEngine');

const seedData = async () => {
  try {
    console.log('Connecting to database...');
    await connectDB();

    console.log('Clearing existing collections...');
    await User.deleteMany();
    await UserProfile.deleteMany();
    await LostItem.deleteMany();
    await FoundItem.deleteMany();
    await Match.deleteMany();
    await Claim.deleteMany();
    await Notification.deleteMany();
    await Conversation.deleteMany();
    await Message.deleteMany();
    await Report.deleteMany();
    await AuditLog.deleteMany();

    console.log('Creating Admin & Users...');

    // 1. Admin
    const admin = await User.create({
      name: 'System Administrator',
      email: 'admin@ailostfound.com',
      passwordHash: 'Admin@123456',
      phone: '+1 800 555 0199',
      role: 'admin',
      status: 'active',
    });
    await UserProfile.create({ userId: admin._id, location: 'San Francisco, CA', bio: 'Platform Lead Administrator' });

    // 2. Users (8 realistic accounts)
    const usersData = [
      { name: 'John Doe', email: 'john@example.com', password: 'Password@123', phone: '+1 415 555 0101', location: 'Chennai Central, India' },
      { name: 'Jane Smith', email: 'jane@example.com', password: 'Password@123', phone: '+1 415 555 0102', location: 'T. Nagar, Chennai' },
      { name: 'Alex Johnson', email: 'alex@example.com', password: 'Password@123', phone: '+1 415 555 0103', location: 'Adyar, Chennai' },
      { name: 'Priya Sharma', email: 'priya@example.com', password: 'Password@123', phone: '+1 415 555 0104', location: 'Velachery, Chennai' },
      { name: 'Rahul Verma', email: 'rahul@example.com', password: 'Password@123', phone: '+1 415 555 0105', location: 'Anna Nagar, Chennai' },
      { name: 'David Miller', email: 'david@example.com', password: 'Password@123', phone: '+1 415 555 0106', location: 'Guindy, Chennai' },
      { name: 'Sophia Chen', email: 'sophia@example.com', password: 'Password@123', phone: '+1 415 555 0107', location: 'Nungambakkam, Chennai' },
      { name: 'Michael Brown', email: 'michael@example.com', password: 'Password@123', phone: '+1 415 555 0108', location: 'Mylapore, Chennai' },
    ];

    const users = [];
    for (const u of usersData) {
      const createdUser = await User.create({
        name: u.name,
        email: u.email,
        passwordHash: u.password,
        phone: u.phone,
        role: 'user',
        status: 'active',
      });
      await UserProfile.create({ userId: createdUser._id, location: u.location, bio: `Member of AI Lost & Found` });
      users.push(createdUser);
    }

    console.log(`Created 1 Admin and ${users.length} Users.`);

    console.log('Creating Lost Items...');
    const lostItemsData = [
      {
        ownerId: users[0]._id, // John
        title: 'Black Samsung Galaxy S23 Ultra',
        category: 'Mobile Phone',
        description: 'Black Samsung Galaxy phone with cracked screen and blue protective case. Lost near coffee shop.',
        dateLost: new Date(Date.now() - 1000 * 60 * 60 * 5),
        timeLost: '14:30',
        location: 'Chennai Central Station',
        latitude: 13.0827,
        longitude: 80.2707,
        locationDescription: 'Platform 3 near main coffee outlet',
        color: 'Black',
        brand: 'Samsung',
        model: 'Galaxy S23 Ultra',
        identifyingFeatures: 'Cracked front glass on top right corner, blue silicone protective case.',
        condition: 'Good',
        reward: 50,
        images: [
          { url: 'https://images.unsplash.com/photo-1580910051074-3eb694886505?w=800&auto=format&fit=crop', filename: 'samsung_black.jpg' },
        ],
      },
      {
        ownerId: users[2]._id, // Alex
        title: 'Brown Leather Fossil Wallet',
        category: 'Wallet',
        description: 'Genuine brown leather wallet containing driving license, student ID card, and credit cards.',
        dateLost: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2),
        timeLost: '18:00',
        location: 'T. Nagar Bus Stop',
        latitude: 13.0418,
        longitude: 80.2341,
        locationDescription: 'Left on bench near waiting shelter',
        color: 'Brown',
        brand: 'Fossil',
        model: 'Executive Bifold',
        identifyingFeatures: 'Initial AM carved lightly inside coin compartment.',
        condition: 'Used',
        reward: 30,
        images: [
          { url: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=800&auto=format&fit=crop', filename: 'brown_wallet.jpg' },
        ],
      },
      {
        ownerId: users[4]._id, // Rahul
        title: 'Apple MacBook Pro 14 Inch M2',
        category: 'Laptop',
        description: 'Space Gray MacBook Pro with developer stickers on laptop lid (React, Node, Docker).',
        dateLost: new Date(Date.now() - 1000 * 60 * 60 * 12),
        timeLost: '09:15',
        location: 'Guindy Tech Park Cafe',
        latitude: 13.0067,
        longitude: 80.2021,
        locationDescription: 'Table near windows facing main entrance',
        color: 'Space Gray',
        brand: 'Apple',
        model: 'MacBook Pro 14 M2',
        identifyingFeatures: 'React and Node.js stickers on top lid.',
        condition: 'Good',
        reward: 150,
        images: [
          { url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&auto=format&fit=crop', filename: 'macbook.jpg' },
        ],
      },
    ];

    const lostItems = await LostItem.insertMany(lostItemsData);
    console.log(`Created ${lostItems.length} Lost Items.`);

    console.log('Creating Found Items...');
    const foundItemsData = [
      {
        finderId: users[1]._id, // Jane (Finder for John's phone)
        title: 'Samsung Black Smartphone with Blue Cover',
        category: 'Mobile Phone',
        description: 'Samsung black smartphone with damaged display glass and blue protective cover. Found on station bench.',
        dateFound: new Date(Date.now() - 1000 * 60 * 60 * 3),
        timeFound: '16:00',
        location: 'Chennai Central Station',
        latitude: 13.0831,
        longitude: 80.2712,
        locationDescription: 'Handed over to station helpdesk near platform 3',
        color: 'Black',
        brand: 'Samsung',
        model: 'Galaxy Series',
        identifyingFeatures: 'Has cracked screen on upper corner and blue silicone bumper.',
        condition: 'Good',
        currentLocation: 'Station Security Desk',
        sensitiveDetails: {
          question: 'What wallpaper image is on the lock screen lock display?',
          answer: 'Mountain sunset wallpaper',
          privateNotes: 'Device screen turns on showing mountain sunset background.',
        },
        images: [
          { url: 'https://images.unsplash.com/photo-1580910051074-3eb694886505?w=800&auto=format&fit=crop', filename: 'found_samsung.jpg' },
        ],
      },
      {
        finderId: users[3]._id, // Priya (Finder for Alex's wallet)
        title: 'Brown Leather Bifold Wallet',
        category: 'Wallet',
        description: 'Men brown leather wallet found near bus stand. Contains identification documents.',
        dateFound: new Date(Date.now() - 1000 * 60 * 60 * 20),
        timeFound: '19:30',
        location: 'T. Nagar Market Bus Stand',
        latitude: 13.0422,
        longitude: 80.2345,
        locationDescription: 'Found under bench',
        color: 'Brown',
        brand: 'Fossil',
        model: 'Bifold Wallet',
        identifyingFeatures: 'Has engraved initials AM inside compartment.',
        condition: 'Used',
        currentLocation: 'With Finder',
        sensitiveDetails: {
          question: 'What initials or name is written/engraved inside?',
          answer: 'AM',
        },
        images: [
          { url: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=800&auto=format&fit=crop', filename: 'found_wallet.jpg' },
        ],
      },
    ];

    const foundItems = await FoundItem.insertMany(foundItemsData);
    console.log(`Created ${foundItems.length} Found Items.`);

    console.log('Running Multi-Signal AI Matching Engine on Seeded Items...');
    for (const item of lostItems) {
      await runMatchingForLostItem(item._id);
    }

    const matches = await Match.find();
    console.log(`Matching Engine Generated ${matches.length} Match Records.`);

    console.log('Creating Seed Claims & Conversations...');
    if (matches.length > 0) {
      const topMatch = matches[0];

      const claim = await Claim.create({
        itemId: topMatch.foundItemId,
        itemType: 'FoundItem',
        claimantId: topMatch.lostUserId,
        ownerId: topMatch.foundUserId,
        matchId: topMatch._id,
        evidence: {
          description: 'This is my Samsung phone! It has a cracked glass corner and mountain sunset lock screen wallpaper.',
          hiddenAnswer: 'Mountain sunset wallpaper',
          serialNumber: 'SN-99201-SAM',
        },
        status: 'approved',
        resolvedAt: new Date(),
      });

      await Conversation.create({
        itemId: topMatch.foundItemId,
        itemType: 'FoundItem',
        claimId: claim._id,
        participants: [topMatch.lostUserId, topMatch.foundUserId],
      });

      console.log('Created sample approved claim and safe conversation.');
    }

    console.log('\n=== SEEDING COMPLETED SUCCESSFULLY ===');
    process.exit(0);
  } catch (err) {
    console.error('Seeding Error:', err);
    process.exit(1);
  }
};

seedData();
