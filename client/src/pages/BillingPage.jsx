import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { tenantService, backupService } from '../services/api';
import { formatCurrency } from '../utils/currency';
import {
  CreditCard,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Building2,
  Smartphone,
  Send,
  Calendar,
  ShieldCheck,
  Zap,
  ArrowRight,
  FileText,
  BadgeAlert,
  Sparkles,
  Download,
  Lock,
  Layers,
  Users,
  Barcode,
  MessageSquare,
  Database,
  Scale,
  Upload,
  Image as ImageIcon,
  X,
  Eye,
  Link as LinkIcon,
  Check,
  Copy,
  Wallet,
} from 'lucide-react';
import {
  PLATFORM_SETTINGS_EVENT,
  PLATFORM_SETTINGS_STORAGE_KEY,
  buildOfficialPaymentAccountCards,
  copyToClipboard,
  normalizePlatformSettings,
  readCachedPlatformSettings,
} from '../utils/paymentAccounts';

const MODULE_PLANS_DATA = {
  FOOTWEAR: {
    id: 'FOOTWEAR',
    title: 'Footwear & Shoe Mart Plans',
    urdu: 'جوتے، سینڈلز اور چپل اسٹور کے لیے خصوصی پیکجز',
    icon: '👟',
    plans: [
      {
        id: 'footwear_starter',
        name: 'Footwear Single Outlet',
        urdu: 'جوتے سنگل شاپ پیکج',
        tagline: 'Ideal for small shoe shops, chappal stalls & bazaar counters',
        monthlyPrice: 1800,
        yearlyPrice: 18000,
        badge: 'Starter',
        borderClass: 'border-amber-500/40',
        headerBg: 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200',
        features: [
          { text: 'Pakistani Sizes 6 to 11 Matrix Run', included: true },
          { text: 'Max 600 Shoe Models & Pairs', included: true },
          { text: 'Single POS Counter Billing & Thermal Slip', included: true },
          { text: 'Shoe Box Barcode Sticker Generator', included: true },
          { text: '1-Click WhatsApp Shoe Sale Bill', included: true },
          { text: 'Broken Size Run Auto-Alerts', included: false },
          { text: 'Brand Turnover Analytics (Bata/Service)', included: false },
          { text: 'Multi-Branch Inventory Sync', included: false },
        ],
      },
      {
        id: 'footwear_pro',
        name: 'Shoe Mart & Boutique Pro',
        urdu: 'شو مارٹ اور بوٹیک پرو',
        tagline: 'High-volume footwear showrooms, malls, and brand retailers',
        monthlyPrice: 3500,
        yearlyPrice: 35000,
        badge: 'Most Popular',
        popular: true,
        borderClass: 'border-amber-500 shadow-lg shadow-amber-500/10 ring-2 ring-amber-500/20',
        headerBg: 'bg-amber-500/10 text-amber-700 dark:text-amber-300',
        features: [
          { text: 'Pakistani Sizes 6 to 11 Matrix Run', included: true },
          { text: 'Max 3,000 Shoe Models & Pairs', included: true },
          { text: 'Broken Size Run Auto-Alerts (Critical 7, 8, 9)', included: true },
          { text: 'Brand Turnover Analytics (Bata, Service, Peshawari Kheri)', included: true },
          { text: 'Shoe Box Barcodes + Shoe Exchange / Return Slip', included: true },
          { text: 'Day-End Cash Drawer (Sham ka Hisaab)', included: true },
          { text: 'Customer Khata Udhar Book with WhatsApp Reminders', included: true },
          { text: 'Multi-Branch Inventory Sync', included: false },
        ],
      },
      {
        id: 'footwear_enterprise',
        name: 'Footwear Chain & Factory',
        urdu: 'جوتے ہول سیل اور فیکٹری چین',
        tagline: 'Shoe factories, wholesale carton distributors & showroom chains',
        monthlyPrice: 6200,
        yearlyPrice: 62000,
        badge: 'Enterprise',
        borderClass: 'border-amber-600 shadow-xl shadow-amber-500/20',
        headerBg: 'bg-amber-600/10 text-amber-600 dark:text-amber-400',
        features: [
          { text: 'Unlimited Shoe Models & Pairs', included: true },
          { text: 'Wholesale Carton-to-Pair Unboxing Multipliers', included: true },
          { text: 'Broken Size Watchdog with Automatic Reordering', included: true },
          { text: 'Multi-Counter & Multi-Branch Cloud Sync', included: true },
          { text: 'Master Factory Khata & Supplier Payables', included: true },
          { text: 'Full Automated Database Backup & JSON Download', included: true },
          { text: 'Priority Super Admin VIP Support 24/7', included: true },
        ],
      },
    ],
  },
  GARMENTS: {
    id: 'GARMENTS',
    title: 'Garments & Boutique Plans',
    urdu: 'گارمنٹس، بوتیک اور شلوار قمیض کے لیے پیکجز',
    icon: '👕',
    plans: [
      {
        id: 'garments_starter',
        name: 'Single Boutique',
        urdu: 'سنگل بوتیک پیکج',
        tagline: 'Neighborhood ladies boutique, tailor shop, or kurta kiosk',
        monthlyPrice: 2000,
        yearlyPrice: 20000,
        badge: 'Boutique Tier',
        borderClass: 'border-blue-500/40',
        headerBg: 'bg-blue-50 dark:bg-blue-950/40 text-blue-800 dark:text-blue-200',
        features: [
          { text: 'Apparel Sizes S, M, L, XL, XXL Run Matrix', included: true },
          { text: 'Boutique Clothing Hang-Tag Barcode Printing', included: true },
          { text: 'Max 800 Garment Items & Suits', included: true },
          { text: 'WhatsApp Digital Bill & Fitting Notes', included: true },
          { text: 'Customer Khata Udhar Book', included: true },
          { text: 'Alteration & Tailoring Workshop Queue', included: false },
          { text: 'Seasonal Collection Margin Analytics', included: false },
          { text: 'Designer Consignment Management', included: false },
        ],
      },
      {
        id: 'garments_pro',
        name: 'Fashion Outlet & Tailoring Pro',
        urdu: 'فیشن آؤٹ لیٹ اور ٹیلرنگ ماسٹر',
        tagline: 'Busy apparel stores, lawn centers & bridal boutiques',
        monthlyPrice: 3800,
        yearlyPrice: 38000,
        badge: 'Most Popular',
        popular: true,
        borderClass: 'border-blue-500 shadow-lg shadow-blue-500/10 ring-2 ring-blue-500/20',
        headerBg: 'bg-blue-500/10 text-blue-700 dark:text-blue-300',
        features: [
          { text: 'Apparel Sizes S to XXL Matrix + Color Variants', included: true },
          { text: 'Alteration & Tailoring Queue with Pickup Date Alerts', included: true },
          { text: 'Seasonal Lawn 3pc, Shawls & Kurta Collection Tracker', included: true },
          { text: 'Custom Clothing Hang-Tags with Wash Care & SKU', included: true },
          { text: 'WhatsApp Fitting Ready & Due Balance Alerts', included: true },
          { text: 'Day-End Cash Drawer (Sham ka Hisaab)', included: true },
          { text: 'Store Expense & Fabric Purchase Ledger', included: true },
          { text: 'Designer Consignment Management', included: false },
        ],
      },
      {
        id: 'garments_enterprise',
        name: 'Garments Department Store',
        urdu: 'گارمنٹس میگا شو روم چین',
        tagline: 'Multi-floor fashion showrooms, apparel chains & bridal houses',
        monthlyPrice: 6800,
        yearlyPrice: 68000,
        badge: 'Enterprise',
        borderClass: 'border-blue-600 shadow-xl shadow-blue-500/20',
        headerBg: 'bg-blue-600/10 text-blue-600 dark:text-blue-400',
        features: [
          { text: 'Unlimited Garments, Fabrics & Stitched Suites', included: true },
          { text: 'Master Tailoring Workshop Ledger with Multi-Master Tracking', included: true },
          { text: 'Designer Consignment Payouts & Commission Tracking', included: true },
          { text: 'Multi-Floor & Multi-Counter Fast POS Terminals', included: true },
          { text: 'Seasonal Collection Clearance Margin Maximizer', included: true },
          { text: 'Full Shop Backup & Automated Daily Exports', included: true },
          { text: 'VIP Dedicated 24/7 Phone & WhatsApp Support', included: true },
        ],
      },
    ],
  },
  GENERAL_STORE: {
    id: 'GENERAL_STORE',
    title: 'Supermart & Kiryana Plans',
    urdu: 'سپر مارٹ، کریانہ اور ڈیپارٹمنٹل اسٹور کے لیے پیکجز',
    icon: '🛒',
    plans: [
      {
        id: 'supermart_starter',
        name: 'Neighborhood Kiryana',
        urdu: 'کریانہ و جنرل اسٹور',
        tagline: 'Local Kiryana, corner grocery shop, or fruit & veg mart',
        monthlyPrice: 1500,
        yearlyPrice: 15000,
        badge: 'Corner Shop',
        borderClass: 'border-emerald-500/40',
        headerBg: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200',
        features: [
          { text: 'Fast Loose Weight Scale Billing (Kg, Grams, Dozen)', included: true },
          { text: 'Customer Khata Udhar Book with Balances', included: true },
          { text: 'Max 400 FMCG Grocery Items', included: true },
          { text: '80mm Thermal Receipt Generator (Zero Tax)', included: true },
          { text: 'Sub-Second Barcode Scanner Checkout', included: false },
          { text: 'Expiry Date Watchdog (<30 Days)', included: false },
          { text: 'Wholesale Carton Unboxing Multipliers', included: false },
          { text: 'Supplier Invoices & Payables', included: false },
        ],
      },
      {
        id: 'supermart_pro',
        name: 'Supermarket Standard',
        urdu: 'ماڈرن سپر مارکیٹ اسٹینڈرڈ',
        tagline: 'Modern grocery marts, mini-marts, and departmental stores',
        monthlyPrice: 3200,
        yearlyPrice: 32000,
        badge: 'Most Popular',
        popular: true,
        borderClass: 'border-emerald-500 shadow-lg shadow-emerald-500/10 ring-2 ring-emerald-500/20',
        headerBg: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
        features: [
          { text: 'Sub-Second Barcode Scanner Checkout Terminal', included: true },
          { text: 'Expiry Date Watchdog (<30 Days Alert for Dairy/Bread)', included: true },
          { text: 'Loose Weight Scales + FMCG Packets Combined', included: true },
          { text: 'Wholesale Carton Unboxing into Shelf Units', included: true },
          { text: '1-Click WhatsApp Bills & Khata Udhar Reminders', included: true },
          { text: 'Printable Product Barcode Stickers (Thermal & A4)', included: true },
          { text: 'Day-End Cash Drawer (حساب) Reconciliation', included: true },
          { text: 'Daily Store Expenses & Supplier Payables', included: true },
        ],
      },
      {
        id: 'supermart_enterprise',
        name: 'Mega Mart / Cash & Carry',
        urdu: 'میگا کیش اینڈ کیری ہائپر مارٹ',
        tagline: 'High-volume hypermarkets, wholesale cash & carry chains',
        monthlyPrice: 5800,
        yearlyPrice: 58000,
        badge: 'Enterprise',
        borderClass: 'border-emerald-600 shadow-xl shadow-emerald-500/20',
        headerBg: 'bg-emerald-600/10 text-emerald-600 dark:text-emerald-400',
        features: [
          { text: 'Unlimited FMCG Products, Barcodes & Aisles', included: true },
          { text: 'Multi-Lane High-Speed Barcode Cashier Terminals', included: true },
          { text: 'Advanced Expiry Management with Supplier Return Logs', included: true },
          { text: 'Pallet / Wholesale Tiered Price Multipliers', included: true },
          { text: 'Full Supplier Ledger & Goods Received Notes (GRN)', included: true },
          { text: 'Full Shop Cloud JSON Backup & Data Export', included: true },
          { text: 'VIP Dedicated 24/7 Super Admin Support Hotline', included: true },
        ],
      },
    ],
  },
  PERFUME: {
    id: 'PERFUME',
    title: 'Perfumery & Attar Plans',
    urdu: 'عطر، خوشبو اور پرفیوم شاپ کے لیے پیکجز',
    icon: '🧪',
    plans: [
      {
        id: 'perfume_starter',
        name: 'Attar & Fragrance Kiosk',
        urdu: 'عطر و پرفیوم اسٹال پیکج',
        tagline: 'Mall fragrance kiosk, traditional Ittar shop, or decant counter',
        monthlyPrice: 1800,
        yearlyPrice: 18000,
        badge: 'Fragrance Kiosk',
        borderClass: 'border-purple-500/40',
        headerBg: 'bg-purple-50 dark:bg-purple-950/40 text-purple-800 dark:text-purple-200',
        features: [
          { text: 'Precision ML & Tola Dispensing (12ml, 6ml, 3ml)', included: true },
          { text: 'Max 500 Fragrance Oils & Tester Bottles', included: true },
          { text: 'Single POS Counter for Quick Decants', included: true },
          { text: 'Customer Khata Udhar Book with Balances', included: true },
          { text: 'WhatsApp Digital Bill with Scent Profile', included: true },
          { text: 'Tester Spray Conversion & Depletion Auditor', included: false },
          { text: 'Custom Scent Blend & Oil Formulation Vault', included: false },
          { text: 'Concentrated Oil Drum Inventory', included: false },
        ],
      },
      {
        id: 'perfume_pro',
        name: 'Luxury Perfumery House',
        urdu: 'لگژری پرفیوم اور عطر ہاؤس',
        tagline: 'High-end perfume stores, bespoke perfumers & Arabian Oud houses',
        monthlyPrice: 3600,
        yearlyPrice: 36000,
        badge: 'Most Popular',
        popular: true,
        borderClass: 'border-purple-500 shadow-lg shadow-purple-500/10 ring-2 ring-purple-500/20',
        headerBg: 'bg-purple-500/10 text-purple-700 dark:text-purple-300',
        features: [
          { text: 'Precision ML, Tola & Spray Decant Dispensing Engine', included: true },
          { text: 'Tester Spray vs Sold Bottle Conversion Auditor (ROI)', included: true },
          { text: 'Custom Blend Formulation Vault (Client Scent Recipes)', included: true },
          { text: 'Fragrance Note Families (Dehn Al Oud, Musk, Amber, Citrus)', included: true },
          { text: 'Bottle & Cap Packaging Inventory Tracking', included: true },
          { text: 'Day-End Cash Drawer (Sham ka Hisaab)', included: true },
          { text: 'WhatsApp Scent Cards with Notes & Dilution Details', included: true },
          { text: 'Concentrated Oil Drum Inventory', included: false },
        ],
      },
      {
        id: 'perfume_enterprise',
        name: 'Attar Chain & Manufacturer',
        urdu: 'عطر فیکٹری اور برانڈڈ پرفیوم چین',
        tagline: 'Bulk perfume oil importers, distributors & retail chains',
        monthlyPrice: 6500,
        yearlyPrice: 65000,
        badge: 'Enterprise',
        borderClass: 'border-purple-600 shadow-xl shadow-purple-500/20',
        headerBg: 'bg-purple-600/10 text-purple-600 dark:text-purple-400',
        features: [
          { text: 'Unlimited Fragrance Oils, Flacons & Decants', included: true },
          { text: 'Concentrated Pure Oil Drum (KG / Liters) Batch Master', included: true },
          { text: 'Private Label Blend Recipes with Exact Cost Breakdown', included: true },
          { text: 'Wholesale Tola Packing & Export Documentation', included: true },
          { text: 'Multi-Kiosk & Multi-Branch Central Oil Master', included: true },
          { text: 'Full Shop Backup & Automated Daily Formula Exports', included: true },
          { text: 'VIP Dedicated 24/7 Super Admin Support Hotline', included: true },
        ],
      },
    ],
  },
  COSMETICS: {
    id: 'COSMETICS',
    title: 'Cosmetics & Beauty Plans',
    urdu: 'کاسمیٹکس اور بیوٹی شاپس کے لیے پیکجز',
    icon: '💄',
    plans: [
      {
        id: 'cosmetics_starter',
        name: 'Cosmetics Single Outlet',
        urdu: 'کاسمیٹکس سنگل شاپ پیکج',
        tagline: 'Cosmetics shop, makeup kiosk, or neighborhood beauty counter',
        monthlyPrice: 1800,
        yearlyPrice: 18000,
        badge: 'Starter',
        borderClass: 'border-pink-300 dark:border-pink-800',
        headerBg: 'bg-pink-500/10 text-pink-600 dark:text-pink-400',
        btnClass: 'bg-pink-600 hover:bg-pink-500 text-white',
        limits: { maxProducts: 800, maxKhataCustomers: 500 },
        features: [
          { text: 'Shade & Color Variant Matrix (Foundations, Lipsticks)', included: true },
          { text: 'Volume & ML Packaging Tracking', included: true },
          { text: 'Barcode / SKU Scanning for Quick Checkout', included: true },
          { text: 'Customer Khata Udhar Book with Balances', included: true },
          { text: 'WhatsApp Digital Receipt with Shade Names', included: true },
          { text: 'Tester & Sampler Stock Tracking', included: false },
        ],
      },
      {
        id: 'cosmetics_pro',
        name: 'Cosmetics & Beauty Pro',
        urdu: 'کاسمیٹکس اینڈ بیوٹی پرو',
        tagline: 'Multi-brand cosmetics store, skincare outlet, or salon retail counter',
        monthlyPrice: 3400,
        yearlyPrice: 34000,
        badge: 'Most Popular',
        popular: true,
        borderClass: 'border-pink-500 shadow-lg shadow-pink-500/10 ring-2 ring-pink-500/20',
        headerBg: 'bg-pink-600/10 text-pink-600 dark:text-pink-400',
        btnClass: 'bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-500 hover:to-rose-500 text-white shadow-md shadow-pink-600/30',
        limits: { maxProducts: 4000, maxKhataCustomers: 10000 },
        features: [
          { text: 'Full Shade Matrix with Swatches & Color Codes', included: true },
          { text: 'Universal Sales Return & Shade Exchange Management', included: true },
          { text: 'Tester & Demonstration Item Depletion Auditor', included: true },
          { text: 'Batch Number & Expiry Date Alert Warning System', included: true },
          { text: 'Brand Category Segregation (Maybelline, Medora, L\'Oreal)', included: true },
          { text: 'Day-End Cash Drawer (Sham ka Hisaab)', included: true },
          { text: 'WhatsApp Promotional Beauty Cards & Khata Reminders', included: true },
        ],
      },
      {
        id: 'cosmetics_enterprise',
        name: 'Cosmetics Mart & Multi-Branch',
        urdu: 'کاسمیٹکس مارٹ ملٹی برانچ',
        tagline: 'Cosmetics importers, distributor chains & multi-counter beauty stores',
        monthlyPrice: 6000,
        yearlyPrice: 60000,
        badge: 'Enterprise',
        borderClass: 'border-pink-600 shadow-xl shadow-pink-500/20',
        headerBg: 'bg-pink-600/10 text-pink-600 dark:text-pink-400',
        btnClass: 'bg-slate-900 hover:bg-slate-800 text-white dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100',
        limits: { maxProducts: 999999, maxKhataCustomers: 999999 },
        features: [
          { text: 'Unlimited Makeup, Skincare & Beauty Inventory', included: true },
          { text: 'Central Brand & Supplier Master Ledger', included: true },
          { text: 'Multi-Branch Master Inventory & Stock Transfers', included: true },
          { text: 'Automated Expiry & Obsolete Shade Clearance Auditor', included: true },
          { text: 'Full Shop Backup & Automated Daily Cloud Reports', included: true },
          { text: 'VIP Dedicated 24/7 Super Admin Support Hotline', included: true },
        ],
      },
    ],
  },
  RESTAURANT_CAFE: {
    id: 'RESTAURANT_CAFE',
    title: 'Restaurant & Cafe Plans',
    urdu: 'ریسٹورنٹ، کیفے اور فاسٹ فوڈ شاپس کے لیے خصوصی پیکجز',
    icon: '🍔',
    plans: [
      {
        id: 'restaurant_starter',
        name: 'Cafe & Chai Kiosk',
        urdu: 'کیفے، چائے و فاسٹ فوڈ کیوسک',
        tagline: 'Chai dhabas, burger/shawarma stalls, coffee shops with fast token billing',
        monthlyPrice: 2200,
        yearlyPrice: 22000,
        badge: 'Starter',
        borderClass: 'border-orange-300 dark:border-orange-800',
        headerBg: 'bg-orange-500/10 text-orange-600 dark:text-orange-400',
        btnClass: 'bg-orange-600 hover:bg-orange-500 text-white',
        limits: { maxProducts: 300, maxDailyOrders: 200 },
        features: [
          { text: 'Fast Takeaway Token Generation & 80mm Print', included: true },
          { text: 'Single POS Counter Billing & Thermal Slip', included: true },
          { text: '1-Click WhatsApp Food Receipt & Khata Udhar', included: true },
          { text: 'Portion Sizes (Regular, Half, Full)', included: true },
          { text: 'Table & Dine-In Management', included: false },
          { text: 'Kitchen Order Ticket (KOT) Routing', included: false },
        ],
      },
      {
        id: 'restaurant_pro',
        name: 'Restaurant & Fast Food Pro',
        urdu: 'ریسٹورنٹ اور فاسٹ فوڈ پرو',
        tagline: 'Dine-In family restaurants, pizza cafes, BBQ & high-speed burger joints',
        monthlyPrice: 4200,
        yearlyPrice: 42000,
        badge: 'Most Popular',
        popular: true,
        borderClass: 'border-orange-500 shadow-lg shadow-orange-500/10 ring-2 ring-orange-500/20',
        headerBg: 'bg-orange-600/10 text-orange-600 dark:text-orange-400',
        btnClass: 'bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white shadow-md shadow-orange-600/30',
        limits: { maxProducts: 2000, maxDailyOrders: 800 },
        features: [
          { text: 'Dine-In, Takeaway & Delivery 1-Tap Switching', included: true },
          { text: 'Table Numbering & Waiter Order Flow', included: true },
          { text: 'Kitchen Order Tickets (KOT) & Kitchen Prep Notes', included: true },
          { text: 'Portion Modifiers (+Extra Cheese, +Dip, Spicy)', included: true },
          { text: 'Cash, Card, JazzCash & Khata Udhar Support', included: true },
          { text: 'Day-End Cash Drawer (Sham ka Hisaab)', included: true },
          { text: 'Universal Sales Return & Refund Tracking', included: true },
        ],
      },
      {
        id: 'restaurant_enterprise',
        name: 'Food Chain & Multi-Branch',
        urdu: 'فوڈ چین اور ملٹی برانچ ریسٹورنٹ',
        tagline: 'Multi-branch food chains, centralized recipe cost tracking & KDS routing',
        monthlyPrice: 7500,
        yearlyPrice: 75000,
        badge: 'Enterprise',
        borderClass: 'border-orange-600 shadow-xl shadow-orange-500/20',
        headerBg: 'bg-orange-600/10 text-orange-600 dark:text-orange-400',
        btnClass: 'bg-slate-900 hover:bg-slate-800 text-white dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100',
        limits: { maxProducts: 999999, maxDailyOrders: 999999 },
        features: [
          { text: 'Unlimited Menu Items, Deals & Modifiers', included: true },
          { text: 'Multi-Terminal Cashier & Waiter Sync', included: true },
          { text: 'Multi-Branch Master Inventory & Kitchen Stock Transfers', included: true },
          { text: 'Central Recipe Ingredient Cost & Profit Analytics', included: true },
          { text: 'Full Shop Backup & Automated Daily Cloud Reports', included: true },
          { text: 'VIP Dedicated 24/7 Super Admin Support Hotline', included: true },
        ],
      },
    ],
  },
  PHARMACY: {
    id: 'PHARMACY',
    title: 'Pharmacy & Medical Store Plans',
    urdu: 'فارمیسی، میڈیکل اسٹور اور کلینک کے لیے خصوصی پیکجز',
    icon: '💊',
    plans: [
      {
        id: 'pharmacy_starter',
        name: 'Pharmacy Single Outlet',
        urdu: 'فارمیسی سنگل شاپ پیکج',
        tagline: 'Neighborhood medical stores, clinic dispensaries & OTC drugstores',
        monthlyPrice: 2500,
        yearlyPrice: 25000,
        badge: 'Starter',
        borderClass: 'border-teal-300 dark:border-teal-800',
        headerBg: 'bg-teal-500/10 text-teal-600 dark:text-teal-400',
        btnClass: 'bg-teal-600 hover:bg-teal-500 text-white',
        limits: { maxProducts: 2000, maxDailyOrders: 250 },
        features: [
          { text: 'Generic & Formula Search Engine', included: true },
          { text: 'Single POS Counter Billing & 80mm Thermal Slip', included: true },
          { text: '1-Click WhatsApp Medicine Bill with Formula & Batch', included: true },
          { text: 'Patient Khata Udhar Book with Balances', included: true },
          { text: 'Strip, Box & Loose Tablet Billing', included: true },
          { text: 'Near-Expiry Automatic Watchdog (30 Days)', included: false },
          { text: 'Narcotics & Controlled Drug Register', included: false },
        ],
      },
      {
        id: 'pharmacy_pro',
        name: 'Pharmacy & Drug Store Pro',
        urdu: 'فارمیسی اور ڈرگ اسٹور پرو',
        tagline: 'High-volume community pharmacies, 24/7 medical stores & polyclinics',
        monthlyPrice: 4800,
        yearlyPrice: 48000,
        badge: 'Most Popular',
        popular: true,
        borderClass: 'border-teal-500 shadow-lg shadow-teal-500/10 ring-2 ring-teal-500/20',
        headerBg: 'bg-teal-600/10 text-teal-600 dark:text-teal-400',
        btnClass: 'bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white shadow-md shadow-teal-600/30',
        limits: { maxProducts: 8000, maxDailyOrders: 800 },
        features: [
          { text: 'Near-Expiry Auto-Alerts (30d & 60d) Before Dispensing', included: true },
          { text: 'Batch Number Tracking with Expiry On Receipts', included: true },
          { text: 'Universal Medicine Return & Restock to Specific Batch', included: true },
          { text: 'Box-to-Strip-to-Tablet Fraction Calculations', included: true },
          { text: 'Patient Khata Udhar Ledger with WhatsApp Reminders', included: true },
          { text: 'Day-End Cash Drawer Audit (Sham ka Hisaab)', included: true },
          { text: 'Narcotics & Antibiotic Register (Prescription Audit)', included: true },
        ],
      },
      {
        id: 'pharmacy_enterprise',
        name: 'Hospital Pharmacy & Chain',
        urdu: 'ہسپتال فارمیسی اور میڈیکل چین',
        tagline: 'Hospital pharmacies, wholesale pharma distributors & multi-branch chains',
        monthlyPrice: 8500,
        yearlyPrice: 85000,
        badge: 'Enterprise',
        borderClass: 'border-teal-600 shadow-xl shadow-teal-500/20',
        headerBg: 'bg-teal-600/10 text-teal-600 dark:text-teal-400',
        btnClass: 'bg-slate-900 hover:bg-slate-800 text-white dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100',
        limits: { maxProducts: 999999, maxDailyOrders: 999999 },
        features: [
          { text: 'Unlimited Medicine Catalog & Central Formulary', included: true },
          { text: 'Multi-Counter Hospital Indoor / Outdoor Billing Sync', included: true },
          { text: 'Multi-Branch Master Inventory & Inter-Branch Stock Transfers', included: true },
          { text: 'Distributor Purchase Order & Batch Expiry Recall System', included: true },
          { text: 'Full Database Backup & Automated Daily Cloud Reports', included: true },
          { text: 'VIP Dedicated 24/7 Super Admin Support Hotline', included: true },
        ],
      },
    ],
  },
  WHOLESALE: {
    id: 'WHOLESALE',
    title: 'Wholesale & FMCG Distribution Plans',
    urdu: 'تھوک اور ڈسٹری بیوشن پیکجز',
    icon: '📦',
    plans: [
      {
        id: 'wholesale_starter',
        name: 'Wholesale Single Depot',
        urdu: 'ہول سیل سنگل گودام پیکج',
        tagline: 'Wholesale single depot, commodity shops, agencies & distributor counters',
        badge: 'Starter Tier',
        monthlyPrice: 3000,
        yearlyPrice: 30000,
        annualPrice: 30000,
        borderClass: 'border-amber-300 dark:border-amber-800',
        headerBg: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
        btnClass: 'bg-amber-600 hover:bg-amber-500 text-white',
        maxProducts: 2500,
        dailyBills: 300,
        maxUsers: 3,
        popular: false,
        features: [
          { text: 'Single Depot & Warehouse Inventory', included: true },
          { text: 'Carton & Piece Pricing Math', included: true },
          { text: 'B2B Party Khata & Udhar Ledger', included: true },
          { text: 'Thermal 80mm & A4 Invoices', included: true },
          { text: 'Basic Sales & Profit Reports', included: true },
          { text: 'Multi-Depot Sync & Delivery Routes', included: false },
        ],
      },
      {
        id: 'wholesale_pro',
        name: 'Wholesale Distribution Pro',
        urdu: 'ڈسٹری بیوشن اور ایجنسی پرو',
        tagline: 'Carton breakdown, dual wholesale/retail rate toggles, previous balance & Bilty tracker',
        badge: 'Most Popular',
        monthlyPrice: 5500,
        yearlyPrice: 55000,
        annualPrice: 55000,
        borderClass: 'border-amber-500 shadow-lg shadow-amber-500/10 ring-2 ring-amber-500/20',
        headerBg: 'bg-amber-600/10 text-amber-600 dark:text-amber-400',
        btnClass: 'bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-500 hover:to-yellow-500 text-slate-950 font-black shadow-md shadow-amber-600/30',
        maxProducts: 10000,
        dailyBills: 1200,
        maxUsers: 8,
        popular: true,
        features: [
          { text: 'Carton Unboxing & Fractional Base Stock', included: true },
          { text: 'Dual Wholesale & Retail Rate Toggles', included: true },
          { text: 'Previous Balance & Net Owed on Invoices', included: true },
          { text: 'Bilty #, Goods Transport & Gate Pass Tracker', included: true },
          { text: 'Delivery Route / Area Customer Filtering', included: true },
          { text: 'WhatsApp Digital Invoices with Running Balances', included: true },
        ],
      },
      {
        id: 'wholesale_enterprise',
        name: 'Mega FMCG & Multi-Depot Chain',
        urdu: 'میگا ایف ایم سی جی اور ملٹی ڈپو نیٹ ورک',
        tagline: 'Regional FMCG distributors, vehicle dispatch routes & multi-depot sync',
        badge: 'Enterprise Tier',
        monthlyPrice: 9500,
        yearlyPrice: 95000,
        annualPrice: 95000,
        borderClass: 'border-amber-600 shadow-xl shadow-amber-500/20',
        headerBg: 'bg-amber-600/10 text-amber-600 dark:text-amber-400',
        btnClass: 'bg-slate-900 hover:bg-slate-800 text-white dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100',
        maxProducts: 99999,
        dailyBills: 99999,
        maxUsers: 999,
        popular: false,
        features: [
          { text: 'Unlimited Products, SKUs & Master Catalog', included: true },
          { text: 'Regional Multi-Depot & Inter-Warehouse Transfers', included: true },
          { text: 'Order Booker & Van Sale Route Dispatch', included: true },
          { text: 'Credit Limits & Automated Khata Overdue Alerts', included: true },
          { text: 'Full Backup Export & Cloud Reporting', included: true },
          { text: 'Dedicated 24/7 Priority Support Hotline', included: true },
        ],
      },
    ],
  },
};

