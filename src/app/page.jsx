'use client';

import { useState, useEffect, useRef } from 'react';
import { Link } from '@/navigation';
import Image from 'next/image';
import HeaderHome from '@/components/header-home';
import Footer from '@/components/footer';
import PreferredItemDisplay from '@/components/PreferredItemDisplay';
import RouletteModal from '@/components/RouletteModal';
import { motion } from 'framer-motion';
import './fonts.css';
import { useAuth } from '@/context/AuthContext';
import { useTranslations } from 'next-intl';
import { optimizedImageUrl } from '@/lib/imageUrl';
import ChristmasBanner from '@/components/christmas/ChristmasBanner';
import Snowfall from '@/components/christmas/Snowfall';
import { isChristmasSeason } from '@/lib/christmas';
import { formatEuros } from '@/lib/shippingThresholds';
import {
  Leaf,
  Ban,
  CandyOff,
  Award,
  Sparkle,
  MapPinHouse,
  Factory,
  Truck,
  ShieldCheck,
  Headset,
  Banana,
  Handshake,
} from 'lucide-react';

// --- Variantes d'animation ---
const fadeInUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { 
    opacity: 1, 
    y: 0, 
    transition: { type: "spring", stiffness: 50, damping: 20 } 
  }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.2
    }
  }
};

const popIn = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: { 
    opacity: 1, 
    scale: 1,
    transition: { type: "spring", stiffness: 100, damping: 10 }
  }
};

const homeTickerItems = (t) => [
{ label: t('ticker.ultraCrunchy'), icon: Sparkle },
{ label: t('ticker.naturalFruits'), icon: Banana },
{ label: t('ticker.noSugar'), icon: CandyOff },
{ label: t('ticker.organic'), iconSrc: '/assets/images/certipack.png', iconAlt: t('ticker.organic') },
{ label: t('ticker.protected'), icon: Factory },
{ label: t('ticker.expressDelivery'), icon: Truck },
{ label: t('ticker.securePayment'), icon: ShieldCheck },
{ label: t('ticker.premiumSupport'), icon: Headset }
];

