import { db } from './index.js';
import {
  staffAccounts, menuCategories, menuItems,
  notificationPanels, openingHours, galleryImages,
} from './schema.js';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
dotenv.config();

async function seed() {

  console.log('Seeding staff...');
  const hash = await bcrypt.hash('Admin@1234!', 12);
  await db.insert(staffAccounts).values({
    name: 'Admin',
    email: process.env.RESTAURANT_EMAIL,
    passwordHash: hash,
    role: 'admin',
    isActive: true,
  }).onConflictDoNothing();

  console.log('Seeding categories...');
  await db.insert(menuCategories).values([
    { name: 'Wraps', slug: 'wraps', description: 'Freshly made wraps', displayOrder: 1 },
    { name: 'Asian Cuisines', slug: 'asian', description: 'Bold Asian flavours', displayOrder: 2 },
    { name: 'Drinks', slug: 'drinks', description: 'Cold and hot drinks', displayOrder: 3 },
  ]).onConflictDoNothing();

  const cats = await db.select().from(menuCategories);
  const wraps = cats.find(c => c.slug === 'wraps');
  const asian = cats.find(c => c.slug === 'asian');
  const drinks = cats.find(c => c.slug === 'drinks');

  console.log('Seeding menu items...');
  await db.insert(menuItems).values([
    {
      categoryId: wraps.id,
      name: 'Classic Chicken Wrap',
      description: 'Grilled chicken with fresh salad and garlic sauce',
      price: '9.50',
      imageUrl: 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=600',
      ingredients: ['Grilled Chicken','Lettuce','Tomato','Cucumber','Garlic Sauce','Tortilla'],
      allergens: ['Gluten','Dairy'],
      isAvailable: true,
      displayOrder: 1,
    },
    {
      categoryId: wraps.id,
      name: 'Falafel Wrap',
      description: 'Crispy falafel with hummus and fresh vegetables',
      price: '8.50',
      imageUrl: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=600',
      ingredients: ['Falafel','Hummus','Lettuce','Tomato','Red Onion','Tortilla'],
      allergens: ['Gluten','Sesame'],
      isAvailable: true,
      displayOrder: 2,
    },
    {
      categoryId: wraps.id,
      name: 'BBQ Beef Wrap',
      description: 'Slow cooked beef with BBQ sauce and cheddar',
      price: '11.00',
      imageUrl: 'https://images.unsplash.com/photo-1599974579688-8dbdd335c77f?w=600',
      ingredients: ['BBQ Beef','Cheddar','Lettuce','Red Onion','BBQ Sauce','Tortilla'],
      allergens: ['Gluten','Dairy'],
      isAvailable: true,
      displayOrder: 3,
    },
    {
      categoryId: asian.id,
      name: 'Chicken Teriyaki Bowl',
      description: 'Japanese teriyaki chicken with steamed rice',
      price: '12.50',
      imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600',
      ingredients: ['Teriyaki Chicken','Steamed Rice','Broccoli','Sesame Seeds','Spring Onion'],
      allergens: ['Soy','Sesame'],
      isAvailable: true,
      displayOrder: 1,
    },
    {
      categoryId: asian.id,
      name: 'Pad Thai Noodles',
      description: 'Classic Thai noodles with peanuts and lime',
      price: '11.50',
      imageUrl: 'https://images.unsplash.com/photo-1559314809-0d155014e29e?w=600',
      ingredients: ['Rice Noodles','Tofu','Bean Sprouts','Peanuts','Lime','Spring Onion'],
      allergens: ['Peanuts','Soy'],
      isAvailable: true,
      displayOrder: 2,
    },
    {
      categoryId: drinks.id,
      name: 'Fresh Mango Smoothie',
      description: 'Blended mango with yogurt and honey',
      price: '5.00',
      imageUrl: 'https://images.unsplash.com/photo-1553530666-ba11a7da3888?w=600',
      ingredients: ['Fresh Mango','Yogurt','Honey','Ice'],
      allergens: ['Dairy'],
      isAvailable: true,
      displayOrder: 1,
    },
    {
      categoryId: drinks.id,
      name: 'Iced Green Tea',
      description: 'Japanese green tea over ice with mint',
      price: '3.50',
      imageUrl: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=600',
      ingredients: ['Green Tea','Mint','Ice','Honey'],
      allergens: [],
      isAvailable: true,
      displayOrder: 2,
    },
  ]).onConflictDoNothing();

  console.log('Seeding notifications...');
  await db.insert(notificationPanels).values([
    {
      panelKey: 'left',
      title: 'Special Offer This Week',
      content: 'Buy any wrap and get a free drink every Tuesday and Wednesday.',
      isActive: true,
    },
    {
      panelKey: 'right',
      title: 'New Menu Items',
      content: 'Try our new Asian cuisine options — Pad Thai and Teriyaki Bowl!',
      isActive: true,
    },
  ]).onConflictDoNothing();

  console.log('Seeding opening hours...');
  await db.insert(openingHours).values([
    { dayOfWeek: 0, isClosed: true },
    { dayOfWeek: 1, openTime: '09:00', closeTime: '21:00', isClosed: false },
    { dayOfWeek: 2, openTime: '09:00', closeTime: '21:00', isClosed: false },
    { dayOfWeek: 3, openTime: '09:00', closeTime: '21:00', isClosed: false },
    { dayOfWeek: 4, openTime: '09:00', closeTime: '21:00', isClosed: false },
    { dayOfWeek: 5, openTime: '09:00', closeTime: '22:00', isClosed: false },
    { dayOfWeek: 6, openTime: '10:00', closeTime: '20:00', isClosed: false },
  ]).onConflictDoNothing();

  console.log('Seeding gallery...');
  await db.insert(galleryImages).values([
    { imageUrl: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=800', altText: 'Falafel wrap', displayOrder: 1 },
    { imageUrl: 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=800', altText: 'Chicken wrap', displayOrder: 2 },
    { imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800', altText: 'Asian bowl', displayOrder: 3 },
    { imageUrl: 'https://images.unsplash.com/photo-1559314809-0d155014e29e?w=800', altText: 'Pad Thai', displayOrder: 4 },
    { imageUrl: 'https://images.unsplash.com/photo-1553530666-ba11a7da3888?w=800', altText: 'Smoothie', displayOrder: 5 },
    { imageUrl: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=800', altText: 'Iced tea', displayOrder: 6 },
    { imageUrl: 'https://images.unsplash.com/photo-1599974579688-8dbdd335c77f?w=800', altText: 'BBQ wrap', displayOrder: 7 },
    { imageUrl: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800', altText: 'Fresh food', displayOrder: 8 },
  ]).onConflictDoNothing();

  console.log('Seed complete.');
  process.exit(0);
}

seed().catch(e => { console.error('Seed failed:', e); process.exit(1); });
