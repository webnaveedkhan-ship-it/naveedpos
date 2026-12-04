import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Check,
  ArrowRight,
  ShieldCheck,
  Layers,
  RefreshCw,
  Clock,
  ChevronRight,
  ShoppingBag,
  Zap,
  Tag,
  Calendar,
  Lock,
  ChevronDown,
  Phone,
  BarChart3,
} from 'lucide-react';
import ThemeToggle from '../components/common/ThemeToggle';
import { useAuth } from '../context/AuthContext';

const SOLUTIONS_DATA = {
  COSMETICS: {
    id: 'COSMETICS',
    slug: 'cosmetics',
    title: 'Cosmetics & Beauty POS Software',
    urduTitle: 'کاسمیٹکس اور بیوٹی اسٹور سافٹ ویئر',
    tagline: 'Precision shade variations, volume tracking (ml/g), batch/expiry alerts, and universal sales return.',
    heroDesc: 'Engineered specifically for Pakistani cosmetics retailers, beauty kiosks, makeup showrooms, and skincare boutiques. Seamlessly manage hundreds of shade variations, test samplers, and customer Khata.',
    icon: '💄',
    badge: 'Cosmetics & Beauty Edition',
    accentColor: 'from-pink-500 to-rose-600',
    borderAccent: 'border-pink-500/40',
    bgAccent: 'bg-pink-500/10 text-pink-600 dark:text-pink-400',
    buttonColor: 'bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-500 hover:to-rose-500 text-white',
    categories: ['Makeup', 'Skincare', 'Haircare', 'Fragrances', 'Beauty Tools'],
    features: [
      {
        icon: '🎨',
        title: 'Shade, Swatch & Tone Matrix',
        desc: 'Built-in variants for liquid foundations (115, 120, 128), lipsticks (Matte Red 205, Nude 551), compact powders, and concealers with shade swatches.',
      },
      {
        icon: '🔄',
        title: 'Universal Return & Shade Exchange',
        desc: 'Instant shade swap and product return with automatic stock restoration across multi-shade cosmetics without manual inventory errors.',
      },
      {
        icon: '⏳',
        title: 'Batch Number & Expiry Date Alerts',
        desc: 'Smart watchdog alerts cashiers and owners before creams, foundations, and serums expire (<30 or <60 days) to prevent dead stock.',
      },
      {
        icon: '🧴',
        title: 'Volume (ML / Grams) & Packaging',
        desc: 'Precise tracking for 15ml, 30ml, 50ml, 100ml dropper bottles, pump jars, and palette weights with individual barcode labels.',
      },
      {
        icon: '📱',
        title: '1-Click WhatsApp Beauty Bills',
        desc: 'Send elegant digital receipts to beauty customers displaying shade names, items purchased, and outstanding Khata udhar balances.',
      },
      {
        icon: '💎',
        title: 'Brand Margin & Depletion Analytics',
        desc: 'Track sales velocity and gross margin per brand: Maybelline, Medora, L\'Oreal, Rivaj UK, Golden Rose, and local cosmetics houses.',
      },
    ],
    pricingTiers: [
      {
        id: 'cosmetics_starter',
        name: 'Cosmetics Single Outlet',
        urdu: 'کاسمیٹکس سنگل شاپ پیکج',
        monthly: 'Rs. 1,800',
        yearly: 'Rs. 18,000',
        period: '/ month',
        badge: 'Starter Counter',
        limits: 'Max 800 SKUs • 500 Khata Accounts',
        features: [
          'Single Checkout Billing Terminal',
          'Shade & Color Matrix (Foundations & Lipsticks)',
          'Volume (ML) & Packaging Tracking',
          'Urdu Thermal Receipts (Zero Tax)',
          'Customer Khata Udhar Book',
          'WhatsApp Digital Bill with Shade Names',
        ],
      },
      {
        id: 'cosmetics_pro',
        name: 'Cosmetics & Beauty Pro',
        urdu: 'کاسمیٹکس اینڈ بیوٹی پرو',
        monthly: 'Rs. 3,400',
        yearly: 'Rs. 34,000',
        period: '/ month',
        badge: 'Most Popular',
        popular: true,
        limits: 'Max 4,000 SKUs • 10,000 Khata Accounts',
        features: [
          'Full Shade Matrix with Swatches & Codes',
          'Universal Sales Return & Shade Exchange',
          'Tester & Demonstration Depletion Auditor',
          'Batch & Expiry Date Alert Watchdog',
          'Brand Segregation (Maybelline, Medora, L\'Oreal)',
          'Day-End Cash Drawer (Sham ka Hisaab)',
          'WhatsApp Promotional Beauty Reminders',
        ],
      },
      {
        id: 'cosmetics_enterprise',
        name: 'Cosmetics Mart & Multi-Branch',
        urdu: 'کاسمیٹکس مارٹ ملٹی برانچ',
        monthly: 'Rs. 6,000',
        yearly: 'Rs. 60,000',
        period: '/ month',
        badge: 'Enterprise Chain',
        limits: 'Unlimited SKUs • Unlimited Customers',
        features: [
          'Unlimited Makeup, Skincare & Beauty Inventory',
          'Multi-Counter Fast Barcode Terminals',
          'Central Brand & Supplier Master Ledger',
          'Multi-Branch Master Inventory & Stock Transfers',
          'Automated Expiry & Obsolete Clearance Auditor',
          'Full Shop Cloud Backup & Daily JSON Exports',
          'VIP Dedicated 24/7 Phone & WhatsApp Support',
        ],
      },
    ],
  },
  FOOTWEAR: {
    id: 'FOOTWEAR',
    slug: 'footwear',
    title: 'Footwear & Shoe Mart POS Software',
    urduTitle: 'جوتے اور چپل اسٹور سافٹ ویئر',
    tagline: 'Sizes 6-11 run matrix, broken-size watchdog, shoe box barcode printing.',
    heroDesc: 'Engineered for shoe stores, retail chains, and Peshawari chappal makers with pair margin tracking and broken size restock alerts.',
    icon: '👟',
    badge: 'Footwear Edition',
    accentColor: 'from-amber-500 to-orange-600',
    borderAccent: 'border-amber-500/40',
    bgAccent: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    buttonColor: 'bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white',
    categories: ["Men's Shoes", "Women's Footwear", 'Kids Shoes', 'Sandals & Slippers', 'Sneakers & Sports'],
    features: [
      { icon: '📏', title: 'Sizes 6 to 11 Matrix', desc: 'Pre-configured Pakistani shoe size run matrix for rapid catalog entry.' },
      { icon: '⚠️', title: 'Broken Size Watchdog', desc: 'Auto-alerts when fast-moving sizes (7, 8, 9) run out to prevent lost sales.' },
      { icon: '🏷️', title: 'Shoe Box Barcodes', desc: 'Thermal barcode sticker generator sized perfectly for shoe boxes.' },
      { icon: '🔄', title: 'Size Exchange Ledger', desc: 'Quick pair size swap and defective shoe return management.' },
      { icon: '📊', title: 'Brand Turnover Analytics', desc: 'Monitor revenue across Bata, Service, Ndure, and handmade leather chappals.' },
      { icon: '📱', title: 'WhatsApp Digital Bills', desc: 'Instant paperless receipts with shoe size notes and Khata reminders.' },
    ],
    pricingTiers: [
      {
        id: 'footwear_starter',
        name: 'Footwear Single Outlet',
        urdu: 'جوتے سنگل شاپ پیکج',
        monthly: 'Rs. 1,800',
        yearly: 'Rs. 18,000',
        period: '/ month',
        badge: 'Starter',
        limits: 'Max 600 Shoe Models',
        features: ['Pakistani Sizes 6 to 11 Run', 'Single POS Counter', 'Shoe Box Barcode Printing', 'Customer Khata Udhar Book'],
      },
      {
        id: 'footwear_pro',
        name: 'Shoe Mart Pro',
        urdu: 'شو مارٹ پرو',
        monthly: 'Rs. 3,500',
        yearly: 'Rs. 35,000',
        period: '/ month',
        badge: 'Most Popular',
        popular: true,
        limits: 'Max 3,000 Shoe Models',
        features: ['Broken Size Auto-Alerts', 'Brand Turnover Analytics', 'Exchange Ledger', 'Day-End Cash Drawer', 'WhatsApp Bills'],
      },
      {
        id: 'footwear_enterprise',
        name: 'Footwear Chain & Factory',
        urdu: 'جوتے ہول سیل اور فیکٹری چین',
        monthly: 'Rs. 6,200',
        yearly: 'Rs. 62,000',
        period: '/ month',
        badge: 'Enterprise',
        limits: 'Unlimited Models',
        features: ['Carton-to-Pair Unboxing Multipliers', 'Multi-Branch Sync', 'Factory Master Khata', 'Full Automated Backup', '24/7 VIP Support'],
      },
    ],
  },
  GARMENTS: {
    id: 'GARMENTS',
    slug: 'garments',
    title: 'Garments & Boutique POS Software',
    urduTitle: 'کپڑے اور ملبوسات بوتیک سافٹ ویئر',
    tagline: 'Apparel sizes S-XXL, clothing hang-tags, and customer tailoring tracking.',
    heroDesc: 'Designed for boutiques, readymade apparel stores, and fabric shops with alteration management and seasonal lawn collection tracking.',
    icon: '👕',
    badge: 'Apparel Edition',
    accentColor: 'from-blue-500 to-indigo-600',
    borderAccent: 'border-blue-500/40',
    bgAccent: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
    buttonColor: 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white',
    categories: ["Men's Wear", "Women's Wear", 'Kids Wear', 'Eastern/Stitched', 'Unstitched', 'Accessories'],
    features: [
      { icon: '👗', title: 'Sizes S to XXL Matrix', desc: 'Pre-configured apparel sizing and color variant matrix.' },
      { icon: '✂️', title: 'Alteration Workshop Queue', desc: 'Track tailoring measurements and customer fitting pickup dates.' },
      { icon: '🏷️', title: 'Clothing Hang-Tags', desc: 'Print boutique tags with wash care instructions and SKU.' },
      { icon: '🌸', title: 'Seasonal Collection Insights', desc: 'Lawn 3pc, Shawls & Kurta margins with slow-mover clearance alerts.' },
      { icon: '💼', title: 'Cashier Shift Reconcile', desc: 'Day-end cash drawer hisaab and daily expense vouchers.' },
      { icon: '📱', title: 'WhatsApp Fitting Alerts', desc: 'Notify customers when their stitched suit or alteration is ready.' },
    ],
    pricingTiers: [
      {
        id: 'garments_starter',
        name: 'Single Boutique',
        urdu: 'سنگل بوتیک پیکج',
        monthly: 'Rs. 2,000',
        yearly: 'Rs. 20,000',
        period: '/ month',
        badge: 'Starter',
        limits: 'Max 800 Items',
        features: ['Apparel Sizes S-XXL', 'Hang-Tag Barcode Printing', 'Single POS Terminal', 'Customer Khata Udhar Book'],
      },
      {
        id: 'garments_pro',
        name: 'Fashion Outlet Pro',
        urdu: 'فیشن آؤٹ لیٹ پرو',
        monthly: 'Rs. 3,800',
        yearly: 'Rs. 38,000',
        period: '/ month',
        badge: 'Most Popular',
        popular: true,
        limits: 'Max 4,000 Items',
        features: ['Alteration Queue with Pickup Alerts', 'Seasonal Collection Margins', 'Day-End Cash Drawer', 'WhatsApp Fitting Alerts'],
      },
      {
        id: 'garments_enterprise',
        name: 'Department Mega Store',
        urdu: 'گارمنٹس ڈیپارٹمنٹل میگا اسٹور',
        monthly: 'Rs. 6,800',
        yearly: 'Rs. 68,000',
        period: '/ month',
        badge: 'Enterprise',
        limits: 'Unlimited Garments',
        features: ['Multi-Floor POS Terminals', 'Master Tailoring Workshop Ledger', 'Consignment Management', '24/7 VIP Support'],
      },
    ],
  },
  PERFUME: {
    id: 'PERFUME',
    slug: 'perfume',
    title: 'Perfumery & Attar House POS Software',
    urduTitle: 'عطر اور پرفیوم ہاؤس سافٹ ویئر',
    tagline: 'Precision ML & Tola volume dispensing, tester spray audit, and oil formulas.',
    heroDesc: 'Crafted for fragrance houses, attar stalls, and perfume blenders with bottle decanting, pure oil drum inventory, and secret blend formulation vault.',
    icon: '🧪',
    badge: 'Fragrance Edition',
    accentColor: 'from-purple-500 to-fuchsia-600',
    borderAccent: 'border-purple-500/40',
    bgAccent: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
    buttonColor: 'bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-500 hover:to-fuchsia-500 text-white',
    categories: ['Attar & Oils', 'Perfumes (EDP/EDT)', 'Body Sprays', 'Gift Sets'],
    features: [
      { icon: '💧', title: 'ML & Tola Dispensing', desc: 'Precision volume tracking for pure fragrance oils, 3ml, 6ml, 12ml tolas, and sprays.' },
      { icon: '👃', title: 'Tester Spray Conversion', desc: 'Audit sampler sprays against bottle checkout conversions for maximum ROI.' },
      { icon: '📜', title: 'Formula Recipe Vault', desc: 'Store proprietary concentrated oil-to-alcohol blend formulations safely.' },
      { icon: '🌿', title: 'Fragrance Note Families', desc: 'Dehn Al Oud, French Musk, Amber, Sandal, and Citrus revenue segmentation.' },
      { icon: '📦', title: 'Bottle & Cap Tracking', desc: 'Manage glass bottles, spray pumps, crystal tola bottles, and boxes.' },
      { icon: '📱', title: 'WhatsApp Scent Cards', desc: 'Send digital fragrance cards with notes, dilution ratios, and Khata balance.' },
    ],
    pricingTiers: [
      {
        id: 'perfume_starter',
        name: 'Attar & Fragrance Kiosk',
        urdu: 'عطر و پرفیوم اسٹال پیکج',
        monthly: 'Rs. 1,800',
        yearly: 'Rs. 18,000',
        period: '/ month',
        badge: 'Starter',
        limits: 'Max 500 Fragrances',
        features: ['Precision ML & Tola Dispensing', 'Single POS Counter', 'Customer Khata Udhar Book', 'WhatsApp Scent Bills'],
      },
      {
        id: 'perfume_pro',
        name: 'Luxury Perfumery House',
        urdu: 'لگژری پرفیوم اور عطر ہاؤس',
        monthly: 'Rs. 3,600',
        yearly: 'Rs. 36,000',
        period: '/ month',
        badge: 'Most Popular',
        popular: true,
        limits: 'Max 3,000 Fragrances',
        features: ['Tester Spray vs Sold Bottle Conversion', 'Custom Blend Formulation Vault', 'Bottle & Cap Tracking', 'Day-End Cash Drawer'],
      },
      {
        id: 'perfume_enterprise',
        name: 'Attar Chain & Manufacturer',
        urdu: 'عطر فیکٹری اور برانڈڈ پرفیوم چین',
        monthly: 'Rs. 6,500',
        yearly: 'Rs. 65,000',
        period: '/ month',
        badge: 'Enterprise',
        limits: 'Unlimited Fragrances',
        features: ['Concentrated Oil Drum Inventory', 'Wholesale Tola Packaging', 'Multi-Branch Central Oil Master', '24/7 VIP Support'],
      },
    ],
  },
  GENERAL_STORE: {
    id: 'GENERAL_STORE',
    slug: 'supermart',
    title: 'Supermart & Kiryana POS Software',
    urduTitle: 'کریانہ و سپر مارکیٹ سافٹ ویئر',
    tagline: 'High-speed barcode scanner checkout, loose scales (Kg/Grams), FMCG expiry alerts.',
    heroDesc: 'Built for high-volume grocery marts, Kiryana stores, and cash & carry chains with fractional weight scales and carton unboxing.',
    icon: '🛒',
    badge: 'Supermarket Edition',
    accentColor: 'from-emerald-500 to-teal-600',
    borderAccent: 'border-emerald-500/40',
    bgAccent: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    buttonColor: 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white',
    categories: ['Groceries', 'Beverages', 'Dairy', 'Personal Care', 'Snacks', 'Household'],
    features: [
      { icon: '⚡', title: 'Sub-Second Barcode POS', desc: 'Scan barcodes rapidly for high customer traffic at checkout.' },
      { icon: '⚖️', title: 'Loose Weight Scale (KG/Grams)', desc: 'Sell loose sugar, rice, flour, pulses, and spices by exact weight.' },
      { icon: '⏳', title: 'Expiry Watchdog (<30 Days)', desc: 'Alerts before dairy, bread, and packaged FMCG items reach expiry.' },
      { icon: '📦', title: 'Wholesale Carton Unboxing', desc: 'Convert wholesale master cartons into individual retail shelf packs.' },
      { icon: '🧾', title: 'Urdu 80mm Thermal Bill', desc: 'Print clean receipts in Urdu/English with zero tax and shop logo.' },
      { icon: '📱', title: 'WhatsApp Udhar Reminders', desc: '1-click customer khata balance reminders and payment receipts.' },
    ],
    pricingTiers: [
      {
        id: 'supermart_starter',
        name: 'Neighborhood Kiryana',
        urdu: 'کریانہ و جنرل اسٹور',
        monthly: 'Rs. 1,500',
        yearly: 'Rs. 15,000',
        period: '/ month',
        badge: 'Starter',
        limits: 'Max 400 FMCG SKUs',
        features: ['Loose Weight Scales (Kg/Grams)', 'Customer Khata Udhar Book', '80mm Thermal Bill Generator', 'Single POS Terminal'],
      },
      {
        id: 'supermart_pro',
        name: 'Supermarket Standard',
        urdu: 'ماڈرن سپر مارکیٹ اسٹینڈرڈ',
        monthly: 'Rs. 3,200',
        yearly: 'Rs. 32,000',
        period: '/ month',
        badge: 'Most Popular',
        popular: true,
        limits: 'Max 3,500 SKUs',
        features: ['Sub-Second Barcode Scanner Checkout', 'Expiry Date Watchdog (<30 Days)', 'Wholesale Carton Unboxing', 'WhatsApp Digital Bills'],
      },
      {
        id: 'supermart_enterprise',
        name: 'Mega Mart / Cash & Carry',
        urdu: 'میگا کیش اینڈ کیری ہائپر مارٹ',
        monthly: 'Rs. 5,800',
        yearly: 'Rs. 58,000',
        period: '/ month',
        badge: 'Enterprise',
        limits: 'Unlimited SKUs',
        features: ['Multi-Lane Cashier Counters', 'Supplier GRN & Goods Inward', 'Pallet Tier Multipliers', '24/7 VIP Support'],
      },
    ],
  },
  RESTAURANT_CAFE: {
    id: 'RESTAURANT_CAFE',
    slug: 'restaurant',
    title: 'Restaurant, Cafe & Fast Food POS Software',
    urduTitle: 'ریسٹورنٹ، کیفے اور فاسٹ فوڈ سافٹ ویئر',
    tagline: 'Dine-In, Takeaway & Delivery modes, table & token management, KOT printing, and modifier add-ons.',
    heroDesc: 'Engineered specifically for Pakistani restaurants, fast food cafes, chai dhabas, BBQ, and pizza joints. Streamline counter ordering, table tokens, kitchen tickets, and customer Khata.',
    icon: '🍔',
    badge: 'Restaurant & Cafe Edition',
    accentColor: 'from-orange-500 to-amber-600',
    borderAccent: 'border-orange-500/40',
    bgAccent: 'bg-orange-500/10 text-orange-600 dark:text-orange-400',
    buttonColor: 'bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white',
    categories: ['Burgers', 'Pizza', 'BBQ & Karahi', 'Fast Food', 'Tea & Coffee', 'Beverages', 'Desserts', 'Deals'],
    features: [
      {
        icon: '🍽️',
        title: 'Dine-In, Takeaway & Delivery',
        desc: '1-tap order type switching with table numbers for dine-in guests and quick token generation for takeaway counters.',
      },
      {
        icon: '🧀',
        title: 'Serving Sizes & Add-on Modifiers',
        desc: 'Custom portion options (Half / Full, Regular / Large) with add-on modifiers (+Extra Cheese, +Dip, Spicy) seamlessly computed.',
      },
      {
        icon: '🧾',
        title: '80mm Thermal Receipt with Urdu Text',
        desc: 'Instant printed receipts displaying order type, table/token number, items, add-on details, and kitchen prep notes.',
      },
      {
        icon: '📱',
        title: '1-Click WhatsApp Food Receipt',
        desc: 'Send digital WhatsApp receipts with order tokens and customer Khata balance directly to their mobile number.',
      },
      {
        icon: '💵',
        title: 'Cash, Card, JazzCash & Khata Udhar',
        desc: 'Accept multi-mode payments at the counter including customer udhar ledger for regular dining patrons.',
      },
      {
        icon: '📊',
        title: 'Day-End Cash Drawer (Sham ka Hisaab)',
        desc: 'Reconcile cash drawer totals, sales return refunds, net profit, and staff shift collections with one click.',
      },
    ],
    pricingTiers: [
      {
        id: 'restaurant_starter',
        name: 'Cafe & Chai Kiosk',
        urdu: 'کیفے، چائے و فاسٹ فوڈ کیوسک',
        monthly: 'Rs. 2,200',
        yearly: 'Rs. 22,000',
        period: '/ month',
        badge: 'Starter Counter',
        limits: 'Max 300 Menu Items • 200 Daily Bills',
        features: [
          'Fast Takeaway Token Generation & Print',
          'Single POS Counter Billing & Thermal Slip',
          '1-Click WhatsApp Food Receipt & Khata',
          'Portion Sizes (Regular, Half, Full)',
          'Day-End Cash Drawer (Sham ka Hisaab)',
          'Cash & Digital Mobile Wallet Payment',
        ],
      },
      {
        id: 'restaurant_pro',
        name: 'Restaurant & Fast Food Pro',
        urdu: 'ریسٹورنٹ اور فاسٹ فوڈ پرو',
        monthly: 'Rs. 4,200',
        yearly: 'Rs. 42,000',
        period: '/ month',
        badge: 'Most Popular',
        popular: true,
        limits: 'Max 2,000 Menu Items • 800 Daily Bills',
        features: [
          'Dine-In, Takeaway & Delivery 1-Tap Switching',
          'Table Numbering & Waiter Flow',
          'Kitchen Order Tickets (KOT) & Prep Notes',
          'Portion Modifiers (+Extra Cheese, +Dip)',
          'Customer Khata Udhar Ledger with Reminders',
          'Universal Sales Return & Refund Tracking',
          '80mm Thermal Receipt with Table/Token #',
        ],
      },
      {
        id: 'restaurant_enterprise',
        name: 'Food Chain & Multi-Branch',
        urdu: 'فوڈ چین اور ملٹی برانچ ریسٹورنٹ',
        monthly: 'Rs. 7,500',
        yearly: 'Rs. 75,000',
        period: '/ month',
        badge: 'Enterprise Chain',
        limits: 'Unlimited Menu Items • Unlimited Orders',
        features: [
          'Unlimited Menu Items, Deals & Modifiers',
          'Multi-Terminal Cashier & Waiter Sync',
          'Multi-Branch Master Inventory & Stock Transfers',
          'Central Recipe Ingredient Cost & Profit Analytics',
          'Full Shop Backup & Automated Daily Cloud Reports',
          'VIP Dedicated 24/7 Super Admin Support Hotline',
        ],
      },
    ],
  },
  PHARMACY: {
    id: 'PHARMACY',
    slug: 'pharmacy',
    title: 'Pharmacy & Medical Store POS Software',
    urduTitle: 'فارمیسی اور میڈیکل اسٹور سافٹ ویئر',
    tagline: 'Generic formula search, batch # tracking, 30-day near-expiry alerts, and universal medicine return.',
    heroDesc: 'Engineered specifically for Pakistani community pharmacies, medical stores, hospital clinics, and healthcare dispensaries. Ensure zero expired medicine dispensing with color-coded batch alerts and box-strip-tablet billing.',
    icon: '💊',
    badge: 'Pharmacy & Healthcare Edition',
    accentColor: 'from-teal-500 to-emerald-600',
    borderAccent: 'border-teal-500/40',
    bgAccent: 'bg-teal-500/10 text-teal-600 dark:text-teal-400',
    buttonColor: 'bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white',
    categories: ['Tablets & Capsules', 'Syrups & Suspensions', 'Drops & Inhalers', 'First Aid & Surgical', 'Baby & Mother Care', 'OTC & Wellness'],
    features: [
      {
        icon: '🧪',
        title: 'Formula & Generic Name Search',
        desc: 'Instant brand substitution: type Paracetamol to immediately find Panadol, Calpol, Disprol, and alternate brands with active stock.',
      },
      {
        icon: '⏳',
        title: 'Color-Coded Near-Expiry Watchdog',
        desc: 'Automatic 30-day near-expiry alerts (⚠️) and expired warnings (🚨) display right on POS cards before medicines can be sold.',
      },
      {
        icon: '📦',
        title: 'Box, Strip & Loose Tablet Billing',
        desc: 'Dispense entire packs, foil strips, or individual loose tablets without messing up your master inventory counts.',
      },
      {
        icon: '🔄',
        title: 'Universal Medicine Return & Batch Restock',
        desc: 'Safely process returned medicines and credit patient Khata balances or cash while automatically restoring batch inventory.',
      },
      {
        icon: '📱',
        title: '1-Click WhatsApp Medical Invoices',
        desc: 'Send clear digital prescription bills to patients displaying formula names, strengths, batch numbers, and expiry dates.',
      },
      {
        icon: '📋',
        title: 'Patient Khata & Controlled Substance Ledger',
        desc: 'Track chronic patient credit ledgers, monthly prescription refills, and antibiotic / controlled drug dispensation records.',
      },
    ],
    pricingTiers: [
      {
        id: 'pharmacy_starter',
        name: 'Pharmacy Single Outlet',
        urdu: 'فارمیسی سنگل شاپ پیکج',
        monthly: 'Rs. 2,500',
        yearly: 'Rs. 25,000',
        period: '/ month',
        badge: 'Starter Counter',
        limits: 'Max 2,000 Medicine SKUs • 250 Daily Bills',
        features: [
          'Generic Formula Search Engine',
          'Single Checkout Billing Terminal',
          'Strip, Box & Loose Tablet Billing',
          'Urdu Thermal Invoices with Batch #',
          'Patient Khata Udhar Book',
          'WhatsApp Digital Medical Bill',
        ],
      },
      {
        id: 'pharmacy_pro',
        name: 'Pharmacy & Drug Store Pro',
        urdu: 'فارمیسی اور ڈرگ اسٹور پرو',
        monthly: 'Rs. 4,800',
        yearly: 'Rs. 48,000',
        period: '/ month',
        badge: 'Most Popular',
        popular: true,
        limits: 'Max 8,000 Medicine SKUs • 800 Daily Bills',
        features: [
          'Near-Expiry Auto-Alerts (30d) Before Dispensing',
          'Batch Number Tracking & Expiry on Receipts',
          'Universal Sales Return & Restock to Batch',
          'Patient Khata Ledger with WhatsApp Reminders',
          'Day-End Cash Drawer Audit (Sham ka Hisaab)',
          'Multi-Counter Cashier Permissions',
        ],
      },
      {
        id: 'pharmacy_enterprise',
        name: 'Hospital Pharmacy & Chain',
        urdu: 'ہسپتال فارمیسی اور میڈیکل چین',
        monthly: 'Rs. 8,500',
        yearly: 'Rs. 85,000',
        period: '/ month',
        badge: 'Enterprise',
        limits: 'Unlimited Medicine SKUs & Daily Bills',
        features: [
          'Multi-Lane Hospital Indoor / Outdoor Terminals',
          'Central Formulary Master & Brand Substitutions',
          'Inter-Branch & Depot Stock Transfers',
          'Full Automated Backup & Cloud Telemetry',
          '24/7 Dedicated Super Admin Support Hotline',
        ],
      },
    ],
  },
  WHOLESALE: {
    id: 'WHOLESALE',
    slug: 'wholesale',
    title: 'Wholesale & FMCG Distribution POS Software',
    urduTitle: 'ہول سیل اور ایف ایم سی جی ڈسٹری بیوشن پوائنٹ آف سیل سافٹ ویئر',
    tagline: 'Engineered for Pakistani FMCG Agencies, Food Cartons & B2B Distributors',
    urduTagline: 'کارٹن اور دانہ ریٹ، پارٹی کھاتہ، سابقہ بقایا اور بلٹی و ٹرانسپورٹ ٹریکر',
    heroDesc: 'Engineered for Pakistani FMCG agencies, food distributors, bulk wholesalers, and carton dispatchers. Manage cartons vs pieces math, dual rate tiers, B2B party Khatas with previous balance on invoices, and Bilty transport tracking.',
    icon: '📦',
    badge: 'Wholesale & B2B Edition',
    accentColor: 'from-amber-500 to-yellow-600',
    borderAccent: 'border-amber-500/40',
    bgAccent: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    buttonColor: 'bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-500 hover:to-yellow-500 text-slate-950 font-black',
    categories: ['FMCG & Food Cartons', 'Beverages & Confectionery', 'Cosmetics Bulk', 'Household & Detergents', 'Packaging & Hardware', 'General Wholesale'],
    stats: [
      { label: 'Carton Breakdown', value: '1-Click Unbox' },
      { label: 'Pricing Modes', value: 'Dual Rate' },
      { label: 'B2B Party Khata', value: 'With Bilty #' },
      { label: 'Sales Tax', value: '0% Zero-Tax' },
    ],
    challenges: [
      {
        problem: 'Complex carton-to-piece conversions cause incorrect stock counts and inventory shrinkage.',
        solution: 'Automated fractional base stock calculation allows seamless selling by master carton or loose units.',
      },
      {
        problem: 'Party rates differ from counter retail rates, leading to cashier mistakes and margin losses.',
        solution: 'Instant 1-click Price Tier toggle between Wholesale Party Rates and Counter Retail MRP.',
      },
      {
        problem: 'B2B dealers need to see running balances (Previous Balance + Current Bill - Paid Today = Net Remaining) on invoices.',
        solution: 'Detailed 80mm & A4 invoice prints and WhatsApp slips showing full running debt ledger.',
      },
    ],
    features: [
      {
        title: 'Carton & Piece Dynamic Math',
        desc: 'Define piecesPerCarton and sell either full cartons or individual units with proportional unit costing.',
        icon: '📦',
      },
      {
        title: 'Dual Wholesale & Retail Rates',
        desc: 'Pre-set wholesale carton/piece rates and retail counter MRP for frictionless multi-tier selling.',
        icon: '🏷️',
      },
      {
        title: 'B2B Party Khata Ledger',
        desc: 'Assign credit limits, track outstanding balances, and filter dealers by delivery route or city area.',
        icon: '📒',
      },
      {
        title: 'Bilty & Transport Cargo Tracker',
        desc: 'Log Bilty numbers, goods transport companies, and delivery routes directly on sales invoices.',
        icon: '🚚',
      },
    ],
    pricingTiers: [
      {
        id: 'wholesale_starter',
        name: 'Wholesale Single Depot',
        urdu: 'ہول سیل سنگل گودام پیکج',
        monthly: 'Rs. 3,000',
        yearly: 'Rs. 30,000',
        period: '/ month',
        badge: 'Starter',
        limits: 'Up to 2,500 Products • 300 Bills / Day',
        features: [
          'Single Depot & Warehouse Stock',
          'Carton & Piece Pricing Math',
          'B2B Party Khata & Udhar Ledger',
          'Thermal 80mm & A4 Invoices',
          'Daily Cash & Net Margin Reports',
        ],
      },
      {
        id: 'wholesale_pro',
        name: 'Wholesale Distribution Pro',
        urdu: 'ڈسٹری بیوشن اور ایجنسی پرو',
        monthly: 'Rs. 5,500',
        yearly: 'Rs. 55,000',
        period: '/ month',
        badge: 'Most Popular',
        popular: true,
        limits: 'Up to 10,000 Products • 1,200 Bills / Day',
        features: [
          'Carton Unboxing & Fractional Base Stock',
          'Dual Wholesale & Retail Rate Toggles',
          'Previous Balance & Net Remaining on Invoices',
          'Bilty #, Transport & Gate Pass Tracker',
          'WhatsApp Invoices with Running Balance',
        ],
      },
      {
        id: 'wholesale_enterprise',
        name: 'Mega FMCG & Multi-Depot Chain',
        urdu: 'میگا ایف ایم سی جی اور ملٹی ڈپو نیٹ ورک',
        monthly: 'Rs. 9,500',
        yearly: 'Rs. 95,000',
        period: '/ month',
        badge: 'Enterprise',
        limits: 'Unlimited Products & Daily Bills',
        features: [
          'Unlimited Master Products & SKUs',
          'Multi-Depot & Inter-Warehouse Transfers',
          'Route-Wise Customer Ledger Filter',
          'Credit Limits & Automated Overdue Alerts',
          '24/7 Dedicated Super Admin Support Hotline',
        ],
      },
    ],
    plans: [
      {
        id: 'wholesale_starter',
        name: 'Wholesale Single Depot',
        monthly: 'Rs. 3,000',
        yearly: 'Rs. 30,000',
        period: '/ month',
        badge: 'Starter',
        limits: 'Up to 2,500 Products • 300 Bills / Day',
        features: [
          'Single Depot & Warehouse Stock',
          'Carton & Piece Pricing Math',
          'B2B Party Khata & Udhar Ledger',
          'Thermal 80mm & A4 Invoices',
          'Daily Cash & Net Margin Reports',
        ],
      },
      {
        id: 'wholesale_pro',
        name: 'Wholesale Distribution Pro',
        urdu: 'ڈسٹری بیوشن اور ایجنسی پرو',
        monthly: 'Rs. 5,500',
        yearly: 'Rs. 55,000',
        period: '/ month',
        badge: 'Most Popular',
        limits: 'Up to 10,000 Products • 1,200 Bills / Day',
        features: [
          'Carton Unboxing & Fractional Base Stock',
          'Dual Wholesale & Retail Rate Toggles',
          'Previous Balance & Net Remaining on Invoices',
          'Bilty #, Transport & Gate Pass Tracker',
          'WhatsApp Invoices with Running Balance',
        ],
      },
      {
        id: 'wholesale_enterprise',
        name: 'Mega FMCG & Multi-Depot Chain',
        urdu: 'میگا ایف ایم سی جی اور ملٹی ڈپو نیٹ ورک',
        monthly: 'Rs. 9,500',
        yearly: 'Rs. 95,000',
        period: '/ month',
        badge: 'Enterprise',
        limits: 'Unlimited Products & Daily Bills',
        features: [
          'Unlimited Master Products & SKUs',
          'Multi-Depot & Inter-Warehouse Transfers',
          'Route-Wise Customer Ledger Filter',
          'Credit Limits & Automated Overdue Alerts',
          '24/7 Dedicated Super Admin Support Hotline',
        ],
      },
    ],
  },
};

