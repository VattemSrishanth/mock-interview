import React from 'react';
import { Award, CheckCircle, Download, X, Building, ShieldCheck, Calendar, MapPin, Sparkles } from 'lucide-react';

export default function SimulatedOfferLetterModal({ isOpen, onClose, offer }) {
  if (!isOpen || !offer) return null;

  const handlePrint = () => {
    window.print();
  };

  const formatCurrency = (paise) => {
    if (!paise) return '₹0';
    const rupees = paise / 100;
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(rupees);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Official Placement Offer Letter"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-2xl max-h-[92vh] flex flex-col bg-zinc-950 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden my-auto">
        <div className="h-1.5 shrink-0 w-full bg-gradient-to-r from-orange-500 via-amber-400 to-emerald-400" />
        {/* Top celebratory header */}
        <div className="shrink-0 bg-gradient-to-r from-orange-500/15 via-zinc-900 to-zinc-950 border-b border-zinc-800 p-5 text-center relative">
          <div className="flex justify-center mb-2">
            <span className="p-2.5 bg-orange-500/15 border border-orange-500/30 rounded-xl">
              <Award className="w-7 h-7 text-orange-400" />
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">Congratulations, {offer.candidateName}!</h2>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            Official Placement Offer Extended by <span className="font-semibold text-orange-400">{offer.companyName}</span>
          </p>
          <button
            onClick={onClose}
            aria-label="Close Offer Modal"
            className="absolute top-4 right-4 p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Offer Letter Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 text-zinc-200">
          {/* Metadata pill strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-zinc-900/70 p-3.5 rounded-xl border border-zinc-800 text-xs">
            <div>
              <span className="text-zinc-400 block text-[10px] uppercase font-mono">Offer ID</span>
              <span className="font-semibold text-zinc-100 font-mono">{offer.offerId || 'OFR-2026-X'}</span>
            </div>
            <div>
              <span className="text-zinc-400 block text-[10px] uppercase font-mono">Designation</span>
              <span className="font-semibold text-zinc-100 truncate block">{offer.designation}</span>
            </div>
            <div>
              <span className="text-zinc-400 block text-[10px] uppercase font-mono">Tentative Joining</span>
              <span className="font-semibold text-zinc-100 flex items-center gap-1">
                <Calendar className="w-3 h-3 text-orange-400" />
                {offer.tentativeJoiningDate || 'July 2027'}
              </span>
            </div>
            <div>
              <span className="text-zinc-400 block text-[10px] uppercase font-mono">Work Location</span>
              <span className="font-semibold text-zinc-100 flex items-center gap-1 truncate">
                <MapPin className="w-3 h-3 text-orange-400" />
                {offer.workLocation || 'Bengaluru, India'}
              </span>
            </div>
          </div>

          {/* Compensation Breakdown Table */}
          <div className="border border-zinc-800 rounded-xl overflow-hidden bg-zinc-900/40">
            <div className="px-4 py-2.5 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between">
              <span className="text-xs font-bold text-zinc-200 uppercase tracking-wider">Annual Compensation Structure (CTC)</span>
              <span className="text-[11px] font-mono text-emerald-400 font-semibold">{offer.formattedTotalCtc}</span>
            </div>
            <div className="divide-y divide-zinc-800/80 text-xs">
              <div className="px-4 py-2.5 flex justify-between items-center">
                <span className="text-zinc-300">Base Salary (Guaranteed Cash)</span>
                <span className="font-mono font-medium text-zinc-100">{formatCurrency(offer.baseSalaryPaise)}</span>
              </div>
              <div className="px-4 py-2.5 flex justify-between items-center">
                <span className="text-zinc-300">Target Performance Variable Bonus</span>
                <span className="font-mono font-medium text-zinc-100">{formatCurrency(offer.variableBonusPaise)}</span>
              </div>
              <div className="px-4 py-2.5 flex justify-between items-center">
                <span className="text-zinc-300">Joining &amp; Relocation Incentive</span>
                <span className="font-mono font-medium text-zinc-100">{formatCurrency(offer.joiningBonusPaise)}</span>
              </div>
              <div className="px-4 py-2.5 flex justify-between items-center">
                <span className="text-zinc-300">Equity / Restricted Stock Units (RSUs)</span>
                <span className="font-mono font-medium text-zinc-100">{formatCurrency(offer.rsuStockGrantPaise)}</span>
              </div>
              <div className="px-4 py-3 bg-emerald-500/10 flex justify-between items-center font-bold text-sm text-emerald-300 border-t border-emerald-500/20">
                <span>Total Annual CTC</span>
                <span className="font-mono text-base text-emerald-400">{offer.formattedTotalCtc}</span>
              </div>
            </div>
          </div>

          {/* Benefits & Perks */}
          <div>
            <h4 className="text-xs font-semibold text-zinc-300 mb-2.5 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-orange-400" />
              Corporate Health &amp; Lifestyle Benefits Included
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {(offer.benefitsAndPerks || [
                'Comprehensive Health & Family Insurance',
                'Wellness Stipend & WFH Home-Office Budget',
                'Annual Tech Conference & Certification Fund',
                'Hybrid Work Schedule & Catered Meals'
              ]).map((perk, i) => (
                <div key={i} className="flex items-center space-x-2 text-zinc-300 bg-zinc-900/70 p-2.5 rounded-lg border border-zinc-800">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span className="text-[11px]">{perk}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Verification Hash Footer */}
          <div className="p-3 bg-zinc-900/70 rounded-lg border border-zinc-800 text-[10px] font-mono text-zinc-400 flex items-center justify-between gap-2">
            <div className="flex items-center space-x-1.5 shrink-0">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Offer Reference:</span>
            </div>
            <span className="truncate max-w-[280px] text-zinc-400" title={offer.digitalVerificationHash}>
              {offer.digitalVerificationHash || 'a7f9c8e2b109348d9482bf...'}
            </span>
          </div>
        </div>

        {/* Modal Action Footer */}
        <div className="shrink-0 p-4 bg-zinc-900/60 border-t border-zinc-800 flex justify-end space-x-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition"
          >
            Review Later
          </button>
          <button
            onClick={handlePrint}
            className="px-4 py-2 text-xs font-bold bg-orange-500 hover:bg-orange-400 text-zinc-950 rounded-lg flex items-center space-x-1.5 transition"
          >
            <Download className="w-4 h-4" />
            <span>Save &amp; Print PDF</span>
          </button>
        </div>
      </div>
    </div>
  );
}
