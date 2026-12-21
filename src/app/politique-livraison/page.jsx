'use client';

import HeaderAndBreadcrumbs from '@/components/HeaderAndBreadcrumbs';
import Footer from '@/components/footer';
import { Truck } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { formatEuros, getFranceShippingThresholds } from '@/lib/shippingThresholds';
import '../fonts.css';

export default function PolitiqueLivraison({ thresholds = getFranceShippingThresholds(null) }) {
  const t = useTranslations('ShippingPolicy');
  const amounts = { relay: formatEuros(thresholds.relayFree), home: formatEuros(thresholds.homeFree) };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <HeaderAndBreadcrumbs />
      
      {/* Main Content */}
      <main className="flex-1 max-w-4xl mx-auto px-6 lg:px-8 py-16 w-full">
        <h1 className="text-5xl font-bold text-slate-900 mb-16 font-[agrandir]">{t('title')}</h1>

        {/* Préparation et expédition */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-slate-900 mb-4 font-[agrandir]">{t('preparation.title')}</h2>
          <p className="text-slate-700 leading-relaxed mb-4 font-['Maison_Neue_Book',sans-serif]">
            {t('preparation.p1')}
          </p>
          <p className="text-slate-700 leading-relaxed mb-4 font-['Maison_Neue_Book',sans-serif]">
            {t('preparation.p2')}
          </p>
          <p className="text-slate-700 leading-relaxed mb-4 font-['Maison_Neue_Book',sans-serif]">
            {t('preparation.p3')}
          </p>
          <p className="text-slate-700 leading-relaxed font-['Maison_Neue_Book',sans-serif]">
            {t('preparation.p4')}
          </p>
        </section>

        {/* En cas d'absence */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-slate-900 mb-4 font-[agrandir]">{t('absence.title')}</h2>
          <p className="text-slate-700 leading-relaxed mb-4 font-['Maison_Neue_Book',sans-serif]">
            {t('absence.p1')}
          </p>
          <p className="text-slate-700 leading-relaxed mb-4 font-['Maison_Neue_Book',sans-serif]">
            {t('absence.p2')}
          </p>
          <p className="text-slate-700 leading-relaxed font-['Maison_Neue_Book',sans-serif]">
            {t('absence.p3')}
          </p>
        </section>

        {/* Absence d'informations ou coordonnées incomplètes */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-slate-900 mb-4 font-[agrandir]">{t('missingInfo.title')}</h2>
          <p className="text-slate-700 leading-relaxed mb-4 font-['Maison_Neue_Book',sans-serif]">
            {t('missingInfo.p1')}
          </p>
          <p className="text-slate-700 leading-relaxed mb-4 font-['Maison_Neue_Book',sans-serif]">
            {t('missingInfo.p2')}
          </p>
          <p className="text-slate-700 leading-relaxed font-['Maison_Neue_Book',sans-serif]">
            {t('missingInfo.p3')}
          </p>
        </section>

        {/* Problèmes de livraison */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-slate-900 mb-4 font-[agrandir]">{t('issues.title')}</h2>
          <p className="text-slate-700 leading-relaxed mb-4 font-['Maison_Neue_Book',sans-serif]">
            {t('issues.p1')}
          </p>
          <p className="text-slate-700 leading-relaxed mb-4 font-['Maison_Neue_Book',sans-serif]">
            {t('issues.p2')}
          </p>
          <p className="text-slate-700 leading-relaxed mb-4 font-['Maison_Neue_Book',sans-serif]">
            {t('issues.p3')}
          </p>
          <p className="text-slate-700 leading-relaxed font-['Maison_Neue_Book',sans-serif]">
            {t('issues.p4')}{' '}
            <a href="mailto:contact@crunchyvita.com" className="text-green-600 hover:text-green-700 font-semibold">
              contact@crunchyvita.com
            </a>
          </p>
        </section>

        {/* Frais et offre de livraison */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-slate-900 mb-4 font-[agrandir]">{t('fees.title')}</h2>
          <p className="text-slate-700 leading-relaxed mb-4 font-['Maison_Neue_Book',sans-serif]">
            {t('fees.p1', amounts)}
          </p>
          <p className="text-slate-700 leading-relaxed font-['Maison_Neue_Book',sans-serif]">
            {t('fees.p2')}{' '}
            <a href="mailto:contact@crunchyvita.com" className="text-green-600 hover:text-green-700 font-semibold">
              contact@crunchyvita.com
            </a>
          </p>
        </section>

        {/* Livraison offerte */}
        <section className="mb-12">
          <div className="bg-green-50 border-2 border-green-600 rounded-lg p-6">
            <div className="flex items-start gap-3">
              <Truck className="text-green-600 shrink-0 mt-1" size={24} />
              <p className="text-slate-900 font-semibold">
                {t('promo', amounts)}
              </p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