const normalizeIndustryKey = (param) => {
  const raw = (param || '').toLowerCase().trim();
  if (raw.includes('wholesale') || raw.includes('distribution') || raw.includes('carton') || raw.includes('fmcg') || raw.includes('bulk') || raw.includes('b2b')) return 'WHOLESALE';
  if (raw.includes('pharmacy') || raw.includes('medical') || raw.includes('medicine') || raw.includes('chemist')) return 'PHARMACY';
  if (raw.includes('restaurant') || raw.includes('cafe') || raw.includes('food') || raw.includes('chai') || raw.includes('burger')) return 'RESTAURANT_CAFE';
  if (raw.includes('cosmetic') || raw.includes('beauty') || raw.includes('makeup')) return 'COSMETICS';
  if (raw.includes('footwear') || raw.includes('shoe')) return 'FOOTWEAR';
  if (raw.includes('garment') || raw.includes('boutique') || raw.includes('cloth')) return 'GARMENTS';
  if (raw.includes('perfume') || raw.includes('attar') || raw.includes('fragrance')) return 'PERFUME';
  return 'GENERAL_STORE';
};

export default function SolutionsDetailPage() {
  const { industry } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, isSuperAdmin, isImpersonating } = useAuth();
  const [billingCycle, setBillingCycle] = useState('monthly'); // 'monthly' | 'yearly'

  const activeKey = normalizeIndustryKey(industry);
  const data = SOLUTIONS_DATA[activeKey] || SOLUTIONS_DATA.COSMETICS;

  const handleLaunchTrial = (planId = null) => {
    navigate(`/free-trial?industry=${data.id}${planId ? `&plan=${planId}` : ''}`);
  };

  const handleGoToApp = () => {
    if (isSuperAdmin && !isImpersonating) navigate('/super-admin');
    else navigate('/dashboard');
  };

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      {/* Top Navigation */}
      <header className="sticky top-0 z-50 w-full backdrop-blur-xl bg-white/90 dark:bg-slate-950/90 border-b border-slate-200/80 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2 min-w-0">
          <Link to="/" className="flex items-center gap-2 min-w-0 shrink">
            <span className="text-base sm:text-xl font-black tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
              Naveed<span className="text-emerald-500">POS</span>
            </span>
            <span className="hidden sm:inline-flex px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 rounded-full whitespace-nowrap">
              Cloud SaaS
            </span>
          </Link>

          {/* Industry Switcher Dropdown / Pills */}
          <div className="hidden lg:flex items-center space-x-2 p-1 bg-slate-100 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs font-bold">
            {Object.values(SOLUTIONS_DATA).map((sol) => (
              <Link
                key={sol.id}
                to={`/solutions/${sol.slug}`}
                className={`px-3 py-1.5 rounded-xl transition flex items-center space-x-1.5 ${
                  sol.id === data.id
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs font-black'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <span>{sol.icon}</span>
                <span>{sol.badge.split(' ')[0]}</span>
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-3 flex-shrink-0">
            <ThemeToggle />
            {isAuthenticated ? (
              <button
                onClick={handleGoToApp}
                className="px-3 sm:px-4 py-1.5 sm:py-2 text-[11px] sm:text-xs font-black rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white shadow-md transition active:scale-95 flex items-center space-x-1.5 whitespace-nowrap"
              >
                <span>Dashboard</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-2.5 sm:px-3 py-1.5 sm:py-2 text-[11px] sm:text-xs font-bold rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
                >
                  Login
                </Link>
                <button
                  onClick={() => handleLaunchTrial()}
                  className={`px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-[11px] sm:text-xs font-black rounded-xl shadow-md transition active:scale-95 whitespace-nowrap ${data.buttonColor}`}
                >
                  <span className="sm:hidden">Free Trial</span>
                  <span className="hidden sm:inline">Start 14-Day Free Trial</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Mobile / Tablet Horizontal Industry Switcher Bar */}
        <div className="lg:hidden bg-white/95 dark:bg-slate-900/95 border-t border-slate-200/80 dark:border-slate-800 px-3 py-2 flex items-center overflow-x-auto no-scrollbar gap-1.5 max-w-full">
          {Object.values(SOLUTIONS_DATA).map((sol) => (
            <Link
              key={sol.id}
              to={`/solutions/${sol.slug}`}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 flex-shrink-0 whitespace-nowrap min-h-[36px] ${
                sol.id === data.id
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950 font-black shadow-xs ring-1 ring-emerald-500'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <span>{sol.icon}</span>
              <span>{sol.badge.split(' ')[0]}</span>
            </Link>
          ))}
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-16 lg:pt-20 lg:pb-24 border-b border-slate-200/80 dark:border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full border text-xs font-bold shadow-xs bg-white dark:bg-slate-900">
            <span className="text-lg">{data.icon}</span>
            <span className="font-extrabold text-slate-800 dark:text-slate-200">{data.badge}</span>
            <span className="text-slate-400">•</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-bold">100% Pakistani Retail Ready</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
            {data.title}
          </h1>

          <p className="text-xl sm:text-2xl font-bold text-emerald-600 dark:text-emerald-400 font-sans" dir="rtl">
            {data.urduTitle}
          </p>

          <p className="text-sm sm:text-lg text-slate-600 dark:text-slate-300 max-w-3xl mx-auto leading-relaxed">
            {data.heroDesc}
          </p>

          {/* Quick Categories Bar */}
          {Array.isArray(data?.categories) && data.categories.length > 0 && (
            <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Presets:</span>
              {data.categories.map((c) => (
                <span
                  key={c}
                  className="px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-200/80 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700"
                >
                  {c}
                </span>
              ))}
            </div>
          )}

          {/* CTAs */}
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={() => handleLaunchTrial()}
              className={`w-full sm:w-auto px-6 py-3.5 rounded-xl font-black text-sm shadow-xl flex items-center justify-center space-x-2 transition active:scale-95 ${data.buttonColor}`}
            >
              <Sparkles className="w-4 h-4" />
              <span>Start 14-Day Free Trial (No Card Needed)</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <Link
              to="/showcase"
              className="w-full sm:w-auto px-5 py-3.5 rounded-xl font-bold text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition flex items-center justify-center space-x-1.5"
            >
              <span>Explore Interactive Live Demo</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Feature Capabilities Grid */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            Purpose-Built Retail Engineering
          </span>
          <h2 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
            Specialized Features for {data.title.split(' ')[0]}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            Everything your counters need to speed up billing, prevent stock leakage, and delight customers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {(data?.features || []).map((feat, idx) => (
            <div
              key={idx}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm hover:shadow-md transition space-y-3 relative overflow-hidden"
            >
              <div className="text-3xl">{feat.icon}</div>
              <h3 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
                {feat.title}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {feat.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-16 bg-slate-100/70 dark:bg-slate-900/40 border-t border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              PKR Subscription Plans
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
              Honest, Transparent Pricing for {data.title.split(' ')[0]}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Pay via JazzCash, EasyPaisa, or direct bank transfer. No hidden setup fees.
            </p>

            {/* Monthly / Yearly Toggle */}
            <div className="pt-2 flex items-center justify-center space-x-2">
              <button
                type="button"
                onClick={() => setBillingCycle('monthly')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                  billingCycle === 'monthly'
                    ? 'bg-brand-600 text-white shadow-md font-black'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                Monthly Billing
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle('yearly')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 ${
                  billingCycle === 'yearly'
                    ? 'bg-brand-600 text-white shadow-md font-black'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                <span>Annual Billing</span>
                <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-emerald-500 text-slate-950 font-black">
                  2 Months Free
                </span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 max-w-6xl mx-auto items-stretch">
            {(data?.pricingTiers || data?.plans || []).map((tier) => {
              const price = billingCycle === 'yearly' ? tier.yearly : tier.monthly;
              const period = billingCycle === 'yearly' ? '/ year' : '/ month';
              return (
                <div
                  key={tier.id}
                  className={`bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border flex flex-col justify-between transition relative shadow-lg ${
                    tier.popular
                      ? 'border-brand-500 ring-2 ring-brand-500/20 shadow-brand-500/10'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  {tier.popular && (
                    <div className="absolute top-4 right-4 bg-brand-500 text-slate-950 font-black text-[10px] uppercase px-2.5 py-1 rounded-full shadow-xs">
                      {tier.badge}
                    </div>
                  )}

                  <div className="space-y-4">
                    <div>
                      {!tier.popular && (
                        <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                          {tier.badge}
                        </span>
                      )}
                      <h3 className="text-xl font-black text-slate-900 dark:text-white mt-1">
                        {tier.name}
                      </h3>
                      {tier.urdu && (
                        <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400 font-sans" dir="rtl">
                          {tier.urdu}
                        </p>
                      )}
                    </div>

                    <div className="flex items-baseline gap-1 text-slate-900 dark:text-white">
                      <span className="text-3xl font-black">{price}</span>
                      <span className="text-xs text-slate-500">{period}</span>
                    </div>

                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {tier.limits}
                    </p>

                    <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                      {(tier?.features || []).map((feat, fIdx) => (
                        <div key={fIdx} className="flex items-center space-x-2">
                          <Check className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                          <span>{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-6">
                    <button
                      onClick={() => handleLaunchTrial(tier.id)}
                      className={`w-full py-3 rounded-xl font-black text-xs transition active:scale-95 flex items-center justify-center space-x-1.5 shadow-md ${
                        tier.popular
                          ? data.buttonColor
                          : 'bg-slate-900 hover:bg-slate-800 text-white dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100'
                      }`}
                    >
                      <span>Get Started with {tier.name}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="py-16 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
        <div className="bg-gradient-to-r from-brand-600 to-indigo-700 text-white rounded-3xl p-8 sm:p-12 shadow-2xl space-y-4">
          <h2 className="text-2xl sm:text-4xl font-black tracking-tight">
            Ready to upgrade your {data.title.split(' ')[0]} store?
          </h2>
          <p className="text-sm sm:text-base text-brand-100 max-w-2xl mx-auto">
            Get complete setup in 60 seconds with pre-loaded product categories and size/shade variants.
          </p>
          <div className="pt-4">
            <button
              onClick={() => handleLaunchTrial()}
              className="px-8 py-4 bg-white text-slate-950 font-black text-sm rounded-2xl shadow-xl hover:bg-slate-100 transition active:scale-95 inline-flex items-center space-x-2"
            >
              <span>Start 14-Day Free Trial Now</span>
              <ArrowRight className="w-4 h-4 text-brand-600" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
