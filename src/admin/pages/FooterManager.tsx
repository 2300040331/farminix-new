import { policyPages } from '../../data/policies';
import React, { useState } from 'react';
import { Layers, Check, Plus, Trash2, Eye, EyeOff, MessageCircle, Video } from 'lucide-react';
import { useAdminConfig } from '../context/AdminConfigContext';
import { AdminImageUpload } from '../components/AdminImageUpload';
import { AdminVideoUpload } from '../components/AdminVideoUpload';
import type { FooterConfig } from '../types';

export const FooterManager: React.FC = () => {
  const { config, updateFooter, updateIntroVideo, publishConfig, isSaving, saveError } = useAdminConfig();
  const [formData, setFormData] = useState<FooterConfig>(config.footer);
  const [videoData, setVideoData] = useState(config.introVideo);
  const [savedSuccess, setSavedSuccess] = useState<'draft' | 'published' | false>(false);

  const handleUpdateField = (keyofFooter: keyof FooterConfig, value: any) => {
    const updated = { ...formData, [keyofFooter]: value };
    setFormData(updated);
    updateFooter({ [keyofFooter]: value });
    notifySaved('draft');
  };

  React.useEffect(() => {
    setFormData(config.footer);
    setVideoData(config.introVideo);
  }, [config.footer, config.introVideo]);

  const handleUpdateSocial = (platform: string, url: string) => {
    const updatedSocials = { ...formData.socialLinks, [platform]: url };
    handleUpdateField('socialLinks', updatedSocials);
  };

  const handleUpdateCompanyLink = (index: number, label: string, url: string) => {
    const copy = [...formData.companyLinks];
    copy[index] = { ...copy[index], label, url };
    handleUpdateField('companyLinks', copy);
  };

  const handleUpdateHelpLink = (index: number, label: string, url: string) => {
    const copy = [...formData.helpLinks];
    copy[index] = { ...copy[index], label, url };
    handleUpdateField('helpLinks', copy);
  };

  const toggleLink = (group: 'companyLinks' | 'helpLinks', index: number) => {
    const links = [...formData[group]];
    links[index] = { ...links[index], enabled: links[index].enabled === false };
    handleUpdateField(group, links);
  };

  const removeLink = (group: 'companyLinks' | 'helpLinks', index: number) => {
    handleUpdateField(group, formData[group].filter((_, i) => i !== index));
  };

  const addLink = (group: 'companyLinks' | 'helpLinks') => {
    const prefix = group === 'companyLinks' ? 'c' : 'h';
    handleUpdateField(group, [...formData[group], { id: `${prefix}-${Date.now()}`, label: 'New link', url: '/', enabled: true }]);
  };

  const handlePublish = async () => {
    updateFooter(formData);
    updateIntroVideo(videoData);
    if (await publishConfig()) {
      notifySaved('published');
    }
  };

  const notifySaved = (kind: 'draft' | 'published' = 'draft') => {
    setSavedSuccess(kind);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  return (
    <div className="space-y-6 text-left">
      {/* Header */}
      <div className="admin-page-heading admin-panel flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs">
        <div>
          <div className="flex items-center gap-2 text-purple-600 font-extrabold text-xs uppercase tracking-wider mb-1">
            <Layers className="w-4 h-4" />
            <span>Storefront Base</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Footer Management
          </h1>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Configure store bio, social media handles, Company &amp; Help links, app store links, and copyright text.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => void handlePublish()}
            disabled={isSaving}
            className="px-4 py-2 bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-md transition-all cursor-pointer flex items-center gap-1.5 active:scale-95"
          >
            <Check className="w-4 h-4" />
            <span>{isSaving ? 'Publishing…' : 'Save & Publish'}</span>
          </button>
        </div>
      </div>

      {/* Live Saved Notification Banner */}
      {savedSuccess && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-800 px-4 py-3 rounded-2xl text-xs font-bold flex items-center gap-2 animate-in fade-in duration-200 shadow-2xs">
          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{savedSuccess === 'published' ? 'Footer settings published to the live store!' : 'Draft updated. Click “Save & Publish” to send it to the live store.'}</span>
        </div>
      )}
      {saveError && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-800">{saveError}</p>}

      {/* Brand Bio & Copyright */}
      <div className="admin-panel bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-4">
        <h2 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">
          1. Brand Information &amp; Copyright
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Footer Bio Description</label>
            <textarea
              rows={2}
              value={formData.bioText}
              onChange={(e) => handleUpdateField('bioText', e.target.value)}
              className="w-full p-3 text-xs font-medium text-slate-800 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-purple-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Copyright Notice</label>
            <input
              type="text"
              value={formData.copyrightText}
              onChange={(e) => handleUpdateField('copyrightText', e.target.value)}
              className="w-full h-10 px-3.5 text-xs font-semibold text-slate-800 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-purple-500"
            />
          </div>

          <label className="flex items-center gap-2 text-xs font-bold text-slate-700 mt-6 cursor-pointer">
            <input type="checkbox" checked={formData.enabled} onChange={(e) => handleUpdateField('enabled', e.target.checked)} className="accent-purple-600" />
            Show footer on the public website
          </label>

          <div>
            <AdminImageUpload
              value={formData.logoUrl}
              onChange={(val) => handleUpdateField('logoUrl', val)}
              label="Footer Logo Image"
              aspectRatio="auto"
              recommendedDimensions="400 × 120 px (Transparent PNG)"
            />
          </div>
        </div>
      </div>

      <div className="admin-panel bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-4">
        <h2 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2"><MessageCircle className="w-4 h-4 text-emerald-600" />WhatsApp routing</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="text-xs font-bold text-slate-700">WhatsApp number<input value={formData.whatsappPhone} onChange={(e) => handleUpdateField('whatsappPhone', e.target.value)} placeholder="Country code + number" className="w-full mt-1 h-10 px-3 text-xs font-mono font-normal bg-slate-50 border border-slate-200 rounded-xl" /></label>
          <label className="text-xs font-bold text-slate-700">Prefilled message<textarea value={formData.whatsappMessage} onChange={(e) => handleUpdateField('whatsappMessage', e.target.value)} rows={2} className="w-full mt-1 p-3 text-xs font-normal bg-slate-50 border border-slate-200 rounded-xl" /></label>
        </div>
        <p className="text-[11px] text-slate-500">Saving publishes the number and message used by the floating button, footer button, and support modal.</p>
      </div>

      <div className="admin-panel bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-4">
        <h2 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2"><Video className="w-4 h-4 text-purple-600" />Intro videos</h2>
        <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer"><input type="checkbox" checked={videoData.enabled} onChange={(e) => { const next = { ...videoData, enabled: e.target.checked }; setVideoData(next); updateIntroVideo(next); }} className="accent-purple-600" />Show intro video on the home page</label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <AdminVideoUpload label="Desktop intro video" value={videoData.desktopUrl} onChange={(desktopUrl) => { const next = { ...videoData, desktopUrl }; setVideoData(next); updateIntroVideo({ desktopUrl }); }} />
          <AdminVideoUpload label="Mobile intro video" value={videoData.mobileUrl} onChange={(mobileUrl) => { const next = { ...videoData, mobileUrl }; setVideoData(next); updateIntroVideo({ mobileUrl }); }} />
        </div>
      </div>

      {/* Social Media Links */}
      <div className="admin-panel bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-4">
        <h2 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">
          2. Social Media URLs
        </h2>
        <p className="text-xs text-slate-500">Instagram and Facebook use Farminix's official pages when left blank. X and YouTube appear only when a profile URL is saved.</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Instagram URL</label>
            <input
              type="text"
              value={formData.socialLinks.instagram}
              onChange={(e) => handleUpdateSocial('instagram', e.target.value)}
              className="w-full h-9 px-3 text-xs font-mono text-slate-800 bg-slate-50 border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Facebook URL</label>
            <input
              type="text"
              value={formData.socialLinks.facebook}
              onChange={(e) => handleUpdateSocial('facebook', e.target.value)}
              className="w-full h-9 px-3 text-xs font-mono text-slate-800 bg-slate-50 border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">X / Twitter URL</label>
            <input
              type="text"
              value={formData.socialLinks.twitter}
              onChange={(e) => handleUpdateSocial('twitter', e.target.value)}
              className="w-full h-9 px-3 text-xs font-mono text-slate-800 bg-slate-50 border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">YouTube URL</label>
            <input
              type="text"
              value={formData.socialLinks.youtube}
              onChange={(e) => handleUpdateSocial('youtube', e.target.value)}
              className="w-full h-9 px-3 text-xs font-mono text-slate-800 bg-slate-50 border border-slate-200 rounded-xl"
            />
          </div>
        </div>
      </div>

      {/* Navigation Columns (Company & Help) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Company Links */}
        <div className="admin-panel bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-4">
          <h2 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">
            3. Company Column Links
          </h2>
          <div className="space-y-3">
            {(formData.companyLinks || []).map((link, idx) => (
              <div key={link.id} className="flex items-center gap-2">
                <input
                  type="text"
                  value={link.label}
                  onChange={(e) => handleUpdateCompanyLink(idx, e.target.value, link.url)}
                  className="w-1/2 h-9 px-3 text-xs font-bold text-slate-800 bg-slate-50 border border-slate-200 rounded-xl"
                />
                <input
                  type="text"
                  value={link.url}
                  onChange={(e) => handleUpdateCompanyLink(idx, link.label, e.target.value)}
                  className="w-1/2 h-9 px-3 text-xs font-mono text-slate-600 bg-slate-50 border border-slate-200 rounded-xl"
                />
                <button type="button" onClick={() => toggleLink('companyLinks', idx)} title={link.enabled === false ? 'Show link' : 'Hide link'} className="p-2 text-slate-500 hover:text-purple-600 cursor-pointer">{link.enabled === false ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button>
                <button type="button" onClick={() => removeLink('companyLinks', idx)} title="Remove link" className="p-2 text-rose-500 hover:text-rose-700 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
              </div>
            ))}
          </div>
          <button type="button" onClick={() => addLink('companyLinks')} className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-purple-600 cursor-pointer"><Plus className="w-4 h-4" />Add company link</button>
        </div>

        {/* Help Links */}
        <div className="admin-panel bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-4">
          <h2 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">
            4. Help Column Links
          </h2>
          <div className="space-y-3">
            {(formData.helpLinks || []).map((link, idx) => (
              <div key={link.id} className="flex items-center gap-2">
                <input
                  type="text"
                  value={link.label}
                  onChange={(e) => handleUpdateHelpLink(idx, e.target.value, link.url)}
                  className="w-1/2 h-9 px-3 text-xs font-bold text-slate-800 bg-slate-50 border border-slate-200 rounded-xl"
                />
                <input
                  type="text"
                  value={link.url}
                  onChange={(e) => handleUpdateHelpLink(idx, link.label, e.target.value)}
                  className="w-1/2 h-9 px-3 text-xs font-mono text-slate-600 bg-slate-50 border border-slate-200 rounded-xl"
                />
                <button type="button" onClick={() => toggleLink('helpLinks', idx)} title={link.enabled === false ? 'Show link' : 'Hide link'} className="p-2 text-slate-500 hover:text-purple-600 cursor-pointer">{link.enabled === false ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button>
                <button type="button" onClick={() => removeLink('helpLinks', idx)} title="Remove link" className="p-2 text-rose-500 hover:text-rose-700 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
              </div>
            ))}
          </div>
          <button type="button" onClick={() => addLink('helpLinks')} className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-purple-600 cursor-pointer"><Plus className="w-4 h-4" />Add help link</button>
        </div>
      </div>

      <section className="admin-panel bg-white p-6 rounded-3xl border border-slate-200 space-y-4"><h2 className="text-base font-bold text-slate-900">Policies in the footer</h2><p className="text-xs text-slate-500 leading-6">These dedicated pages use the policy wording supplied by Farminix. Each page has a share button and a permanent link.</p><div className="grid gap-3">{policyPages.map(policy => <a key={policy.id} href={policy.path} target="_blank" rel="noopener noreferrer" className="text-sm text-purple-700 underline underline-offset-4">{policy.title} ↗</a>)}</div></section>

      {/* Save Changes Bottom Bar */}
      <div className="admin-panel bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <p className="text-xs text-slate-500 font-medium">
          Select Save &amp; Publish to publish footer changes to the main website.
        </p>
        <button
          onClick={() => { void handlePublish(); notifySaved(); }}
          className="w-full sm:w-auto px-6 py-2.5 bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-98"
        >
          <Check className="w-4 h-4" />
          <span>Save &amp; Publish Footer Changes</span>
        </button>
      </div>
    </div>
  );
};
