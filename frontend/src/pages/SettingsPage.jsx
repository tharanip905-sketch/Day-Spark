import { useEffect, useState } from 'react';
import { HeartPulse, Lock, Moon, Palette, Save, User } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const THEME_MODES = [
  {
    id: 'crimson',
    label: 'Crimson Noir',
    desc: 'Near Black #0B080A + Crimson #8B1221 aura',
    swatch: 'from-[#0B080A] via-[#24060B] to-[#8B1221]',
  },
  {
    id: 'burgundy',
    label: 'Deep Burgundy',
    desc: 'Rich #24060B velvet burgundy depth',
    swatch: 'from-[#24060B] via-[#450A14] to-[#8B1221]',
  },
  {
    id: 'obsidian',
    label: 'Obsidian Rose',
    desc: 'Ultra-dark high contrast focus mode',
    swatch: 'from-[#070506] via-[#0B080A] to-[#24060B]',
  },
];

export default function SettingsPage() {
  const { user, updateProfile } = useAuth();
  const { showToast } = useToast();

  const [fullName, setFullName] = useState('');
  const [roleTitle, setRoleTitle] = useState('');
  const [bio, setBio] = useState('');
  const [themeSettings, setThemeSettings] = useState({
    mode: 'crimson',
    accentGlow: true,
    compactMode: false,
    animations: true,
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    if (user) {
      setFullName(user.fullName || '');
      setRoleTitle(user.roleTitle || '');
      setBio(user.bio || '');
      const savedMode = user.themeSettings?.mode;
      const normalizedMode =
        savedMode === 'burgundy' || savedMode === 'obsidian' ? savedMode : 'crimson';
      setThemeSettings({
        mode: normalizedMode,
        accentGlow: user.themeSettings?.accentGlow ?? true,
        compactMode: user.themeSettings?.compactMode ?? false,
        animations: user.themeSettings?.animations ?? true,
      });
    }
  }, [user]);

  const handleSaveProfileAndTheme = async (e) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      showToast('Full name must be at least 2 characters.', 'error');
      return;
    }

    setSavingProfile(true);
    try {
      await updateProfile({
        fullName: fullName.trim(),
        roleTitle: roleTitle.trim(),
        bio: bio.trim(),
        themeSettings,
      });
      showToast('Profile and Crimson theme settings saved!');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update settings.', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleQuickThemeToggle = async (nextTheme) => {
    setThemeSettings(nextTheme);
    try {
      await updateProfile({ themeSettings: nextTheme });
      showToast('Crimson theme preference applied!');
    } catch {
      showToast('Could not save theme preference.', 'error');
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      showToast('New password must be at least 6 characters.', 'error');
      return;
    }

    setSavingPassword(true);
    try {
      await api.put('/auth/change-password', { currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      showToast('Password updated securely!');
    } catch (err) {
      showToast(err.response?.data?.message || 'Password update failed.', 'error');
    } finally {
      setSavingPassword(false);
    }
  };

  const handleSeedDemo = async () => {
    try {
      const { data } = await api.post('/tasks/seed');
      showToast(data.message);
    } catch {
      showToast('Could not load sample care data.', 'error');
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      <form
        onSubmit={handleSaveProfileAndTheme}
        className="xl:col-span-7 glass-card rounded-3xl p-6 space-y-5"
      >
        <div className="flex items-center gap-3 pb-4 border-b border-white/10">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#8B1221]/30 border border-[#E6495E]/45 text-white">
            <User className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Patient &amp; Care Profile</h2>
            <p className="text-xs text-neutral-400">
              Manage your MediTask identity, care role, and bio
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1.5">
              Full Name
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-input"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              value={user?.email || ''}
              disabled
              className="mt-input opacity-60 cursor-not-allowed"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1.5">
            Care Role / Headline
          </label>
          <input
            type="text"
            value={roleTitle}
            onChange={(e) => setRoleTitle(e.target.value)}
            placeholder="e.g., Patient Care Coordinator"
            className="mt-input"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1.5">
            Health Goals &amp; Bio
          </label>
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            rows={3}
            className="mt-input resize-none"
            placeholder="Share your care priorities or health focus..."
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={handleSeedDemo}
            className="crimson-outline-btn rounded-xl px-4 py-2.5 text-xs font-semibold inline-flex items-center gap-2"
          >
            <HeartPulse className="h-3.5 w-3.5 text-[#E6495E]" />
            Load Sample Care Tasks
          </button>

          <button
            type="submit"
            disabled={savingProfile}
            className="crimson-btn rounded-xl px-6 py-2.5 text-sm inline-flex items-center gap-2"
          >
            <Save className="h-4 w-4" />
            {savingProfile ? 'Saving...' : 'Save Profile & Settings'}
          </button>
        </div>
      </form>

      <div className="xl:col-span-5 space-y-6">
        <div className="glass-card rounded-3xl p-6 space-y-5">
          <div className="flex items-center gap-3 pb-4 border-b border-white/10">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#8B1221]/30 border border-[#E6495E]/45 text-white">
              <Palette className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Crimson Theme Settings</h2>
              <p className="text-xs text-neutral-400">Customize dark burgundy &amp; red glow</p>
            </div>
          </div>

          <div className="space-y-2.5">
            {THEME_MODES.map((mode) => {
              const active = themeSettings.mode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => handleQuickThemeToggle({ ...themeSettings, mode: mode.id })}
                  className={`w-full rounded-2xl p-3.5 text-left border flex items-center gap-3.5 transition-all ${
                    active
                      ? 'border-[#E6495E] bg-[#8B1221]/25 shadow-crimson-sm'
                      : 'border-[#8B1221]/30 bg-[#0B080A]/55 hover:border-[#E6495E]/50'
                  }`}
                >
                  <div
                    className={`h-10 w-10 rounded-xl bg-gradient-to-br ${mode.swatch} border border-white/20 shrink-0 flex items-center justify-center`}
                  >
                    <Moon className="h-4 w-4 text-[#E6495E]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-white">{mode.label}</p>
                    <p className="text-xs text-neutral-400">{mode.desc}</p>
                  </div>
                  {active && (
                    <span className="rounded-full bg-[#8B1221] border border-[#E6495E]/60 px-2.5 py-0.5 text-[10px] font-bold text-white">
                      Active
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="space-y-3 pt-2 border-t border-white/10">
            {[
              {
                key: 'accentGlow',
                label: 'Crimson Red Glow Effects',
                desc: 'Enable subtle red shadows on buttons and hover cards',
              },
              {
                key: 'compactMode',
                label: 'Compact Interface Density',
                desc: 'Slightly tighter typography across panels',
              },
              {
                key: 'animations',
                label: 'Smooth UI Transitions',
                desc: 'Animated progress bars and hover lifts',
              },
            ].map((item) => (
              <label
                key={item.key}
                className="flex items-center justify-between gap-3 cursor-pointer rounded-xl bg-[#0B080A]/55 px-3.5 py-2.5 border border-[#8B1221]/25 hover:border-[#E6495E]/45"
              >
                <div>
                  <p className="text-sm font-medium text-white">{item.label}</p>
                  <p className="text-xs text-neutral-400">{item.desc}</p>
                </div>
                <input
                  type="checkbox"
                  checked={Boolean(themeSettings[item.key])}
                  onChange={(e) =>
                    handleQuickThemeToggle({
                      ...themeSettings,
                      [item.key]: e.target.checked,
                    })
                  }
                  className="h-4 w-4 rounded border-[#8B1221] bg-[#0B080A] accent-[#8B1221]"
                />
              </label>
            ))}
          </div>
        </div>

        <form onSubmit={handleChangePassword} className="glass-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-white/10">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#8B1221]/30 border border-[#E6495E]/45 text-white">
              <Lock className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Security &amp; Password</h2>
              <p className="text-xs text-neutral-400">Update your account password</p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1.5">
              Current Password
            </label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="mt-input"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-300 mb-1.5">
              New Password
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              minLength={6}
              className="mt-input"
              required
            />
          </div>

          <button
            type="submit"
            disabled={savingPassword}
            className="crimson-outline-btn w-full rounded-xl py-2.5 text-xs font-bold"
          >
            {savingPassword ? 'Updating Password...' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
}