/** First-purchase offer shown right under the hero once a "Pack Découverte" exists in the admin. */
function DiscoveryPackBanner({ pack, relayFreeShipping, t }) {
  const christmas = isChristmasSeason();
  return (
    <section className="bg-[#FCE7F2] py-10 sm:py-14">
      <div className="container mx-auto px-6">
        {christmas && (
          <div aria-hidden="true" className="mx-auto mb-3 flex max-w-5xl justify-center gap-3 sm:gap-5">
            {Array.from({ length: 14 }, (_, i) => (
              <span
                key={i}
                className="h-3 w-3 rounded-full motion-safe:animate-pulse"
                style={{
                  backgroundColor: ['#E10C69', '#B3C800', '#F5B700', '#3BA7E8'][i % 4],
                  boxShadow: '0 0 8px currentColor',
                  color: ['#E10C69', '#B3C800', '#F5B700', '#3BA7E8'][i % 4],
                  animationDelay: `${(i % 4) * 0.4}s`,
                }}
              />
            ))}
          </div>
        )}
        <div className="mx-auto max-w-5xl bg-white rounded-[2rem] shadow-lg overflow-hidden grid md:grid-cols-2">
          <div className="relative aspect-square bg-[#F2F8EE]">
            {pack.image ? (
              <img
                src={optimizedImageUrl(pack.image, 800)}
                alt={pack.name}
                className="absolute inset-0 w-full h-full object-cover"
                loading="lazy"
              />
            ) : null}
          </div>
          <div className="p-8 sm:p-10 flex flex-col justify-center">
            <p className="text-xs font-black uppercase tracking-[0.2em] text-[#E10C69] mb-3">
              {christmas ? t('discovery.christmasKicker') : t('discovery.kicker')}
            </p>
            <h2 className="text-3xl sm:text-4xl font-black text-[#556822] uppercase tracking-tighter mb-4" style={{ fontFamily: 'Agrandir, sans-serif' }}>
              {pack.name}
            </h2>
            {pack.description ? (
              <p className="text-gray-600 font-medium mb-5 line-clamp-3">{pack.description}</p>
            ) : null}
            <div className="flex flex-wrap items-center gap-3 mb-6">
              {pack.price ? (
                <span className="text-2xl font-black text-[#E10C69]">{formatEuros(pack.price)}</span>
              ) : pack.discountPercentage > 0 ? (
                <span className="rounded-full bg-[#E10C69] px-3 py-1 text-sm font-black text-white">
                  -{pack.discountPercentage} %
                </span>
              ) : null}
              <span className="text-sm font-bold text-[#556822]">
                🚚 {pack.freeShipping
                  ? t('discovery.freeShippingIncluded')
                  : t('discovery.freeShipping', { amount: formatEuros(relayFreeShipping) })}
              </span>
            </div>
            <Link
              href={`/shop/packages/${pack.id}`}
              className="self-start rounded-full bg-[#E10C69] px-8 py-4 font-black uppercase tracking-widest text-white text-sm shadow-lg shadow-[#E10C69]/30"
            >
              {t('discovery.cta')}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Home({ discoveryPack = null, relayFreeShipping = 25 }) {
  const { user } = useAuth();
  const t = useTranslations('Home');
  const [isRouletteOpen, setIsRouletteOpen] = useState(false);
  const [isRouletteEnabled, setIsRouletteEnabled] = useState(false);
  const hasAutoOpenedRoulette = useRef(false);
  const userEmail = user?.email || '';

  const hasUserAlreadySpunBackend = async () => {
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
      const params = new URLSearchParams();
      if (userEmail) {
        params.set('email', userEmail);
      }

      const token = typeof window !== 'undefined' ? window.localStorage.getItem('token') : null;
      const response = await fetch(`${API_URL}/roulette/status?${params.toString()}`, {
        method: 'GET',
        credentials: 'include',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      const data = await response.json();
      if (!response.ok || !data?.success) {
        return false;
      }

      if (process.env.NODE_ENV === 'development') {
        console.log('[Roulette] backend status:', data.data);
      }

      return Boolean(data.data?.hasSpun);
    } catch (err) {
      if (process.env.NODE_ENV === 'development') {
        console.error('[Roulette] backend status check failed:', err);
      }
      return false;
    }
  };

  // Fetch settings from backend to check if roulette is enabled
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
        const response = await fetch(`${API_URL}/settings`);
        if (response.ok) {
          const data = await response.json();
          if (data.success && data.data) {
            setIsRouletteEnabled(data.data.features?.rouletteEnabled ?? false);
          } else {
            setIsRouletteEnabled(false);
          }
        } else {
          setIsRouletteEnabled(false);
        }
      } catch (error) {
        console.error('Error reading settings:', error);
        setIsRouletteEnabled(false);
      }
    };
    
    fetchSettings();
  }, []);

  useEffect(() => {
    if (!isRouletteEnabled || hasAutoOpenedRoulette.current) return;

    // Check if user has already spun (async operation)
    const checkAndOpenRoulette = async () => {
      const alreadySpun = await hasUserAlreadySpunBackend();

      if (process.env.NODE_ENV === 'development') {
        console.log('[Roulette] final decision:', {
          alreadySpun,
          willShowRoulette: !alreadySpun,
        });
      }

      if (!alreadySpun) {
        hasAutoOpenedRoulette.current = true;
        setIsRouletteOpen(true);
      }
    };

    checkAndOpenRoulette();
  }, [isRouletteEnabled, userEmail]);

  return (
    <div className="min-h-screen bg-[#F5F3ED] selection:bg-[#E10C69] selection:text-white overflow-x-hidden pt-20">
      <HeaderHome />
      <ChristmasBanner />
      <Snowfall />

      {/* Hero Section */}
      <main>
      <section className="pt-12 pb-20 lg:py-24 relative overflow-hidden">
        {/* LCP image: next/image serves AVIF/WebP at the right width instead of the 2 MB PNG. */}
        <Image
          src="/assets/images/pack2.png"
          alt={t('hero.imageAlt')}
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-black/30"></div>
        <div className="container mx-auto px-6 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            
            {/* Text Content */}
            <motion.div 
              initial="hidden"
              animate="visible"
              variants={staggerContainer}
              className="text-center lg:text-left"
            >
              {/* Not animated: an opacity-0 H1 delays LCP until hydration. */}
              <h1
                className="mb-6 text-4xl md:text-5xl lg:text-6xl font-black text-white leading-[1.1] tracking-tighter uppercase drop-shadow-lg"
                style={{ fontFamily: 'Agrandir, sans-serif' }}
              >
                <span className="block mb-4 text-base md:text-lg lg:text-xl tracking-[0.12em] text-white/90" style={{ fontFamily: 'Maison Neue, sans-serif' }}>
                  {t('hero.kicker')}
                </span>
                {t('hero.titleLine1')}<br />
                {t('hero.titleLine2')} <br/><span className="text-[#E10C69]" style={{ fontFamily: 'Agrandir, sans-serif' }}>{t('hero.brand')}</span>
              </h1>
              
              <motion.p 
                variants={fadeInUp}
                className="mb-8 lg:mb-10 text-lg lg:text-xl text-white/90 font-bold italic drop-shadow-md"
                style={{ fontFamily: 'Maison Neue, sans-serif' }}
              >
                {t('hero.subtitle')}
              </motion.p>

              <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row justify-center lg:justify-start gap-4">
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Link
                    href="/shop"
                    className="block rounded-full bg-[#E10C69] px-8 lg:px-10 py-4 text-center font-black uppercase tracking-widest text-white shadow-lg shadow-[#E10C69]/30 transition-all text-sm lg:text-base"
                  >
                    {t('hero.ctaDiscover')}
                  </Link>
                </motion.div>
                {/* Second CTA pushes the first purchase when a discovery pack exists, sign-up otherwise. */}
                {discoveryPack ? (
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Link
                      href={`/shop/packages/${discoveryPack.id}`}
                      className="block rounded-full border-2 bg-white/10 border-white px-8 lg:px-10 py-4 text-center font-black uppercase tracking-widest text-white hover:bg-white hover:text-[#E10C69] transition-all text-sm lg:text-base"
                    >
                      {t('hero.ctaDiscoveryPack')}
                    </Link>
                  </motion.div>
                ) : !user && (
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Link
                      href="/auth/register"
                      className="block rounded-full border-2 bg-white/10 border-white px-8 lg:px-10 py-4 text-center font-black uppercase tracking-widest text-white hover:bg-white hover:text-[#E10C69] transition-all text-sm lg:text-base"
                    >
                      {t('hero.ctaJoin')}
                    </Link>
                  </motion.div>
                )}
              </motion.div>
            </motion.div>

          </div>
        </div>
      </section>

      {discoveryPack && <DiscoveryPackBanner pack={discoveryPack} relayFreeShipping={relayFreeShipping} t={t} />}

      <section className="bg-white border-y border-black/10 py-6 sm:py-7">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="home-ticker overflow-hidden" role="region" aria-label="Crunchy Vita highlights">
            <div className="home-ticker-track flex w-max items-center">
              {[...homeTickerItems(t), ...homeTickerItems(t)].map((item, index) => (
                <div key={`${item.label}-${index}`} className="flex shrink-0 items-center px-6 sm:px-8">
                  <div className="flex flex-col items-center gap-2">
                    <div className="flex h-6 w-6 items-center justify-center">
                      {item.iconSrc ? (
                        <Image
                          src={item.iconSrc}
                          alt={item.iconAlt || item.label}
                          width={24}
                          height={24}
                          className="h-6 w-6 shrink-0 object-contain"
                        />
                      ) : (
                        <item.icon size={18} className="shrink-0 text-gray-500" aria-hidden="true" />
                      )}
                    </div>
                    <span
                      className="whitespace-nowrap text-[11px] sm:text-[12px] font-black uppercase tracking-[0.16em] text-[#556822]"
                      style={{ fontFamily: 'Maison Neue, sans-serif' }}
                    >
                      {item.label}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Section */}
      <section className="py-20 lg:py-28 bg-[#F5F3ED]">
        <div className="container mx-auto px-6">
          
          {/* Header de section */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="mb-4 text-4xl md:text-5xl font-black text-[#556822] uppercase tracking-tighter" style={{ fontFamily: 'Agrandir, sans-serif' }}>
              {t('why.title')}
            </h2>
            <motion.div 
              initial={{ width: 0 }}
              whileInView={{ width: 100 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3, duration: 0.5 }}
              className="h-2 bg-[#EF8EB8] mx-auto rounded-full" 
            />
          </motion.div>

          {/* Grille de cartes */}
          <motion.div 
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8"
          >
            {[
              { icon: <Leaf size={32} />, title: t('why.cards.card1.title'), desc: t('why.cards.card1.desc') },
              { icon: <Award size={32} />, title: t('why.cards.card2.title'), desc: t('why.cards.card2.desc') },
              { icon: <Sparkle size={32} />, title: t('why.cards.card3.title'), desc: t('why.cards.card3.desc') },
              { icon: <MapPinHouse size={32} />, title: t('why.cards.card4.title'), desc: t('why.cards.card4.desc') }
            ].map((item, index) => (
              <motion.div 
                key={index}
                variants={popIn}
                whileHover={{ y: -10 }}
                className="bg-white rounded-[2.5rem] p-10 text-center shadow-[0_10px_30px_rgba(85,104,34,0.08)] border-b-8 border-[#556822]/10 hover:border-[#E10C69] transition-all duration-300 group"
              >
                {/* Icône avec fond rose au survol */}
                <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#556822]/5 text-[#556822] group-hover:bg-[#E10C69] group-hover:text-white transition-colors duration-300">
                  {item.icon}
                </div>
                
                <h3 className="mb-3 text-lg font-black text-[#556822] uppercase group-hover:text-[#E10C69] transition-colors" style={{ fontFamily: 'Maison Neue, sans-serif' }}>
                  {item.title}
                </h3>
                
                <p className="text-gray-500 text-sm font-semibold leading-relaxed">
                  {item.desc}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* nos fruits  lyophilisés */}
      <section id="produits" className="py-6 lg:py-24 bg-[#F5F3ED]/30 scroll-mt-24">
        <div className="container mx-auto px-6">
          <motion.h2 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl md:text-4xl lg:text-5xl text-center font-black text-[#556822] uppercase mb-12  tracking-tighter"
            style={{ fontFamily: 'Agrandir, sans-serif' }}
          >
            {t('products.title')}
          </motion.h2>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {[
              { desc: t('products.cards.card1'), image: "/assets/images/bowl3.png" },
              { desc: t('products.cards.card2'), image: "/assets/images/snack2.png" },
              { desc: t('products.cards.card3'), image: "/assets/images/test.png" },
              { desc: t('products.cards.card4'), image: "/assets/images/kids3.png" }
            ].map((item, index) => (
              <motion.div 
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="group relative h-87.5 lg:h-112.5 rounded-[2.5rem] lg:rounded-[3.5rem] overflow-hidden border-4 border-white shadow-lg"
              >
                <Image src={item.image} alt={item.desc} fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-110" />
                <Link href="/fruits-lyophilises-bio" className="absolute inset-0 z-10" aria-label={`${t('products.title')} : ${item.desc}`} />
                <div className="absolute inset-0 bg-linear-to-t from-[#556822]/90 via-transparent to-transparent opacity-70" />
                <div className="absolute bottom-0 p-6 lg:p-8 w-full">
                  <p className="text-white font-black uppercase italic text-lg lg:text-xl leading-tight" style={{ fontFamily: 'Maison Neue, sans-serif' }}>
                    {item.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Customer Preference */}

      <PreferredItemDisplay />

      {/* Commitments */}
      <section id="engagements" className="py-4 lg:py-32 bg-[#F5F3ED] relative overflow-hidden scroll-mt-24">
        {/* Motif de fond subtil */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none "></div>

        <div className="container mx-auto px-6 relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="max-w-2xl"
            >
              <h2 className="text-4xl md:text-6xl font-black text-[#556822] uppercase tracking-tighter leading-none" style={{ fontFamily: 'Agrandir, sans-serif' }}>
                {t('commitments.title')} </h2>
            </motion.div>
           
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12 ">
            {[
              { 
                icon: <Ban size={40} />, 
                title: t('commitments.cards.card1.title'), 
                desc: t('commitments.cards.card1.desc'),
                color: "bg-[#EF8EB8]" 
              },
              { 
                icon: <CandyOff size={40} />, 
                title: t('commitments.cards.card2.title'), 
                desc: t('commitments.cards.card2.desc'),
                color: "bg-[#EF8EB8]" 
              },
              { 
                icon: <Leaf size={40} />, 
                title: t('commitments.cards.card3.title'), 
                desc: t('commitments.cards.card3.desc'),
                color: "bg-[#EF8EB8]" 
              },
              {
                icon: <Handshake size={40} />,
                title: t('commitments.cards.card4.title'),
                desc: t('commitments.cards.card4.desc'),
                color: "bg-[#EF8EB8]"
              }
            ].map((item, index) => (
              <motion.div 
                key={index}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.2, type: "spring", stiffness: 60 }}
                whileHover={{ y: -15 }}
                className="relative  bg-white p-10 lg:p-12 rounded-[3rem] shadow-[20px_20px_0px_0px_rgba(85,104,34,0.05)] hover:shadow-[20px_20px_0px_0px_rgba(225,12,105,0.1)] transition-all duration-500 group"
              >
          

                <motion.div 
                  className={`w-20 h-20 ${item.color}  text-white rounded-full flex items-center justify-center mb-8 shadow-lg group-hover:scale-110 group-hover:rotate-6  transition-transform duration-300`}
                >
                  {item.icon}
                </motion.div>

                <h3 className="mb-3 text-lg lg:text-2xl font-black text-[#556822] uppercase tracking-tight group-hover:text-[#E10C69] transition-colors" style={{ fontFamily: 'Maison Neue, sans-serif' }}>
                  {item.title}
                </h3>
                
                <p className="text-gray-600 text-sm lg:text-base leading-relaxed font-medium" style={{ fontFamily: 'Maison Neue, sans-serif' }}>
                  {item.desc}
                </p>

                
              </motion.div>
            ))}
          </div>
        </div>
      </section>
      </main>

      <Footer />
      
      {/* Roulette Modal - Open automatically on page load when enabled */}
      {isRouletteEnabled && (
        <RouletteModal
          isOpen={isRouletteOpen}
          onClose={() => setIsRouletteOpen(false)}
          userEmail={userEmail}
        />
      )}
    </div>
  );
}