const normalizeBusinessType = (type) => {
  if (!type) return 'GENERAL_STORE';
  const upper = String(type).toUpperCase().trim();
  if (['SUPERMARKET', 'KIRYANA', 'GROCERY'].includes(upper)) {
    return 'GENERAL_STORE';
  }
  if (['RESTAURANT', 'CAFE', 'FOOD', 'RESTAURANT_CAFE'].includes(upper)) {
    return 'RESTAURANT_CAFE';
  }
  if (['PHARMACY', 'MEDICAL', 'CHEMIST', 'DRUGSTORE'].includes(upper)) {
    return 'PHARMACY';
  }
  if (['WHOLESALE', 'DISTRIBUTION', 'FMCG', 'BULK', 'B2B'].includes(upper)) {
    return 'WHOLESALE';
  }
  if (MODULE_PLANS_DATA[upper]) {
    return upper;
  }
  return 'GENERAL_STORE';
};

const getAllPlansList = () => {
  const seen = new Set();
  const list = [];
  Object.values(MODULE_PLANS_DATA).forEach((m) => {
    (m.plans || []).forEach((p) => {
      if (!seen.has(p.id)) {
        seen.add(p.id);
        list.push(p);
      }
    });
  });
  return list;
};

const getInitialPlanId = (industryKey) => {
  const normKey = normalizeBusinessType(industryKey);
  const plans = MODULE_PLANS_DATA[normKey]?.plans || MODULE_PLANS_DATA.GENERAL_STORE?.plans || [];
  return plans[1]?.id || plans[0]?.id || 'supermart_pro';
};

