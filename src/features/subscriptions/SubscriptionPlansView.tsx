import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Check,
  Zap,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';

export const SubscriptionPlansView: React.FC = () => {
  const { currentCompany, currency, t } = useApp();

  const [billingCycle, setBillingCycle] = useState<'MONTHLY' | 'YEARLY'>('YEARLY');
  const [activeTier, setActiveTier] = useState(currentCompany?.subscriptionTier || 'PREMIUM');
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const plans = [
    {
      id: 'FREE',
      name: 'Starter Trade',
      desc: 'For local retailers and single-shop distribution outlets',
      priceMonthly: 0,
      priceYearly: 0,
      features: [
        'Up to 25 catalog products',
        'Single warehouse location',
        'Standard B2B order checkout',
        'Basic CSV sales exports',
        'Telebirr & CBE payment acceptance',
      ],
      cta: 'Current Starter Tier',
      highlighted: false,
    },
    {
      id: 'STANDARD',
      name: 'Growth Distributor',
      desc: 'For growing regional wholesalers, importers, and multi-depot operators',
      priceMonthly: 4500,
      priceYearly: 45900, // 15% discount
      features: [
        'Unlimited catalog products',
        'Up to 5 regional warehouses & branch hubs',
        'Sales force tracking & GPS-verified check-ins',
        'Full FIFO inventory audit trail',
        'Customer sourcing requests participation',
        'Commercial PDF & Excel BI export',
      ],
      cta: 'Upgrade to Growth',
      highlighted: false,
    },
    {
      id: 'PREMIUM',
      name: 'Enterprise Intelligence',
      desc: 'Full national scale for industrial manufacturers and mega distributors',
      priceMonthly: 12000,
      priceYearly: 122400, // 15% discount
      features: [
        'Everything in Growth Distributor',
        'Unlimited warehouses, branches & sales reps',
        'Gemini 3.8 Flash AI Demand Forecasting (7, 30, 90 days)',
        'Geospatial demand heatmaps across Ethiopian corridors',
        'Smart 5-factor supplier matching algorithm prioritization',
        'Sponsored marketplace advertising engine access',
        'Statutory tax audit reporting & dedicated account manager',
      ],
      cta: 'Active Subscription',
      highlighted: true,
    },
  ];

  const handleSelectPlan = (tierId: string) => {
    setActiveTier(tierId);
    setSuccessMessage(`Subscription upgraded to ${tierId} tier on ${billingCycle} billing cycle!`);
    setTimeout(() => {
      setSuccessMessage(null);
    }, 4000);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      
      {/* Top Header */}
      <div className="text-center space-y-2 max-w-2xl mx-auto">
        <h1 className="text-2xl font-extrabold text-stone-900 tracking-tight">
          NUR Enterprise SaaS Subscription Plans
        </h1>
        <p className="text-xs text-stone-500">
          Scale your manufacturing, importing, and distribution operations with certified multi-tenant infrastructure
        </p>

        {/* Billing Cycle Toggle */}
        <div className="inline-flex items-center gap-2 p-1 bg-stone-100 rounded-xl border border-stone-200 mt-3">
          <button
            onClick={() => setBillingCycle('MONTHLY')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
              billingCycle === 'MONTHLY'
                ? 'bg-white text-stone-900 shadow-2xs'
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            Monthly Billing
          </button>
          <button
            onClick={() => setBillingCycle('YEARLY')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ${
              billingCycle === 'YEARLY'
                ? 'bg-emerald-700 text-white shadow-2xs'
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            <span>Annual Billing</span>
            <span className="px-1.5 py-0.2 text-[9px] bg-amber-400 text-stone-950 font-extrabold rounded-full">
              Save 15%
            </span>
          </button>
        </div>
      </div>

      {successMessage && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 flex items-center gap-2 justify-center font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Plan Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
        {plans.map((plan) => {
          const isCurrent = activeTier === plan.id;
          const price = billingCycle === 'YEARLY' ? plan.priceYearly : plan.priceMonthly;

          return (
            <div
              key={plan.id}
              className={`rounded-2xl p-6 flex flex-col justify-between transition-all ${
                plan.highlighted
                  ? 'bg-stone-900 text-white shadow-xl ring-2 ring-emerald-500/80 relative'
                  : 'bg-white text-stone-900 border border-stone-200 shadow-xs'
              }`}
            >
              {plan.highlighted && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-emerald-600 text-white text-[10px] font-extrabold uppercase px-3 py-0.5 rounded-full tracking-wider shadow-xs">
                  Most Popular for Enterprises
                </div>
              )}

              <div>
                <h3 className="text-base font-bold">{plan.name}</h3>
                <p className={`text-xs mt-1 min-h-[36px] ${plan.highlighted ? 'text-stone-400' : 'text-stone-500'}`}>
                  {plan.desc}
                </p>

                <div className="mt-4 pt-4 border-t border-stone-200/20">
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-extrabold">
                      {price.toLocaleString()}
                    </span>
                    <span className={`text-xs ${plan.highlighted ? 'text-stone-400' : 'text-stone-500'}`}>
                      {currency} / {billingCycle === 'YEARLY' ? 'year' : 'month'}
                    </span>
                  </div>
                </div>

                <ul className="mt-6 space-y-2.5 text-xs">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <Check className={`w-4 h-4 shrink-0 mt-0.5 ${plan.highlighted ? 'text-emerald-400' : 'text-emerald-600'}`} />
                      <span className={plan.highlighted ? 'text-stone-200' : 'text-stone-700'}>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 pt-4 border-t border-stone-200/20">
                <button
                  onClick={() => handleSelectPlan(plan.id)}
                  className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    isCurrent
                      ? plan.highlighted
                        ? 'bg-emerald-600 text-white'
                        : 'bg-stone-100 text-stone-700 border border-stone-300'
                      : plan.highlighted
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-md'
                      : 'bg-stone-900 hover:bg-stone-800 text-white'
                  }`}
                >
                  {isCurrent ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Current Plan</span>
                    </>
                  ) : (
                    <span>Select {plan.name}</span>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
};
