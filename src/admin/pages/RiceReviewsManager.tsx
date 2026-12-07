import React, { useState } from 'react';
import { Check, Plus, Trash2, Star } from 'lucide-react';
import { useAdminConfig } from '../context/AdminConfigContext';
import type { Review } from '../../types';

export const RiceReviewsManager: React.FC = () => {
  const { config, updateProducts, publishConfig, isSaving, saveError } = useAdminConfig();
  const [saved, setSaved] = useState(false);
  const rice = config.products.find((product) => product.id === 'r1');
  if (!rice) return <p className="text-sm text-slate-500">The Family Choice Rice product is not in the catalog.</p>;
  const reviews = rice.reviewsList || [];
  const write = (next: Review[]) => updateProducts(config.products.map((product) => product.id === rice.id ? { ...product, reviewsList: next } : product));
  const add = () => write([...reviews, { id: `rice-review-${Date.now()}`, userName: '', rating: 5, date: '', verified: false, comment: '', helpfulCount: 0, source: 'admin', enabled: true }]);
  const patch = (id: string, value: Partial<Review>) => write(reviews.map((review) => review.id === id ? { ...review, ...value, source: 'admin' } : review));
  const handlePublish = async () => {
    const ok = await publishConfig();
    setSaved(ok);
    if (ok) setTimeout(() => setSaved(false), 2500);
  };
  return <div className="space-y-5 text-left pb-12">
    <div className="admin-page-heading admin-panel flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs"><div><div className="flex items-center gap-2 text-amber-600 text-xs font-extrabold uppercase tracking-wider"><Star className="w-4 h-4" />Homepage &amp; product reviews</div><h1 className="mt-1 text-xl sm:text-2xl font-black text-slate-900">Family Choice Rice reviews</h1><p className="mt-1 text-xs text-slate-500">Edit customer feedback shown below the blog and on the rice product page.</p></div><div className="flex items-center gap-2 flex-wrap"><button type="button" onClick={add} className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-100 hover:bg-slate-200 px-4 py-2.5 text-xs font-bold text-slate-800"><Plus size={16} />Add review</button><button type="button" disabled={isSaving} onClick={() => void handlePublish()} className="inline-flex items-center justify-center gap-2 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 px-4 py-2.5 text-xs font-bold text-white"><Check size={16} />{isSaving ? 'Publishing…' : 'Save & Publish'}</button></div></div>
    {saveError && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-800">{saveError}</p>}
    {saved && <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">Reviews published to the live store.</div>}
    {reviews.map((review, index) => <article key={review.id} className="admin-panel space-y-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-2xs">
      <div className="flex items-center justify-between"><h2 className="text-sm font-black text-slate-900">Review {index + 1}</h2><button type="button" onClick={() => write(reviews.filter((item) => item.id !== review.id))} className="inline-flex items-center gap-1 text-xs font-bold text-rose-600"><Trash2 size={14} />Delete</button></div>
      <div className="grid sm:grid-cols-3 gap-4"><label className="text-xs font-bold text-slate-700">Display name<input className="mt-1 w-full rounded-xl border border-slate-300 p-3 text-sm font-normal" value={review.userName} onChange={(event) => patch(review.id, { userName: event.target.value })} /></label><label className="text-xs font-bold text-slate-700">Rating<select className="mt-1 w-full rounded-xl border border-slate-300 p-3 text-sm font-normal" value={review.rating} onChange={(event) => patch(review.id, { rating: Number(event.target.value) })}>{[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{rating} stars</option>)}</select></label><label className="text-xs font-bold text-slate-700">Review date (optional)<input type="date" className="mt-1 w-full rounded-xl border border-slate-300 p-3 text-sm font-normal" value={review.date} onChange={(event) => patch(review.id, { date: event.target.value })} /></label></div>
      <label className="block text-xs font-bold text-slate-700">Review text<textarea rows={3} className="mt-1 w-full rounded-xl border border-slate-300 p-3 text-sm font-normal" value={review.comment} onChange={(event) => patch(review.id, { comment: event.target.value })} /></label>
      <label className="flex items-center gap-2 text-xs font-semibold text-slate-600"><input type="checkbox" checked={review.enabled !== false} onChange={(event) => patch(review.id, { enabled: event.target.checked })} />Show on storefront</label>
    </article>)}
    <p className="text-[11px] text-slate-500">Use Save Changes in the admin header to publish customer feedback.</p>
  </div>;
};
