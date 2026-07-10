'use client';

import { useState, useEffect } from 'react';
import { segmentApi, type UserSegment } from '@/lib/api/segment.api';
import { showToast } from '@/lib/utils/toast';
import { getApiErrorMessage } from '@/lib/utils/error';
import { ShieldCheck, FileText, Clock, CheckCircle2, Upload } from 'lucide-react';

const ALL_SEGMENTS = [
  { value: 'STUDENT', label: 'Student Discount (e.g. Campus ID)' },
  { value: 'SENIOR_CITIZEN', label: 'Senior Citizen Discount (e.g. National ID)' }
];

export default function VerificationPage() {
  const [segments, setSegments] = useState<UserSegment[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [segmentType, setSegmentType] = useState('STUDENT');
  const [docUrl, setDocUrl] = useState('');

  const loadSegments = async () => {
    setLoading(true);
    try {
      const data = await segmentApi.getMySegments();
      const loadedSegments = Array.isArray(data) ? data : [];
      setSegments(loadedSegments);
      
      const currentReqs = loadedSegments.map((s) => s.segment_type.toUpperCase());
      const nextOpt = ALL_SEGMENTS.find((opt) => !currentReqs.includes(opt.value));
      if (nextOpt) {
        setSegmentType(nextOpt.value);
      }
    } catch (err) {
      showToast.error(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSegments();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docUrl.trim()) {
      showToast.error('Please enter document verification proof URL');
      return;
    }
    setSubmitting(true);
    try {
      await segmentApi.createRequest({
        segment_type: segmentType,
        document_url: docUrl.trim(),
      });
      showToast.success('Verification request submitted successfully!');
      setDocUrl('');
      loadSegments();
    } catch (err) {
      showToast.error(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleMockUpload = () => {
    const mockUrls = [
      'https://picsum.photos/id/60/800/1200.jpg',
      'https://picsum.photos/id/102/800/1200.jpg',
      'https://picsum.photos/id/103/800/1200.jpg'
    ];
    const randomUrl = mockUrls[Math.floor(Math.random() * mockUrls.length)];
    setDocUrl(randomUrl);
    showToast.success('Mock document generated and filled!');
  };

  const requestedTypes = segments.map((s) => s.segment_type.toUpperCase());
  const availableOptions = ALL_SEGMENTS.filter((opt) => !requestedTypes.includes(opt.value));

  return (
    <div className="space-y-6">
      
      {/* Header Info */}
      <div className="bg-white rounded-xl shadow-sm border p-6">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-emerald-50 rounded-lg text-emerald-600">
            <ShieldCheck size={28} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-800">Account Verification</h1>
            <p className="text-sm text-gray-500">Apply for Student or Senior Citizen discounts by verifying your identity documents.</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Verification Form */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border p-6 space-y-4">
          <h2 className="text-lg font-bold text-gray-800 flex items-center gap-1.5 border-b pb-3">
            <FileText size={18} className="text-gray-500" />
            Submit Verification Request
          </h2>

          {availableOptions.length > 0 ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                  Target Segment Group
                </label>
                <select
                  value={segmentType}
                  onChange={(e) => setSegmentType(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400/30 transition-all bg-white"
                >
                  {availableOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                  Verification Proof (Document/Image URL)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Paste ID card URL or link to document"
                    value={docUrl}
                    onChange={(e) => setDocUrl(e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400/30 transition-all"
                    required
                  />
                  <button
                    type="button"
                    onClick={handleMockUpload}
                    className="px-3 py-2 bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-600 rounded-lg text-xs font-medium transition-all flex items-center gap-1 shrink-0"
                  >
                    <Upload size={12} />
                    Fill Demo File
                  </button>
                </div>
                <p className="text-[10px] text-gray-400 mt-1">Please provide a valid URL to your ID card, passport or student certificate.</p>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-semibold transition-all shadow-sm active:scale-95 disabled:opacity-50"
              >
                {submitting ? 'Submitting...' : 'Submit Request'}
              </button>
            </form>
          ) : (
            <div className="flex flex-col items-center justify-center text-center p-8 bg-emerald-50/30 border border-emerald-100/50 rounded-xl space-y-3">
              <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold text-lg">
                ✓
              </div>
              <div>
                <h3 className="font-bold text-gray-800 text-sm">All Verifications Complete</h3>
                <p className="text-[11px] text-gray-500 mt-1 max-w-sm">You have verified all possible audience groups. Audience-targeted discounts will be automatically unlocked for your checkout orders.</p>
              </div>
            </div>
          )}
        </div>

        {/* Verification Status */}
        <div className="bg-white rounded-xl shadow-sm border p-6 space-y-4">
          <h2 className="text-lg font-bold text-gray-800 flex items-center gap-1.5 border-b pb-3">
            <Clock size={18} className="text-gray-500" />
            Verification Status
          </h2>

          {loading ? (
            <div className="space-y-3 animate-pulse">
              <div className="h-12 bg-gray-100 rounded-lg" />
              <div className="h-12 bg-gray-100 rounded-lg" />
            </div>
          ) : segments.length === 0 ? (
            <div className="text-center py-8 text-gray-400 text-xs italic">
              No segment tags requested yet. Submit a request to unlock target discounts.
            </div>
          ) : (
            <div className="space-y-3">
              {segments.map((seg) => (
                <div
                  key={seg.id}
                  className={`p-3 rounded-lg border flex items-center justify-between ${
                    seg.verified_at
                      ? 'bg-emerald-50/50 border-emerald-100 text-emerald-800'
                      : 'bg-amber-50/50 border-amber-100 text-amber-800'
                  }`}
                >
                  <div className="space-y-1">
                    <span className="text-xs font-bold uppercase tracking-wider block">
                      {seg.segment_type}
                    </span>
                    {seg.verified_at ? (
                      <span className="text-[10px] text-emerald-600 flex items-center gap-1 font-semibold">
                        <CheckCircle2 size={10} strokeWidth={3} />
                        Verified
                      </span>
                    ) : (
                      <span className="text-[10px] text-amber-600 flex items-center gap-1 font-semibold">
                        <Clock size={10} />
                        Pending Review
                      </span>
                    )}
                  </div>
                  {!seg.verified_at && (
                    <a
                      href={seg.document_url || '#'}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[10px] underline hover:opacity-85 text-gray-500 font-medium"
                    >
                      View Doc
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