const getPlanPrice = (planId, cycle = 'monthly', industryKey = 'GENERAL_STORE') => {
  const all = getAllPlansList();
  const normKey = normalizeBusinessType(industryKey);
  const indPlans = MODULE_PLANS_DATA[normKey]?.plans || MODULE_PLANS_DATA.GENERAL_STORE?.plans || [];
  const planObj = all.find((p) => p.id === planId) || (indPlans ? indPlans[1] || indPlans[0] : null);
  if (!planObj) return cycle === 'yearly' ? 32000 : 3200;
  return cycle === 'yearly' ? (planObj.yearlyPrice ?? planObj.annualPrice) : planObj.monthlyPrice;
};

const CopyableAccountField = ({ label, value, mono = false, fieldKey, copiedKey, onCopy }) => {
  const isCopied = copiedKey === fieldKey;
  return (
    <div className="flex items-center justify-between gap-2 py-1 border-b border-slate-200/60 dark:border-slate-700/50 last:border-b-0 min-w-0">
      <div className="min-w-0 flex-1">
        <span className="text-[11px] text-slate-500 dark:text-slate-400 mr-1.5">{label}:</span>
        <span
          className={`text-xs text-slate-900 dark:text-white break-all ${
            mono ? 'font-mono font-bold' : 'font-bold'
          }`}
        >
          {value}
        </span>
      </div>
      <button
        type="button"
        onClick={() => onCopy(value, fieldKey)}
        aria-label={`Copy ${label} (${value})`}
        title={`Copy ${label}`}
        className={`flex-shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold border transition active:scale-95 ${
          isCopied
            ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700'
            : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
        }`}
      >
        {isCopied ? (
          <>
            <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
            <span>Copied</span>
          </>
        ) : (
          <>
            <Copy className="w-3 h-3" />
            <span>Copy</span>
          </>
        )}
      </button>
    </div>
  );
};

