// cspell:ignore Anupriya ANUPRIYA SABAR PANSHUAHAR Khanjahanpur Manpur
import React from 'react';

interface PrintHeaderProps {
  title?: string;
}

export const PrintHeader: React.FC<PrintHeaderProps> = ({ title }) => {
  return (
    <div className="hidden print:flex justify-between items-center border-b-2 border-zinc-900 pb-6 mb-6">
      <div className="flex items-center gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.jpg" alt="Anupriya Dairy Logo" className="w-20 h-20 object-contain" />
        <div>
          <h1 className="text-3xl font-black text-zinc-900 tracking-tight m-0 leading-none">ANUPRIYA SABAR DAIRY</h1>
          <h2 className="text-lg font-bold text-zinc-600 tracking-wide mt-1">& PANSHUAHAR KENDRA</h2>
          <p className="text-sm text-zinc-500 mt-2 font-medium">{title || 'Dairy Management & CRM Software'}</p>
        </div>
      </div>
      <div className="text-right text-sm text-zinc-700 space-y-1">
        <p className="font-semibold">Khanjahanpur, Manpur, Gaya</p>
        <p>Bihar, 823003</p>
        <p>Phone: +91 8651693758</p>
      </div>
    </div>
  );
};
