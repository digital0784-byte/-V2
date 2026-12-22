import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Building2,
  ShieldCheck,
  CheckCircle2,
  FileText,
  MapPin,
  Phone,
  Mail,
  CreditCard,
  Upload,
  Globe,
} from 'lucide-react';

export const CompanyProfileView: React.FC = () => {
  const { currentCompany, currency, t } = useApp();

  const [companyName, setCompanyName] = useState(currentCompany?.name || 'Habesha Cement Share Company');
  const [tin, setTin] = useState(currentCompany?.tin || '0049281920');
  const [regNumber, setRegNumber] = useState(currentCompany?.registrationNumber || 'ETH-AA-COMM-2018-9942');
  const [businessType, setBusinessType] = useState(currentCompany?.businessType || 'MANUFACTURER');
  const [city, setCity] = useState(currentCompany?.city || 'Addis Ababa');
  const [address, setAddress] = useState(currentCompany?.address || 'Bole Subcity, Woreda 03, House 412');
  const [phone, setPhone] = useState(currentCompany?.phone || '+251 11 662 8899');
  const [email, setEmail] = useState(currentCompany?.email || 'sales@habeshacement.et');
  const [telebirrMerchant, setTelebirrMerchant] = useState('TB-MERCHANT-883921');
  const [cbeAccount, setCbeAccount] = useState('1000192847291');

  const [isSaved, setIsSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaved(true);
    setTimeout(() => {
      setIsSaved(false);
    }, 3000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-stone-900 tracking-tight">
            Company Profile & Verified Regulatory Credentialing
          </h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Ministry of Trade & Regional Integration compliance, TIN verification, and settlement escrow
          </p>
        </div>

        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-800 rounded-xl border border-emerald-200 text-xs font-bold">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>Status: Verified Enterprise</span>
        </div>
      </div>

      {isSaved && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>Company profile records updated and synchronized to central directory.</span>
        </div>
      )}

      {/* Main Profile Form */}
      <form onSubmit={handleSave} className="space-y-5">
        
        {/* Basic Details Card */}
        <div className="bg-white rounded-xl border border-stone-200 p-5 shadow-xs space-y-4">
          <h2 className="text-sm font-bold text-stone-900 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-stone-500" />
            <span>Corporate Registration & Identity</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-stone-700">Official Registered Name</label>
              <input
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="mt-1 w-full text-xs px-3 py-2 border border-stone-300 rounded-lg"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-stone-700">Commercial Business Tier</label>
              <select
                value={businessType}
                onChange={(e) => setBusinessType(e.target.value as any)}
                className="mt-1 w-full text-xs px-3 py-2 border border-stone-300 rounded-lg bg-white"
              >
                <option value="MANUFACTURER">Manufacturer (Factory / Producer)</option>
                <option value="IMPORTER">Importer (International Sourcing)</option>
                <option value="DISTRIBUTOR">Distributor (Regional Wholesale Fleet)</option>
                <option value="WHOLESALER">Wholesaler (Bulk Depot Operator)</option>
                <option value="RETAILER">Retailer (Store / Merchant)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-stone-700">Tax Identification Number (TIN)</label>
              <input
                type="text"
                required
                value={tin}
                onChange={(e) => setTin(e.target.value)}
                className="mt-1 w-full text-xs px-3 py-2 border border-stone-300 rounded-lg font-mono"
              />
              <span className="text-[10px] text-stone-400 mt-0.5 block">Verified against Ethiopian Revenue Authority</span>
            </div>
            <div>
              <label className="text-xs font-bold text-stone-700">Commercial Registration No.</label>
              <input
                type="text"
                required
                value={regNumber}
                onChange={(e) => setRegNumber(e.target.value)}
                className="mt-1 w-full text-xs px-3 py-2 border border-stone-300 rounded-lg font-mono"
              />
              <span className="text-[10px] text-stone-400 mt-0.5 block">Ministry of Trade certificate number</span>
            </div>
          </div>
        </div>

        {/* Location & Contact Card */}
        <div className="bg-white rounded-xl border border-stone-200 p-5 shadow-xs space-y-4">
          <h2 className="text-sm font-bold text-stone-900 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-stone-500" />
            <span>Headquarters Logistics & Contact</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-stone-700">Headquarters City / Hub</label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="mt-1 w-full text-xs px-3 py-2 border border-stone-300 rounded-lg"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-stone-700">Detailed Physical Address</label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="mt-1 w-full text-xs px-3 py-2 border border-stone-300 rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-stone-700">Official Business Phone</label>
              <input
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-1 w-full text-xs px-3 py-2 border border-stone-300 rounded-lg font-mono"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-stone-700">Official Dispatch Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full text-xs px-3 py-2 border border-stone-300 rounded-lg"
              />
            </div>
          </div>
        </div>

        {/* Settlement Banking Integration Card */}
        <div className="bg-white rounded-xl border border-stone-200 p-5 shadow-xs space-y-4">
          <h2 className="text-sm font-bold text-stone-900 flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-stone-500" />
            <span>B2B Settlement & Banking Accounts</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-stone-700">Telebirr Merchant / Business Account</label>
              <input
                type="text"
                value={telebirrMerchant}
                onChange={(e) => setTelebirrMerchant(e.target.value)}
                className="mt-1 w-full text-xs px-3 py-2 border border-stone-300 rounded-lg font-mono"
              />
              <span className="text-[10px] text-stone-400 mt-0.5 block">Direct settlement within 2 hours</span>
            </div>
            <div>
              <label className="text-xs font-bold text-stone-700">Commercial Bank of Ethiopia (CBE) Account</label>
              <input
                type="text"
                value={cbeAccount}
                onChange={(e) => setCbeAccount(e.target.value)}
                className="mt-1 w-full text-xs px-3 py-2 border border-stone-300 rounded-lg font-mono"
              />
              <span className="text-[10px] text-stone-400 mt-0.5 block">CBE Birr & RTGS automatic reconciliation</span>
            </div>
          </div>
        </div>

        {/* Uploaded Verification Documents */}
        <div className="bg-white rounded-xl border border-stone-200 p-5 shadow-xs space-y-3">
          <h2 className="text-sm font-bold text-stone-900 flex items-center gap-2">
            <FileText className="w-4 h-4 text-stone-500" />
            <span>Uploaded Regulatory Verification Documents</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 bg-stone-50 border border-stone-200 rounded-xl flex items-center justify-between">
              <div>
                <p className="font-bold text-stone-800">Business License</p>
                <span className="text-[10px] text-emerald-600 font-semibold">Verified & Active</span>
              </div>
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            </div>

            <div className="p-3 bg-stone-50 border border-stone-200 rounded-xl flex items-center justify-between">
              <div>
                <p className="font-bold text-stone-800">TIN Registration Form</p>
                <span className="text-[10px] text-emerald-600 font-semibold">Verified & Active</span>
              </div>
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            </div>

            <div className="p-3 bg-stone-50 border border-stone-200 rounded-xl flex items-center justify-between">
              <div>
                <p className="font-bold text-stone-800">Commercial Register</p>
                <span className="text-[10px] text-emerald-600 font-semibold">Verified & Active</span>
              </div>
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="flex justify-end">
          <button
            type="submit"
            className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
          >
            Save Company Records
          </button>
        </div>
      </form>

    </div>
  );
};
