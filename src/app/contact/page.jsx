'use client';

import { useEffect, useState } from 'react';
import HeaderAndBreadcrumbs from '@/components/HeaderAndBreadcrumbs';
import Footer from '@/components/footer';
import { 
  User,
  Mail,
  MessageSquare
} from 'lucide-react';
import { useTranslations } from 'next-intl';

const EMPTY_FORM = { name: '', email: '', message: '', subject: '', companyName: '', activity: '', siren: '', tva: '', products: '', quantity: '', frequency: '' };
const ACTIVITIES = ['grocery', 'horeca', 'bakery', 'gym', 'reseller', 'other'];
const FREQUENCIES = ['once', 'monthly', 'quarterly', 'unknown'];

export default function ContactPage() {
  const t = useTranslations('Contact');
  const [contactType, setContactType] = useState('particulier');
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  // /contact?type=pro (quote button of the Packs Pros shop tab): business form, quote subject.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('type') !== 'pro') return;
    setContactType('professionnel');
    // ?product=… comes from the "Request a quote" button of a bulk product page.
    const product = (params.get('product') || '').slice(0, 200);
    setFormData((prev) => ({
      ...prev,
      subject: prev.subject || t('quoteSubject'),
      products: prev.products || product,
    }));
  }, [t]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      const isPro = contactType === 'professionnel';
      // Quote details are folded into the message so they reach the admin inbox and email as-is.
      const details = isPro
        ? [
            formData.products && `${t('pro.summary.products')} : ${formData.products}`,
            formData.quantity && `${t('pro.summary.quantity')} : ${formData.quantity}`,
            formData.frequency && `${t('pro.summary.frequency')} : ${t(`pro.frequency.options.${formData.frequency}`)}`,
          ].filter(Boolean)
        : [];
      const message = [details.join('\n'), formData.message.trim()].filter(Boolean).join('\n\n');
      if (!message) {
        setError(t('pro.errors.details'));
        return;
      }
      const submitData = {
        name: formData.name,
        email: formData.email,
        subject: formData.subject,
        message,
        companyName: isPro ? formData.companyName : '',
        activity: isPro && formData.activity ? t(`pro.activity.options.${formData.activity}`) : '',
        siren: isPro ? formData.siren.trim() : '',
        tva: isPro ? formData.tva.trim().toUpperCase() : '',
        // "devis" is the backend type that keeps activity/SIRET and shows them in the admin inbox.
        contactType: isPro ? 'devis' : contactType,
      };
      
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(submitData),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess(true);
        setFormData(EMPTY_FORM);
        setTimeout(() => setSuccess(false), 3000);
      } else {
        setError(data.error || t('errors.generic'));
      }
    } catch (err) {
      setError(t('errors.sendFailed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col ">
      <HeaderAndBreadcrumbs />
      
      <main id="contact-section" className="grow bg-white py-20">
        <div className="container mx-auto px-6">
          <div className="mx-auto max-w-2xl">
            <h1 className="mb-4 text-center text-4xl font-bold text-gray-900 font-[agrandir]">
              {t('title')} <span className="text-[#556822]">{t('titleAccent')}</span>
            </h1>
            <p className="mb-8 text-center text-gray-600 font-[Maison_Neue]">
              {t('subtitle')}
            </p>
            
            {/* Toggle Buttons */}
            <div className="flex justify-center gap-4 mb-12">
              <button
                type="button"
                onClick={() => setContactType('particulier')}
                className={`px-8 py-3 rounded-full font-semibold transition-all ${
                  contactType === 'particulier'
                    ? 'bg-[#556822] text-white shadow-md'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {t('type.individual')}
              </button>
              <button
                type="button"
                onClick={() => setContactType('professionnel')}
                className={`px-8 py-3 rounded-full font-semibold transition-all ${
                  contactType === 'professionnel'
                    ? 'bg-[#556822] text-white shadow-md'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {t('type.business')}
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-6 bg-gray-50 p-8 rounded-2xl shadow-lg">
              {success && (
                <div className="p-4 bg-green-50 border border-green-300 rounded-lg text-green-700">
                   {t('success')}
                </div>
              )}
              {error && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
                   {error}
                </div>
              )}
              
              <div className={contactType === 'professionnel' ? 'grid grid-cols-1 md:grid-cols-2 gap-6' : ''}>
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <User className="h-4 w-4 text-[#469165]" strokeWidth={2} />
                    <label className="text-sm font-medium text-gray-700 font-[Maison_Neue]">{t('fields.name.label')}</label>
                  </div>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-gray-200 bg-white p-3 text-gray-900 placeholder-gray-400 focus:border-[#556822] focus:outline-none focus:ring-2 focus:ring-[#556822]/20 transition-all font-[Maison_Neue]"
                    placeholder={t('fields.name.placeholder')}
                    required
                  />
                </div>
                
                {contactType === 'professionnel' && (
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <User className="h-4 w-4 text-[#469165]" strokeWidth={2} />
                      <label className="text-sm font-medium text-gray-700 font-[Maison_Neue]">{t('fields.company.label')}</label>
                    </div>
                    <input
                      type="text"
                      name="companyName"
                      value={formData.companyName}
                      onChange={handleChange}
                      className="w-full rounded-lg border border-gray-200 bg-white p-3 text-gray-900 placeholder-gray-400 focus:border-[#556822] focus:outline-none focus:ring-2 focus:ring-[#556822]/20 transition-all font-[Maison_Neue]"
                      placeholder={t('fields.company.placeholder')}
                      required
                    />
                  </div>
                )}
              </div>
              
              {contactType === 'professionnel' && (
                <>
                  <div>
                    <div>
                      <label htmlFor="activity" className="block mb-3 text-sm font-medium text-gray-700 font-[Maison_Neue]">{t('pro.activity.label')}</label>
                      <select id="activity" name="activity" value={formData.activity} onChange={handleChange} className="w-full rounded-lg border border-gray-200 bg-white p-3 text-gray-900 placeholder-gray-400 focus:border-[#556822] focus:outline-none focus:ring-2 focus:ring-[#556822]/20 transition-all font-[Maison_Neue]" required>
                        <option value="">{t('pro.choose')}</option>
                        {ACTIVITIES.map((a) => (
                          <option key={a} value={a}>{t(`pro.activity.options.${a}`)}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="siren" className="block mb-3 text-sm font-medium text-gray-700 font-[Maison_Neue]">{t('pro.siret.label')}</label>
                      <input id="siren" type="text" name="siren" value={formData.siren} onChange={handleChange} className="w-full rounded-lg border border-gray-200 bg-white p-3 text-gray-900 placeholder-gray-400 focus:border-[#556822] focus:outline-none focus:ring-2 focus:ring-[#556822]/20 transition-all font-[Maison_Neue]" placeholder={t('pro.siret.placeholder')} maxLength={20} />
                    </div>
                    <div>
                      <label htmlFor="tva" className="block mb-3 text-sm font-medium text-gray-700 font-[Maison_Neue]">{t('pro.vat.label')}</label>
                      <input id="tva" type="text" name="tva" value={formData.tva} onChange={handleChange} className="w-full rounded-lg border border-gray-200 bg-white p-3 text-gray-900 placeholder-gray-400 focus:border-[#556822] focus:outline-none focus:ring-2 focus:ring-[#556822]/20 transition-all font-[Maison_Neue]" placeholder={t('pro.vat.placeholder')} maxLength={20} />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="products" className="block mb-3 text-sm font-medium text-gray-700 font-[Maison_Neue]">{t('pro.products.label')}</label>
                    <input id="products" type="text" name="products" value={formData.products} onChange={handleChange} className="w-full rounded-lg border border-gray-200 bg-white p-3 text-gray-900 placeholder-gray-400 focus:border-[#556822] focus:outline-none focus:ring-2 focus:ring-[#556822]/20 transition-all font-[Maison_Neue]" placeholder={t('pro.products.placeholder')} maxLength={300} required />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="quantity" className="block mb-3 text-sm font-medium text-gray-700 font-[Maison_Neue]">{t('pro.quantity.label')}</label>
                      <input id="quantity" type="text" name="quantity" value={formData.quantity} onChange={handleChange} className="w-full rounded-lg border border-gray-200 bg-white p-3 text-gray-900 placeholder-gray-400 focus:border-[#556822] focus:outline-none focus:ring-2 focus:ring-[#556822]/20 transition-all font-[Maison_Neue]" placeholder={t('pro.quantity.placeholder')} maxLength={120} required />
                    </div>
                    <div>
                      <label htmlFor="frequency" className="block mb-3 text-sm font-medium text-gray-700 font-[Maison_Neue]">{t('pro.frequency.label')}</label>
                      <select id="frequency" name="frequency" value={formData.frequency} onChange={handleChange} className="w-full rounded-lg border border-gray-200 bg-white p-3 text-gray-900 placeholder-gray-400 focus:border-[#556822] focus:outline-none focus:ring-2 focus:ring-[#556822]/20 transition-all font-[Maison_Neue]" required>
                        <option value="">{t('pro.choose')}</option>
                        {FREQUENCIES.map((f) => (
                          <option key={f} value={f}>{t(`pro.frequency.options.${f}`)}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </>
              )}

              <div>
                <div className="flex items-center gap-2 mb-3">
                  <MessageSquare className="h-4 w-4 text-[#469165]" strokeWidth={2} />
                  <label className="text-sm font-medium text-gray-700">{t('fields.subject.label')}</label>
                </div>
                <input
                  type="text"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-200 bg-white p-3 text-gray-900 placeholder-gray-400 focus:border-[#556822] focus:outline-none focus:ring-2 focus:ring-[#556822]/20 transition-all font-[Maison_Neue]"
                  placeholder={t('fields.subject.placeholder')}
                  required
                />
              </div>
              
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Mail className="h-4 w-4 text-[#469165]" strokeWidth={2} />
                  <label className="text-sm font-medium text-gray-700">{t('fields.email.label')}</label>
                </div>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-200 bg-white p-3 text-gray-900 placeholder-gray-400 focus:border-[#556822] focus:outline-none focus:ring-2 focus:ring-[#556822]/20 transition-all font-[Maison_Neue]"
                  placeholder={t('fields.email.placeholder')}
                  required
                />
              </div>
              
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <MessageSquare className="h-4 w-4 text-[#469165]" strokeWidth={2} />
                  <label className="text-sm font-medium text-gray-700">
                    {contactType === 'professionnel' ? t('pro.messageLabel') : t('fields.message.label')}
                  </label>
                </div>
                <textarea
                  rows={5}
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-200 bg-white p-3 text-gray-900 placeholder-gray-400 focus:border-[#556822] focus:outline-none focus:ring-2 focus:ring-[#556822]/20 transition-all font-[Maison_Neue]"
                  placeholder={contactType === 'professionnel' ? t('pro.messagePlaceholder') : t('fields.message.placeholder')}
                  required={contactType !== 'professionnel'}
                />
              </div>
              
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-full bg-[#556822] py-3 font-bold text-white hover:bg-[#45591a] transition-colors disabled:opacity-50 disabled:cursor-not-allowed uppercase"
              >
                {loading ? t('submit.loading') : t('submit.default')}
              </button>
            </form>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