const BillingPage = () => {
  const { user, businessType: authBusinessType } = useAuth();
  const [billingData, setBillingData] = useState(null);
  const [paymentAccountsConfig, setPaymentAccountsConfig] = useState(() =>
    normalizePlatformSettings(readCachedPlatformSettings())
  );
  const [copiedFieldKey, setCopiedFieldKey] = useState('');
  const copyTimeoutRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isExportingBackup, setIsExportingBackup] = useState(false);

  const storeBusinessType = (
    billingData?.businessType ||
    authBusinessType ||
    user?.businessType ||
    localStorage.getItem('naveedpos_business_type') ||
    'GENERAL_STORE'
  ).toUpperCase().trim();

  const normalizedBusinessType = ['SUPERMARKET', 'KIRYANA'].includes(storeBusinessType)
    ? 'GENERAL_STORE'
    : storeBusinessType;

  // Active Industry Vertical Selector for Specialized Plans
  const [activeIndustryTab, setActiveIndustryTab] = useState(() => {
    return normalizedBusinessType;
  });

  // Selected Plan for License Renewal
  const [selectedPlanId, setSelectedPlanId] = useState(() => {
    return getInitialPlanId(normalizedBusinessType);
  });
  const [billingCycle, setBillingCycle] = useState('monthly'); // 'monthly' | 'yearly'

  // Payment Form State - dynamically initialised to the plan's exact price
  const [method, setMethod] = useState('JAZZCASH');
  const [amount, setAmount] = useState(() => {
    const initPlan = getInitialPlanId(normalizedBusinessType);
    return String(getPlanPrice(initPlan, 'monthly', normalizedBusinessType));
  });
  const [transactionId, setTransactionId] = useState('');
  const [receiptUrl, setReceiptUrl] = useState('');
  const [receiptFile, setReceiptFile] = useState(null);
  const [receiptPreview, setReceiptPreview] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [pasteNotice, setPasteNotice] = useState(false);
  const [lightboxImg, setLightboxImg] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef(null);

  // File and clipboard paste processing
  const processImageFile = useCallback((file) => {
    if (!file || !file.type.startsWith('image/')) {
      setErrorMsg('Please select a valid image file (PNG, JPG, WebP).');
      return;
    }
    setReceiptFile(file);
    const reader = new FileReader();
    reader.onload = (e) => {
      setReceiptPreview(e.target.result);
    };
    reader.readAsDataURL(file);
    setErrorMsg('');
  }, []);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      processImageFile(file);
    }
  };

  const clearReceipt = () => {
    setReceiptFile(null);
    setReceiptPreview('');
    setReceiptUrl('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Window-level Ctrl+V paste listener
  useEffect(() => {
    const handleWindowPaste = (e) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
          const file = items[i].getAsFile();
          if (file) {
            processImageFile(file);
            setPasteNotice(true);
            setTimeout(() => setPasteNotice(false), 3000);
            break;
          }
        }
      }
    };

    window.addEventListener('paste', handleWindowPaste);
    return () => window.removeEventListener('paste', handleWindowPaste);
  }, [processImageFile]);

  const handleCopyAccountField = useCallback(async (value, fieldKey) => {
    const ok = await copyToClipboard(value);
    if (!ok) return;
    setCopiedFieldKey(fieldKey);
    if (copyTimeoutRef.current) clearTimeout(copyTimeoutRef.current);
    copyTimeoutRef.current = setTimeout(() => {
      setCopiedFieldKey('');
    }, 2000);
  }, []);

  useEffect(() => {
    const handleSettingsSync = (e) => {
      if (e?.detail) {
        setPaymentAccountsConfig(normalizePlatformSettings(e.detail));
      }
    };
    const handleStorageSync = (e) => {
      if (e.key === PLATFORM_SETTINGS_STORAGE_KEY && e.newValue) {
        try {
          setPaymentAccountsConfig(normalizePlatformSettings(JSON.parse(e.newValue)));
        } catch {}
      }
    };
    window.addEventListener(PLATFORM_SETTINGS_EVENT, handleSettingsSync);
    window.addEventListener('storage', handleStorageSync);
    return () => {
      window.removeEventListener(PLATFORM_SETTINGS_EVENT, handleSettingsSync);
      window.removeEventListener('storage', handleStorageSync);
      if (copyTimeoutRef.current) clearTimeout(copyTimeoutRef.current);
    };
  }, []);

  const fetchBilling = useCallback(async () => {
    try {
      setLoading(true);
      const res = await tenantService.getMyBilling();
      if (res.data?.success) {
        const b = res.data.billing || {};
        setBillingData(b);
        if (b.paymentAccounts) {
          setPaymentAccountsConfig(normalizePlatformSettings(b.paymentAccounts));
        } else {
          tenantService
            .getPaymentAccounts()
            .then((accRes) => {
              if (accRes.data?.success && accRes.data?.paymentAccounts) {
                setPaymentAccountsConfig(normalizePlatformSettings(accRes.data.paymentAccounts));
              }
            })
            .catch(() => {});
        }
        const cleanBType = normalizeBusinessType(b.businessType);
        setActiveIndustryTab(cleanBType);
        if (!b.plan || b.plan === 'trial') {
          const initPlan = getInitialPlanId(cleanBType);
          setSelectedPlanId(initPlan);
          setAmount(String(getPlanPrice(initPlan, 'monthly', cleanBType)));
        } else {
          setSelectedPlanId(b.plan);
          setAmount(String(getPlanPrice(b.plan, 'monthly', cleanBType)));
        }
      }
    } catch (err) {
      console.warn('Failed to load store billing info, using resilient store context:', err);
      const activeBusinessType = localStorage.getItem('naveedpos_business_type') || 'GENERAL_STORE';
      const cleanBType = normalizeBusinessType(activeBusinessType);
      setActiveIndustryTab(cleanBType);
      const initPlan = getInitialPlanId(cleanBType);
      setSelectedPlanId(initPlan);
      setAmount(String(getPlanPrice(initPlan, 'monthly', cleanBType)));
      setBillingData({
        storeName: localStorage.getItem('naveedpos_tenant_name') || 'Retail Store',
        status: 'active',
        plan: 'standard',
        businessType: cleanBType,
        daysRemaining: 180,
        isExpired: false,
        payments: [],
        planLimits: {
          maxProducts: 1500,
          maxKhataCustomers: 999999,
          allowBarcodeGen: true,
          allowWhatsApp: true,
          allowDrawerReconciliation: true,
          allowFractionalUnits: true,
          allowBackupExport: true,
        },
        usage: {
          productsCount: 0,
          khataCustomersCount: 0,
        },
      });
      setErrorMsg('');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBilling();
  }, [fetchBilling]);

  // Synchronize plan selection and amount
  const handlePlanChange = (newPlanId, customIndustry = null) => {
    const indKey = customIndustry || activeIndustryTab;
    setSelectedPlanId(newPlanId);
    setAmount(String(getPlanPrice(newPlanId, billingCycle, indKey)));
  };

  const handleCycleChange = (newCycle) => {
    setBillingCycle(newCycle);
    setAmount(String(getPlanPrice(selectedPlanId, newCycle, activeIndustryTab)));
  };

  const handleDownloadBackup = async () => {
    try {
      setIsExportingBackup(true);
      setErrorMsg('');
      const res = await backupService.downloadBackup();
      const blob = new Blob([JSON.stringify(res.data, null, 2)], {
        type: 'application/json',
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute(
        'download',
        `naveedpos-${billingData?.slug || 'store'}-backup-${new Date().toISOString().slice(0, 10)}.json`
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      setSuccessMsg('Store database backup downloaded successfully.');
    } catch (err) {
      console.error('Backup download failed:', err);
      setErrorMsg(
        err.response?.data?.message ||
          'Backup download failed. Full store backup is available on Premium Supermart plan.'
      );
    } finally {
      setIsExportingBackup(false);
    }
  };

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!transactionId.trim()) {
      setErrorMsg('Please enter your Transaction Reference ID (TID).');
      return;
    }

    if (!amount || Number(amount) <= 0) {
      setErrorMsg('Please enter a valid payment amount.');
      return;
    }

    setIsSubmitting(true);

    try {
      const allPlans = getAllPlansList();
      const planObj = allPlans.find((p) => p.id === selectedPlanId);
      const planName = planObj ? planObj.name : selectedPlanId;

      const formData = new FormData();
      formData.append('amount', Number(amount));
      formData.append('billingCycle', billingCycle);
      formData.append('paymentMethod', method);
      formData.append('transactionId', transactionId.trim());
      formData.append('targetPlan', selectedPlanId);
      formData.append('planName', planName);

      if (receiptFile) {
        formData.append('file', receiptFile);
      } else if (receiptPreview && receiptPreview.startsWith('data:image')) {
        formData.append('receiptUrl', receiptPreview);
        formData.append('receiptImage', receiptPreview);
      } else if (receiptUrl.trim()) {
        formData.append('receiptUrl', receiptUrl.trim());
      }

      const res = await tenantService.submitPayment(formData);

      setSuccessMsg(
        res.data?.message ||
          'Payment proof submitted! Super Admin (Naveed) will verify and update your store limits.'
      );
      setTransactionId('');
      clearReceipt();
      fetchBilling();
    } catch (err) {
      console.error('Payment submission failed:', err);
      setErrorMsg(err.response?.data?.message || 'Failed to submit payment verification.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center p-8 bg-slate-50 dark:bg-slate-950">
        <div className="text-center animate-fade-in-scale">
          <div className="w-10 h-10 border-3 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-xs font-semibold text-slate-500">Loading store subscription & plan limits...</p>
        </div>
      </div>
    );
  }

  const {
    storeName = 'My Store',
    status = 'active',
    plan = 'trial',
    planLimits = {},
    usage = {},
    subscriptionExpiresAt,
    daysRemaining = 0,
    isExpired = false,
    payments = [],
  } = billingData || {};

  const expiryDate = subscriptionExpiresAt ? new Date(subscriptionExpiresAt) : null;
  const currentProducts = usage.productsCount || 0;
  const maxProducts = planLimits.maxProducts || 300;
  const isProductsUnlimited = maxProducts >= 999999;
  const productsPct = isProductsUnlimited
    ? 15
    : Math.min(100, Math.round((currentProducts / maxProducts) * 100));

  const currentKhata = usage.khataCustomersCount || 0;
  const maxKhata = planLimits.maxKhataCustomers || 50;
  const isKhataUnlimited = maxKhata >= 999999;
  const khataPct = isKhataUnlimited
    ? 20
    : Math.min(100, Math.round((currentKhata / maxKhata) * 100));

  const canDownloadBackup = planLimits.allowBackupExport ?? false;
  const officialAccounts = buildOfficialPaymentAccountCards(paymentAccountsConfig);

  return (
    <div className="flex-1 p-4 sm:p-6 overflow-y-auto overflow-x-hidden min-w-0 bg-slate-50 dark:bg-slate-950 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
              SaaS Billing & Subscriptions
            </span>
            <span className="text-xs text-slate-400">Store: {storeName}</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight mt-1 flex items-center gap-2">
            <CreditCard className="w-6 h-6 text-emerald-600" />
            <span>Store Subscription & Plan Limits</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Manage your NaveedPOS commercial retail license, track catalog quotas, and renew via Pakistani payment rails.
          </p>
        </div>

        {/* Full Store Backup Action */}
        <div>
          {canDownloadBackup ? (
            <button
              onClick={handleDownloadBackup}
              disabled={isExportingBackup}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 text-xs font-bold rounded-xl shadow-xs transition"
              title="Download entire catalog, orders, khata ledgers, and expenses as JSON snapshot"
            >
              <Download className="w-4 h-4 text-emerald-600" />
              <span>{isExportingBackup ? 'Preparing Backup...' : 'Download Full Shop Backup'}</span>
            </button>
          ) : (
            <div
              className="inline-flex items-center gap-2 px-3.5 py-2 bg-slate-100 dark:bg-slate-800/80 text-slate-400 dark:text-slate-500 rounded-xl text-xs font-medium cursor-not-allowed border border-slate-200 dark:border-slate-700"
              title="Full JSON backup download is unlocked on the Premium Supermart plan"
            >
              <Lock className="w-3.5 h-3.5 text-slate-400" />
              <span>Shop Backup (Premium Plan)</span>
            </div>
          )}
        </div>
      </div>

      {/* Messages */}
      {errorMsg && (
        <div className="p-3.5 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 rounded-2xl flex items-center text-xs text-red-700 dark:text-red-300">
          <AlertTriangle className="w-4 h-4 mr-2 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/50 rounded-2xl flex items-center text-xs text-emerald-800 dark:text-emerald-300">
          <CheckCircle2 className="w-4 h-4 mr-2 flex-shrink-0 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Active License Status Banner */}
      <div
        className={`p-6 rounded-3xl border shadow-xs transition ${
          isExpired
            ? 'bg-red-500/10 border-red-500/30'
            : status === 'trial'
            ? 'bg-gradient-to-r from-emerald-500/10 via-amber-500/10 to-indigo-500/10 border-emerald-500/30'
            : 'bg-emerald-500/10 border-emerald-500/30'
        }`}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2">
              <span
                className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider ${
                  isExpired
                    ? 'bg-red-100 text-red-700 dark:bg-red-900/60 dark:text-red-200'
                    : status === 'trial'
                    ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-200'
                    : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200'
                }`}
              >
                {isExpired ? 'License Expired' : status === 'trial' ? '14-Day Free Trial' : `${plan.toUpperCase()} Plan Active`}
              </span>
              <span className="text-xs font-semibold text-slate-500">
                Status: <strong className="uppercase">{status}</strong>
              </span>
            </div>

            <h2 className="text-2xl font-black text-slate-900 dark:text-white mt-2">
              {isExpired
                ? 'Your NaveedPOS Subscription Has Expired'
                : status === 'trial'
                ? `You Have ${daysRemaining} Days Remaining in Your Free Trial`
                : `${daysRemaining} Days of Licensed Access Remaining`}
            </h2>

            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <span>
                Valid until:{' '}
                <strong>
                  {expiryDate
                    ? expiryDate.toLocaleDateString('en-PK', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })
                    : 'Lifetime'}
                </strong>
              </span>
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-center px-4 py-3 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
              <span className="text-3xl font-black text-emerald-600 dark:text-emerald-400 block">
                {daysRemaining}
              </span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Days Left
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Plan Usage & Quotas Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Products Quota */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600">
                <Layers className="w-4 h-4" />
              </span>
              <div>
                <h3 className="text-xs font-bold text-slate-900 dark:text-white">Product Catalog Quota</h3>
                <p className="text-[11px] text-slate-400">Total products added to store inventory</p>
              </div>
            </div>
            <span className="text-xs font-black text-slate-900 dark:text-white">
              {currentProducts} / {isProductsUnlimited ? 'Unlimited' : maxProducts}
            </span>
          </div>

          <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                productsPct > 90 ? 'bg-rose-500' : productsPct > 70 ? 'bg-amber-500' : 'bg-indigo-600'
              }`}
              style={{ width: `${productsPct}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>{isProductsUnlimited ? 'Unlimited SKU Capacity' : `${maxProducts - currentProducts} slots available`}</span>
            <span>{isProductsUnlimited ? 'Premium' : `${productsPct}% used`}</span>
          </div>
        </div>

        {/* Khata Customers Quota */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600">
                <Users className="w-4 h-4" />
              </span>
              <div>
                <h3 className="text-xs font-bold text-slate-900 dark:text-white">Customer Khata Ledger Quota</h3>
                <p className="text-[11px] text-slate-400">Customer accounts with credit ledgers</p>
              </div>
            </div>
            <span className="text-xs font-black text-slate-900 dark:text-white">
              {currentKhata} / {isKhataUnlimited ? 'Unlimited' : maxKhata}
            </span>
          </div>

          <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                khataPct > 90 ? 'bg-rose-500' : khataPct > 70 ? 'bg-amber-500' : 'bg-emerald-600'
              }`}
              style={{ width: `${khataPct}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>{isKhataUnlimited ? 'Unlimited Customer Ledgers' : `${maxKhata - currentKhata} customer slots left`}</span>
            <span>{isKhataUnlimited ? 'Standard/Premium' : `${khataPct}% used`}</span>
          </div>
        </div>
      </div>

      {/* Industry Module Specific Plan Selector Tabs & Pricing Cards */}
      <div className="space-y-4">
        {/* Industry Module Tabs */}
        <div className="bg-slate-100 dark:bg-slate-800/80 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-700/80 flex overflow-x-auto no-scrollbar sm:flex-wrap gap-1.5 pb-2 sm:pb-1.5 max-w-full">
          {Object.values(MODULE_PLANS_DATA).map((mod) => {
            const isTabActive = activeIndustryTab === mod.id;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => {
                  setActiveIndustryTab(mod.id);
                  const firstProPlan = mod.plans[1] || mod.plans[0];
                  handlePlanChange(firstProPlan.id, mod.id);
                }}
                className={`px-3.5 py-2.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 active:scale-95 whitespace-nowrap min-h-[44px] flex-shrink-0 ${
                  isTabActive
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950 font-black shadow-sm ring-1 ring-emerald-500'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/50 dark:hover:bg-slate-700/50'
                }`}
              >
                <span className="text-sm">{mod.icon}</span>
                <span>{mod.title}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-emerald-600" />
                <span>{MODULE_PLANS_DATA[activeIndustryTab]?.title || 'Store Subscription Plans'}</span>
              </h3>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
                Industry Specific
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5 font-sans" dir="rtl">
              {MODULE_PLANS_DATA[activeIndustryTab]?.urdu}
            </p>
          </div>

          {/* Monthly / Yearly Toggle */}
          <div className="inline-flex p-1 bg-slate-200 dark:bg-slate-800 rounded-xl flex-shrink-0">
            <button
              onClick={() => handleCycleChange('monthly')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                billingCycle === 'monthly'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => handleCycleChange('yearly')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 ${
                billingCycle === 'yearly'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <span>Yearly</span>
              <span className="px-1.5 py-0.2 bg-amber-500 text-[9px] text-slate-950 font-black rounded-full">
                2 Mo Free
              </span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {(MODULE_PLANS_DATA[activeIndustryTab]?.plans || MODULE_PLANS_DATA.GENERAL_STORE?.plans || []).map((p) => {
            const isSelected = selectedPlanId === p.id;
            const price = billingCycle === 'yearly' ? (p.yearlyPrice ?? p.annualPrice ?? 0) : (p.monthlyPrice ?? 0);

            return (
              <div
                key={p.id}
                onClick={() => handlePlanChange(p.id)}
                className={`p-6 rounded-3xl border-2 bg-white dark:bg-slate-900 cursor-pointer transition-all relative flex flex-col justify-between ${
                  p.borderClass || 'border-slate-300 dark:border-slate-700'
                } ${isSelected ? 'ring-2 ring-emerald-500 ring-offset-2 dark:ring-offset-slate-950' : 'hover:border-slate-300 dark:hover:border-slate-700'}`}
              >
                {p.badge && (
                  <div className="absolute -top-3 right-6">
                    <span className="px-3 py-1 bg-gradient-to-r from-indigo-600 to-emerald-600 text-white text-[10px] font-black uppercase tracking-wider rounded-full shadow-md">
                      {p.badge}
                    </span>
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-black uppercase tracking-wider text-slate-500">
                      {p.name}
                    </span>
                    {isSelected && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-emerald-600 text-white rounded-full text-[10px] font-bold">
                        <CheckCircle2 className="w-3 h-3" /> Selected
                      </span>
                    )}
                  </div>
                  {p.urdu && (
                    <p className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 mb-2 font-sans" dir="rtl">
                      {p.urdu}
                    </p>
                  )}

                  <div className="flex items-baseline gap-1 my-2">
                    <span className="text-3xl font-black text-slate-900 dark:text-white">
                      {formatCurrency(price)}
                    </span>
                    <span className="text-xs font-semibold text-slate-400">
                      /{billingCycle === 'yearly' ? 'year' : 'month'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mb-5">{p.tagline}</p>

                  <div className="divide-y divide-slate-100 dark:divide-slate-800 border-t border-b border-slate-100 dark:border-slate-800 py-3 space-y-2 mb-4">
                    {(p.features || []).map((f, i) => (
                      <div key={i} className="flex items-start gap-2.5 pt-2 text-xs">
                        {f.included ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                        ) : (
                          <div className="w-4 h-4 rounded-full border border-slate-300 dark:border-slate-700 flex items-center justify-center flex-shrink-0 mt-0.5 text-[9px] text-slate-400">
                            ✕
                          </div>
                        )}
                        <span
                          className={
                            f.included
                              ? 'text-slate-700 dark:text-slate-200 font-medium'
                              : 'text-slate-400 dark:text-slate-600 line-through'
                          }
                        >
                          {f.text}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 ${
                    isSelected
                      ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                  }`}
                >
                  <span>{isSelected ? 'Selected for Payment' : 'Choose This Plan'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Official Pakistani Payment Accounts */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xs overflow-x-hidden min-w-0">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
          <Building2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400 flex-shrink-0" />
          <span>Official Payment Accounts (Transfer / JazzCash / EasyPaisa)</span>
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
          Copy any account title, number, or IBAN below to transfer your subscription fee, then enter your Transaction ID (TID) to submit proof:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {officialAccounts.map((acc) => {
            const isBank = acc.kind === 'bank' || acc.channelType === 'BANK_TRANSFER';
            const isJazz = acc.kind === 'jazzcash' || acc.channelType === 'JAZZCASH';
            const isEasy = acc.kind === 'easypaisa' || acc.channelType === 'EASYPAISA';
            const IconComp = isBank ? Building2 : isJazz || isEasy ? Smartphone : Wallet;
            const iconColor = isBank
              ? 'text-indigo-600 dark:text-indigo-400'
              : isJazz
              ? 'text-red-600 dark:text-red-400'
              : isEasy
              ? 'text-emerald-600 dark:text-emerald-400'
              : 'text-amber-600 dark:text-amber-400';

            return (
              <div
                key={acc.id}
                className="p-3.5 sm:p-4 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 rounded-xl space-y-1.5 min-w-0 flex flex-col justify-between"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex items-center space-x-1.5 text-xs font-bold text-slate-900 dark:text-white pb-1">
                    <IconComp className={`w-4 h-4 flex-shrink-0 ${iconColor}`} />
                    <span className="truncate">{acc.name}</span>
                  </div>

                  {acc.title && (
                    <CopyableAccountField
                      label="Title"
                      value={acc.title}
                      fieldKey={`${acc.id}_title`}
                      copiedKey={copiedFieldKey}
                      onCopy={handleCopyAccountField}
                    />
                  )}

                  {acc.accountNumber && (
                    <CopyableAccountField
                      label={isBank ? 'A/C' : 'Account'}
                      value={acc.accountNumber}
                      mono
                      fieldKey={`${acc.id}_account`}
                      copiedKey={copiedFieldKey}
                      onCopy={handleCopyAccountField}
                    />
                  )}

                  {acc.iban && (
                    <CopyableAccountField
                      label="IBAN"
                      value={acc.iban}
                      mono
                      fieldKey={`${acc.id}_iban`}
                      copiedKey={copiedFieldKey}
                      onCopy={handleCopyAccountField}
                    />
                  )}

                  {!acc.title && !acc.accountNumber && !acc.iban && (
                    <p className="text-[11px] text-slate-400 dark:text-slate-500 italic py-1">
                      Configure account details in Platform Settings.
                    </p>
                  )}
                </div>

                {acc.subtitle && (
                  <div className="text-[10px] text-slate-400 dark:text-slate-500 pt-1">
                    {acc.subtitle}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Payment Verification Submission Form */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-2 flex items-center gap-1.5">
          <Send className="w-4 h-4 text-emerald-600" />
          <span>Submit Payment Verification Proof for Approval</span>
        </h3>
        <p className="text-xs text-slate-500 mb-4">
          Once you have sent the payment via Bank / JazzCash / EasyPaisa, enter your transaction reference below:
        </p>

        <form onSubmit={handlePaymentSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  Selected Plan
                </label>
                <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                  {MODULE_PLANS_DATA[activeIndustryTab]?.title?.split(' ')[0] || 'Store'} Plans
                </span>
              </div>
              <select
                value={selectedPlanId}
                onChange={(e) => handlePlanChange(e.target.value, activeIndustryTab)}
                className="w-full px-3 py-2.5 text-base sm:text-xs min-h-[44px] sm:min-h-[38px] bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl outline-none font-bold text-slate-900 dark:text-white cursor-pointer"
              >
                {(MODULE_PLANS_DATA[activeIndustryTab]?.plans || MODULE_PLANS_DATA.GENERAL_STORE?.plans || []).map((p) => {
                  const pPrice = billingCycle === 'yearly' ? (p.yearlyPrice ?? p.annualPrice ?? 0) : (p.monthlyPrice ?? 0);
                  return (
                    <option key={p.id} value={p.id}>
                      {p.name} (Rs. {Number(pPrice ?? 0).toLocaleString('en-PK')}/{billingCycle === 'yearly' ? 'year' : 'month'})
                    </option>
                  );
                })}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Payment Method Used *
              </label>
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value)}
                className="w-full px-3 py-2.5 text-base sm:text-xs min-h-[44px] sm:min-h-[38px] bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl outline-none text-slate-900 dark:text-white"
              >
                <option value="JAZZCASH">
                  {paymentAccountsConfig.jazzCashName || 'JazzCash'}
                  {paymentAccountsConfig.jazzCashNumber ? ` (${paymentAccountsConfig.jazzCashNumber})` : ''}
                </option>
                <option value="EASYPAISA">
                  {paymentAccountsConfig.easyPaisaName || 'EasyPaisa'}
                  {paymentAccountsConfig.easyPaisaNumber ? ` (${paymentAccountsConfig.easyPaisaNumber})` : ''}
                </option>
                <option value="BANK_TRANSFER">
                  {paymentAccountsConfig.bankName || 'Bank Transfer'}
                  {paymentAccountsConfig.bankAccountNumber || paymentAccountsConfig.bankIban
                    ? ` (${paymentAccountsConfig.bankAccountNumber || paymentAccountsConfig.bankIban})`
                    : ''}
                </option>
                {(paymentAccountsConfig.additionalAccounts || []).some((a) => a.channelType === 'NAYAPAY') && (
                  <option value="NAYAPAY">NayaPay Wallet</option>
                )}
                {(paymentAccountsConfig.additionalAccounts || []).some((a) => a.channelType === 'SADAPAY') && (
                  <option value="SADAPAY">SadaPay Wallet</option>
                )}
                <option value="CARD">Debit / Credit Card</option>
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  Amount Paid (PKR) *
                </label>
                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">
                  Auto-synced
                </span>
              </div>
              <input
                type="number"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-3 py-2.5 text-base sm:text-xs min-h-[44px] sm:min-h-[38px] bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl outline-none font-bold text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Transaction ID (TID) *
              </label>
              <input
                type="text"
                required
                value={transactionId}
                onChange={(e) => setTransactionId(e.target.value)}
                placeholder="e.g. TID 987654321 or Bank Ref"
                className="w-full px-3 py-2.5 text-base sm:text-xs min-h-[44px] sm:min-h-[38px] bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl outline-none font-mono text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500"
              />
            </div>
          </div>

          {/* Screenshot / Proof Area */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                Receipt Screenshot / Proof of Transfer
              </label>
              <span className="text-[10px] text-slate-400">
                File Upload, Clipboard Paste (Ctrl+V), or URL
              </span>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />

            {pasteNotice && (
              <div className="p-2 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-1.5 animate-fade-in">
                <Check className="w-3.5 h-3.5 text-emerald-500" />
                <span>Image screenshot pasted directly from your clipboard!</span>
              </div>
            )}

            {receiptPreview ? (
              <div className="p-3.5 bg-emerald-50/50 dark:bg-emerald-950/20 border-2 border-dashed border-emerald-500/50 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center space-x-3">
                  <div
                    className="relative group cursor-pointer"
                    onClick={() => setLightboxImg(receiptPreview)}
                    title="Click to view full size"
                  >
                    <img
                      src={receiptPreview}
                      alt="Receipt preview"
                      className="w-16 h-16 object-cover rounded-xl border border-emerald-300 dark:border-emerald-700 shadow-sm"
                    />
                    <div className="absolute inset-0 bg-black/40 rounded-xl opacity-0 group-hover:opacity-100 flex items-center justify-center transition text-white">
                      <Eye className="w-4 h-4" />
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        {receiptFile ? receiptFile.name : 'Screenshot Ready'}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 uppercase">
                        ✓ Ready to Verify
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Image proof attached. Super Admin (Naveed) will inspect this slip to verify payment.
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
                  <button
                    type="button"
                    onClick={() => setLightboxImg(receiptPreview)}
                    className="px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-700 transition flex items-center gap-1"
                  >
                    <Eye className="w-3.5 h-3.5 text-slate-500" />
                    <span>Preview</span>
                  </button>
                  <button
                    type="button"
                    onClick={clearReceipt}
                    className="px-3 py-1.5 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/40 text-red-600 dark:text-red-400 rounded-xl text-xs font-bold hover:bg-red-100 dark:hover:bg-red-900/60 transition flex items-center gap-1"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Remove</span>
                  </button>
                </div>
              </div>
            ) : (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  const file = e.dataTransfer.files?.[0];
                  if (file) processImageFile(file);
                }}
                className={`p-4 border-2 border-dashed rounded-2xl transition text-center flex flex-col items-center justify-center gap-2 ${
                  isDragging
                    ? 'border-emerald-500 bg-emerald-500/10'
                    : 'border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40 hover:border-emerald-500/50'
                }`}
              >
                <div className="flex items-center justify-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-1.5"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Choose Image File</span>
                  </button>
                  <span className="text-xs text-slate-400">or</span>
                  <span className="px-2.5 py-1 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-[11px] font-mono font-bold rounded-lg flex items-center gap-1">
                    <ImageIcon className="w-3 h-3 text-emerald-500" />
                    <span>Paste Screenshot (Ctrl + V)</span>
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Upload JazzCash / EasyPaisa / Bank transfer screenshot (PNG, JPG, WebP)
                </p>

                <div className="w-full max-w-md pt-2 border-t border-slate-200 dark:border-slate-700/60 flex items-center gap-2">
                  <LinkIcon className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                  <input
                    type="text"
                    value={receiptUrl}
                    onChange={(e) => setReceiptUrl(e.target.value)}
                    placeholder="Or enter direct image URL / link (optional)"
                    className="flex-1 px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full sm:w-auto px-6 py-3 sm:py-2.5 min-h-[44px] justify-center bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm sm:text-xs rounded-xl shadow-md shadow-emerald-600/20 transition flex items-center space-x-2 disabled:opacity-50"
            >
              {isSubmitting ? (
                <span>Submitting Verification...</span>
              ) : (
                <>
                  <span>Submit Payment Verification</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Payment History Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
            <FileText className="w-4 h-4 text-slate-500" />
            <span>Payment Submissions History</span>
          </h3>
        </div>

        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-[11px] uppercase tracking-wider text-slate-500 font-bold">
              <tr>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Plan / Cycle</th>
                <th className="py-3 px-4">Method</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Transaction ID</th>
                <th className="py-3 px-4">Proof</th>
                <th className="py-3 px-4">Verification Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {(!payments || payments.length === 0) ? (
                <tr>
                  <td colSpan="7" className="py-8 text-center text-slate-400">
                    No payment submissions yet. Transfer and submit your TID above to extend your license.
                  </td>
                </tr>
              ) : (
                (payments || []).map((p) => {
                  const proofImage = p.receiptImageUrl || p.receiptUrl;
                  return (
                    <tr key={p._id} className="hover:bg-slate-50/80 dark:hover:bg-slate-850/60 transition">
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {new Date(p.createdAt).toLocaleDateString('en-PK', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-800 dark:text-slate-200">
                          {p.planName || p.plan || 'Standard'}
                        </div>
                        <div className="text-[10px] uppercase font-semibold text-slate-400">
                          {p.billingCycle || 'monthly'}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-400 font-medium whitespace-nowrap">
                        {p.paymentMethod}
                      </td>
                      <td className="py-3 px-4 font-bold text-slate-900 dark:text-white whitespace-nowrap">
                        {formatCurrency(p.amount)}
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                        {p.transactionId}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {proofImage ? (
                          <button
                            type="button"
                            onClick={() => setLightboxImg(proofImage)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-50 dark:bg-emerald-950/50 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700/60 rounded-lg text-[10px] font-bold transition shadow-2xs"
                          >
                            <ImageIcon className="w-3 h-3 text-emerald-600" />
                            <span>View Slip</span>
                          </button>
                        ) : (
                          <span className="text-[10px] text-slate-400 italic">TID Only</span>
                        )}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            p.status === 'approved'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                              : p.status === 'rejected'
                              ? 'bg-red-100 text-red-800 dark:bg-red-950/50 dark:text-red-300'
                              : 'bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300'
                          }`}
                        >
                          {p.status === 'pending' ? '⏳ Under Review' : p.status}
                        </span>
                        {p.rejectionReason && (
                          <div className="text-[10px] text-red-500 mt-0.5">{p.rejectionReason}</div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Lightbox Modal for Full Receipt View */}
      {lightboxImg && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setLightboxImg(null)}
        >
          <div
            className="relative max-w-3xl max-h-[90vh] bg-slate-900 rounded-2xl overflow-hidden border border-slate-700 shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 bg-slate-950">
              <span className="text-xs font-bold text-white flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-400" /> Payment Receipt Proof
              </span>
              <button
                type="button"
                onClick={() => setLightboxImg(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-3 overflow-auto flex items-center justify-center bg-black/50">
              <img
                src={lightboxImg}
                alt="Payment Receipt Slip"
                className="max-h-[75vh] w-auto object-contain rounded-lg shadow-lg"
              />
            </div>
            <div className="p-3 bg-slate-950 border-t border-slate-800 flex justify-end gap-2">
              <a
                href={lightboxImg}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs rounded-xl border border-slate-700 transition"
              >
                Open Full Size
              </a>
              <button
                type="button"
                onClick={() => setLightboxImg(null)}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BillingPage;
