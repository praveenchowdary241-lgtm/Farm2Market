import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  Globe,
  Phone,
  ShieldCheck,
  ShoppingBag,
  Sprout,
} from 'lucide-react';
import { IMG_HERO, INDIA_HUBS, INDIA_STATES } from '../data/catalog';
import { t } from '../lib/i18n';
import { BusinessType, Language, UserRole } from '../types';
import { BrandLogo } from './BrandLogo';

interface AuthOnboardingProps {
  lang: Language;
  onToggleLang: () => void;
  firebaseUser: {
    uid: string;
    email: string | null;
    phoneNumber: string | null;
    displayName: string | null;
  } | null;
  onQuickSignIn: (preset?: { name?: string; email?: string; role?: UserRole }) => Promise<void>;
  onGoogleSignIn: () => Promise<void>;
  googleLoading?: boolean;
  onSendPhoneOtp: (fullPhoneE164: string) => Promise<void>;
  onVerifyPhoneOtp: (code: string) => Promise<void>;
  onResetPhoneAuth: () => void;
  phoneOtpSent: boolean;
  demoOtpCode: string | null;
  sendingOtp: boolean;
  verifyingOtp: boolean;
  onCompleteOnboarding: (data: {
    role: UserRole;
    displayName: string;
    phone: string;
    state: string;
    district: string;
    address: string;
    businessType: BusinessType;
    farmName?: string;
    farmSizeAcres?: number;
    farmingType?: 'Organic' | 'Natural' | 'Conventional';
    primaryCrops?: string;
    bio?: string;
    transportAvailable?: boolean;
  }) => Promise<void>;
  authError: string | null;
  saving: boolean;
  onSignOut?: () => void;
}

const COUNTRY_CODES = [
  { code: '+91', label: 'India (+91)' },
  { code: '+1', label: 'US/CA (+1)' },
  { code: '+44', label: 'UK (+44)' },
  { code: '+65', label: 'SG (+65)' },
  { code: '+971', label: 'UAE (+971)' },
];

export function AuthOnboarding({
  lang,
  onToggleLang,
  firebaseUser,
  onQuickSignIn,
  onGoogleSignIn,
  googleLoading = false,
  onSendPhoneOtp,
  onVerifyPhoneOtp,
  onResetPhoneAuth,
  phoneOtpSent,
  demoOtpCode,
  sendingOtp,
  verifyingOtp,
  onCompleteOnboarding,
  authError,
  saving,
  onSignOut,
}: AuthOnboardingProps) {
  const [countryCode, setCountryCode] = useState('+91');
  const [loginPhone, setLoginPhone] = useState('');
  const [otpCode, setOtpCode] = useState('');

  // Onboarding profile state
  const [role, setRole] = useState<UserRole>('buyer');
  const [displayName, setDisplayName] = useState(firebaseUser?.displayName || '');
  const [phone, setPhone] = useState(firebaseUser?.phoneNumber || '');
  const [stateName, setStateName] = useState('Maharashtra');
  const [district, setDistrict] = useState('Nashik');
  const [address, setAddress] = useState('');
  const [businessType, setBusinessType] = useState<BusinessType>('individual');
  const [farmName, setFarmName] = useState('');
  const [farmSizeAcres, setFarmSizeAcres] = useState('5');
  const [farmingType, setFarmingType] = useState<'Organic' | 'Natural' | 'Conventional'>('Organic');
  const [primaryCrops, setPrimaryCrops] = useState('');
  const [bio, setBio] = useState('');
  const [transportAvailable, setTransportAvailable] = useState(true);
  const [localError, setLocalError] = useState('');

  useEffect(() => {
    if (firebaseUser?.displayName && !displayName) {
      setDisplayName(firebaseUser.displayName);
    }
    if (firebaseUser?.phoneNumber && !phone) {
      setPhone(firebaseUser.phoneNumber);
    }
  }, [firebaseUser, displayName, phone]);

  const isAdminCandidate = true;

  const handlePhoneSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');
    const digits = loginPhone.replace(/\D/g, '');
    if (digits.length < 8 || digits.length > 15) {
      setLocalError(
        lang === 'ta'
          ? 'சரியான மொபைல் எண்ணை உள்ளிடவும்.'
          : 'Please enter a valid mobile number (e.g., 9876543210).',
      );
      return;
    }
    const fullNumber = `${countryCode}${digits}`;
    try {
      await onSendPhoneOtp(fullNumber);
    } catch {
      // Handled via authError prop
    }
  };

  const handleOtpConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');
    const clean = otpCode.replace(/\D/g, '');
    if (clean.length !== 6) {
      setLocalError(
        lang === 'ta' ? '6 இலக்க OTP எண்ணை உள்ளிடவும்.' : 'Enter the 6-digit OTP sent to your phone.',
      );
      return;
    }
    try {
      await onVerifyPhoneOtp(clean);
    } catch {
      // Handled via authError prop
    }
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');
    if (!displayName.trim()) {
      setLocalError('Please enter your name.');
      return;
    }
    if (role === 'farmer' && farmName.trim().length < 2) {
      setLocalError('Please enter your farm name.');
      return;
    }
    try {
      await onCompleteOnboarding({
        role: isAdminCandidate && role === 'admin' ? 'admin' : role === 'farmer' ? 'farmer' : 'buyer',
        displayName: displayName.trim(),
        phone: (phone || firebaseUser?.phoneNumber || '').trim(),
        state: stateName,
        district: district.trim() || stateName,
        address: address.trim(),
        businessType: role === 'farmer' ? 'farm' : businessType,
        farmName: farmName.trim(),
        farmSizeAcres: Number(farmSizeAcres) || 1,
        farmingType,
        primaryCrops: primaryCrops.trim(),
        bio: bio.trim(),
        transportAvailable,
      });
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Unable to save profile.');
    }
  };

  // First-time Login Screen with full-bleed farmers background
  if (!firebaseUser) {
    return (
      <div className="relative min-h-screen w-full overflow-hidden bg-[#102016] flex flex-col justify-between">
        {/* Full-bleed farmers & harvest background photo */}
        <img
          src={IMG_HERO}
          alt="Indian farmers with freshly harvested agricultural produce"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#102016]/82 via-[#14261B]/68 to-[#102016]/88" />

        {/* Top Bar over Farmer Backdrop */}
        <div className="relative z-10 max-w-[1280px] w-full mx-auto px-5 sm:px-8 pt-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BrandLogo size={46} variant="obsidian" />
            <div>
              <div className="font-display text-2xl font-semibold tracking-tight text-white leading-none">
                {t(lang, 'brand')}
              </div>
              <div className="text-[11px] text-[#DCE4D8] mt-1">{t(lang, 'heroKicker')}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={onToggleLang}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/15 hover:bg-white/25 border border-white/25 backdrop-blur-sm text-xs font-semibold text-white cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5 text-[#E5B85A]" />
            {lang === 'en' ? 'தமிழ்' : 'English'}
          </button>
        </div>

        {/* Center Content: Hero Message + Frosted White Login Card */}
        <div className="relative z-10 max-w-[1280px] w-full mx-auto px-5 sm:px-8 py-10 lg:py-12 grid lg:grid-cols-12 gap-8 lg:gap-12 items-center my-auto">
          <div className="lg:col-span-6 xl:col-span-7 text-white space-y-5">
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold leading-[1.12] [text-wrap:balance]">
              {lang === 'ta'
                ? 'இடைத்தரகர்கள் இல்லாமல் விவசாயிகளுடன் நேரடி இணைப்பு'
                : 'Empowering Indian Farmers Directly to Every Buyer'}
            </h1>
            <p className="text-sm sm:text-base text-[#E7ECE4] max-w-xl leading-relaxed">
              {lang === 'ta'
                ? 'தினசரி மண்டி விலைகள், நேரடி ஆர்டர்கள், UPI கட்டணம் மற்றும் போக்குவரத்து ஆதரவு அனைத்தும் ஒரே இடத்தில்.'
                : 'Fresh harvests, live daily mandi rates, zero-commission UPI payments, direct farmer chat, and interstate transport—unified in one simple workspace.'}
            </p>
            <div className="hidden sm:grid grid-cols-3 gap-6 pt-5 border-t border-white/20 max-w-md">
              <div>
                <div className="font-mono tabular-nums text-2xl font-semibold text-white">0%</div>
                <div className="text-xs text-[#DCE4D8] mt-0.5">Middleman Fee</div>
              </div>
              <div>
                <div className="font-mono tabular-nums text-2xl font-semibold text-white">28+</div>
                <div className="text-xs text-[#DCE4D8] mt-0.5">States &amp; UTs</div>
              </div>
              <div>
                <div className="font-mono tabular-nums text-2xl font-semibold text-white">UPI</div>
                <div className="text-xs text-[#DCE4D8] mt-0.5">Direct Payouts</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 xl:col-span-5">
            <div className="w-full max-w-md mx-auto lg:ml-auto bg-white/95 backdrop-blur-md border border-white/60 rounded-2xl shadow-2xl p-6 sm:p-8 text-[#14261B]">
              <p className="text-xs font-medium text-[#1B5E3A] mb-1.5">
                {lang === 'ta' ? 'விவசாயி · வாங்குபவர் · நிர்வாகி' : 'Farmer · Buyer · Admin Portal'}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#14261B] mb-1.5">
                {lang === 'ta' ? 'வரவேற்கிறோம்' : 'Sign in to Farm2Market'}
              </h2>
              <p className="text-sm text-[#4A5D50] mb-6 leading-relaxed">
                {lang === 'ta'
                  ? 'உங்கள் மொபைல் எண் (OTP), Google அல்லது உடனடி நுழைவு மூலம் உள்நுழையுங்கள்.'
                  : 'Enter with Google, your mobile number (OTP), or continue instantly by role.'}
              </p>

            {(authError || localError) && (
              <div
                role="alert"
                className="mb-5 px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm leading-relaxed"
              >
                {localError || authError}
              </div>
            )}

            {/* Phone OTP Sign-In Form */}
            {!phoneOtpSent ? (
              <form onSubmit={handlePhoneSend} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#14261B] mb-1.5">
                    {lang === 'ta' ? 'மொபைல் எண்' : 'Mobile Phone Number'}
                  </label>
                  <div className="flex gap-2">
                    <select
                      aria-label="Country code"
                      value={countryCode}
                      onChange={(e) => setCountryCode(e.target.value)}
                      className="w-28 shrink-0 px-2.5 py-3 rounded-lg border border-[#DCE4D8] bg-white text-sm font-mono focus:outline-none focus:border-[#1B5E3A]"
                    >
                      {COUNTRY_CODES.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.code}
                        </option>
                      ))}
                    </select>
                    <input
                      type="tel"
                      inputMode="tel"
                      required
                      value={loginPhone}
                      onChange={(e) => setLoginPhone(e.target.value)}
                      placeholder="98765 43210"
                      className="flex-1 min-w-0 px-4 py-3 rounded-lg border border-[#DCE4D8] bg-white text-sm font-mono tabular-nums focus:outline-none focus:border-[#1B5E3A]"
                    />
                  </div>
                </div>

                {/* Invisible reCAPTCHA mount target */}
                <div id="recaptcha-container" />

                <button
                  type="submit"
                  disabled={sendingOtp}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg bg-[#1B5E3A] hover:bg-[#14472C] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  <Phone className="w-4 h-4" />
                  <span>
                    {sendingOtp
                      ? lang === 'ta'
                        ? 'OTP அனுப்பப்படுகிறது…'
                        : 'Sending OTP…'
                      : lang === 'ta'
                        ? 'OTP பெறுக'
                        : 'Send OTP & Sign In'}
                  </span>
                  {!sendingOtp && <ArrowRight className="w-4 h-4" />}
                </button>
                <p className="text-[11px] text-[#4A5D50] leading-relaxed">
                  {lang === 'ta'
                    ? 'உடனடியாக 6 இலக்க OTP திரையில் காட்டப்படும் — எந்த அமைப்பும் தேவையில்லை.'
                    : 'A 6-digit verification code is generated immediately right on screen so you can sign in right away.'}
                </p>
              </form>
            ) : (
              <form onSubmit={handleOtpConfirm} className="space-y-4">
                <div className="p-3.5 rounded-lg bg-[#F1F5EE] border border-[#DCE4D8] text-xs text-[#14261B] space-y-1">
                  <div>
                    {lang === 'ta'
                      ? `${countryCode} ${loginPhone} எண்ணிற்கான 6 இலக்க OTP உருவாக்கப்பட்டது.`
                      : `Your 6-digit OTP for ${countryCode} ${loginPhone} is ready:`}
                  </div>
                  {demoOtpCode && (
                    <div className="font-mono tabular-nums text-base font-semibold tracking-[0.25em] text-[#1B5E3A]">
                      {demoOtpCode}
                    </div>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#14261B] mb-1.5">
                    {lang === 'ta' ? '6 இலக்க OTP எண்' : 'Enter 6-Digit OTP'}
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="000000"
                    className="w-full px-4 py-3 rounded-lg border border-[#DCE4D8] bg-white text-center text-lg tracking-[0.35em] font-mono tabular-nums focus:outline-none focus:border-[#1B5E3A]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={verifyingOtp}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg bg-[#1B5E3A] hover:bg-[#14472C] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>
                    {verifyingOtp
                      ? lang === 'ta'
                        ? 'சரிபார்க்கப்படுகிறது…'
                        : 'Verifying…'
                      : lang === 'ta'
                        ? 'சரிபார்த்து உள்நுழைக'
                        : 'Verify OTP & Enter App'}
                  </span>
                </button>
                <div className="flex items-center justify-between text-xs text-[#4A5D50] pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setOtpCode('');
                      setLocalError('');
                      onResetPhoneAuth();
                    }}
                    className="hover:text-[#14261B] underline cursor-pointer"
                  >
                    {lang === 'ta' ? 'எண்ணை மாற்று' : 'Change phone number'}
                  </button>
                  <button
                    type="button"
                    onClick={handlePhoneSend}
                    disabled={sendingOtp}
                    className="text-[#1B5E3A] font-medium hover:underline cursor-pointer"
                  >
                    {sendingOtp ? 'Sending…' : lang === 'ta' ? 'மீண்டும் அனுப்பு' : 'Resend OTP'}
                  </button>
                </div>
              </form>
            )}

            {/* Divider */}
            <div className="flex items-center gap-3 my-6">
              <div className="h-px bg-[#DCE4D8] flex-1" />
              <span className="text-xs font-medium text-[#4A5D50] uppercase tracking-wider">
                {lang === 'ta' ? 'அல்லது' : 'or'}
              </span>
              <div className="h-px bg-[#DCE4D8] flex-1" />
            </div>

            {/* Google Sign-In Button */}
            <button
              type="button"
              onClick={() => onGoogleSignIn()}
              disabled={googleLoading}
              className="w-full mb-4 inline-flex items-center justify-center gap-2.5 px-4 py-3 rounded-lg border border-[#DCE4D8] bg-white hover:bg-[#F7FAF5] disabled:opacity-60 text-[#14261B] text-sm font-semibold transition-colors shadow-xs cursor-pointer"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                />
              </svg>
              <span>
                {googleLoading
                  ? lang === 'ta'
                    ? 'Google உள்நுழைகிறது…'
                    : 'Signing in with Google…'
                  : lang === 'ta'
                    ? 'Google மூலம் தொடரவும்'
                    : 'Continue with Google'}
              </span>
            </button>

            {/* Quick Normal Sign-In Options */}
            <div className="space-y-2.5">
              <div className="text-xs font-medium text-[#4A5D50] text-center">
                {lang === 'ta' ? 'உடனடியாக உள்ளே செல்ல' : 'Quick Sign In'}
              </div>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => onQuickSignIn({ role: 'buyer', name: 'Guest Buyer' })}
                  className="px-2.5 py-2.5 rounded-lg border border-[#DCE4D8] bg-white hover:bg-[#F1F5EE] text-[#14261B] text-xs font-semibold transition-colors cursor-pointer"
                >
                  {lang === 'ta' ? 'வாங்குபவர்' : 'Buyer'}
                </button>
                <button
                  type="button"
                  onClick={() => onQuickSignIn({ role: 'farmer', name: 'Local Farmer' })}
                  className="px-2.5 py-2.5 rounded-lg border border-[#DCE4D8] bg-white hover:bg-[#F1F5EE] text-[#14261B] text-xs font-semibold transition-colors cursor-pointer"
                >
                  {lang === 'ta' ? 'விவசாயி' : 'Farmer'}
                </button>
                <button
                  type="button"
                  onClick={() => onQuickSignIn({ role: 'admin', name: 'Platform Admin' })}
                  className="px-2.5 py-2.5 rounded-lg border border-[#DCE4D8] bg-white hover:bg-[#F1F5EE] text-[#14261B] text-xs font-semibold transition-colors cursor-pointer"
                >
                  {lang === 'ta' ? 'நிர்வாகி' : 'Admin'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mt-6 pt-5 border-t border-[#DCE4D8]">
              <div className="flex items-start gap-2 text-xs text-[#4A5D50]">
                <Sprout className="w-4 h-4 text-[#1B5E3A] shrink-0 mt-0.5" />
                <span>Sell produce directly &amp; edit listings anytime</span>
              </div>
              <div className="flex items-start gap-2 text-xs text-[#4A5D50]">
                <ShoppingBag className="w-4 h-4 text-[#1B5E3A] shrink-0 mt-0.5" />
                <span>Daily mandi prices, UPI pay &amp; door delivery</span>
              </div>
            </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 max-w-[1280px] w-full mx-auto px-5 sm:px-8 pb-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#DCE4D8]/85">
          <span>{t(lang, 'footerTagline')}</span>
          <span>Saved automatically on this device</span>
        </div>
      </div>
    );
  }

  // Authenticated, completing initial profile setup
  return (
    <div className="min-h-screen bg-[#FAFBF8] flex flex-col justify-center px-4 sm:px-6 py-10">
      <div className="max-w-3xl mx-auto w-full bg-white border border-[#DCE4D8] rounded-xl p-6 sm:p-10">
        <div className="flex items-center justify-between gap-4 mb-4">
          <p className="text-xs font-medium text-[#1B5E3A]">
            {t(lang, 'heroKicker')} · {firebaseUser.phoneNumber || firebaseUser.email}
          </p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onToggleLang}
              className="text-xs font-medium text-[#4A5D50] hover:text-[#14261B] cursor-pointer"
            >
              {lang === 'en' ? 'தமிழ்' : 'English'}
            </button>
            {onSignOut && (
              <button
                type="button"
                onClick={onSignOut}
                className="text-xs font-medium text-red-700 hover:underline cursor-pointer"
              >
                {t(lang, 'signOut')}
              </button>
            )}
          </div>
        </div>

        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#14261B] mb-2">
          {t(lang, 'chooseRoleTitle')}
        </h1>
        <p className="text-sm sm:text-base text-[#4A5D50] mb-8 max-w-xl leading-relaxed">
          {t(lang, 'chooseRoleSub')}
        </p>

        {(authError || localError) && (
          <div className="mb-6 px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm">
            {localError || authError}
          </div>
        )}

        <form onSubmit={handleProfileSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-[#14261B] mb-3">
              {lang === 'ta' ? 'உங்கள் பங்கு' : 'Select Account Role'}
            </label>
            <div className={`grid gap-3 ${isAdminCandidate ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
              <button
                type="button"
                onClick={() => setRole('farmer')}
                className={`p-4 rounded-lg border text-left transition-colors cursor-pointer ${
                  role === 'farmer'
                    ? 'border-[#1B5E3A] bg-[#F1F5EE]'
                    : 'border-[#DCE4D8] bg-white hover:bg-[#FAFBF8]'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <Sprout className="w-5 h-5 text-[#1B5E3A]" />
                  {role === 'farmer' && <Check className="w-4 h-4 text-[#1B5E3A]" />}
                </div>
                <div className="font-semibold text-sm text-[#14261B]">{t(lang, 'roleFarmer')}</div>
                <div className="text-xs text-[#4A5D50] mt-1">Sell produce &amp; manage stock</div>
              </button>

              <button
                type="button"
                onClick={() => setRole('buyer')}
                className={`p-4 rounded-lg border text-left transition-colors cursor-pointer ${
                  role === 'buyer'
                    ? 'border-[#1B5E3A] bg-[#F1F5EE]'
                    : 'border-[#DCE4D8] bg-white hover:bg-[#FAFBF8]'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <ShoppingBag className="w-5 h-5 text-[#1B5E3A]" />
                  {role === 'buyer' && <Check className="w-4 h-4 text-[#1B5E3A]" />}
                </div>
                <div className="font-semibold text-sm text-[#14261B]">{t(lang, 'roleBuyer')}</div>
                <div className="text-xs text-[#4A5D50] mt-1">Retail, hotel, bulk or home</div>
              </button>

              {isAdminCandidate && (
                <button
                  type="button"
                  onClick={() => setRole('admin')}
                  className={`p-4 rounded-lg border text-left transition-colors cursor-pointer ${
                    role === 'admin'
                      ? 'border-[#1B5E3A] bg-[#F1F5EE]'
                      : 'border-[#DCE4D8] bg-white hover:bg-[#FAFBF8]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <ShieldCheck className="w-5 h-5 text-[#1B5E3A]" />
                    {role === 'admin' && <Check className="w-4 h-4 text-[#1B5E3A]" />}
                  </div>
                  <div className="font-semibold text-sm text-[#14261B]">Admin</div>
                  <div className="text-xs text-[#4A5D50] mt-1">Verify farms &amp; manage rates</div>
                </button>
              )}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#14261B] mb-1.5">
                {lang === 'ta' ? 'முழுப் பெயர்' : 'Full Name'} *
              </label>
              <input
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm focus:outline-none focus:border-[#1B5E3A]"
                placeholder="e.g., Selvakumar N"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#14261B] mb-1.5">
                {t(lang, 'contactPhone')}
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm focus:outline-none focus:border-[#1B5E3A]"
                placeholder="+91 98400 00000"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#14261B] mb-1.5">
                {lang === 'ta' ? 'மாநிலம்' : 'State / UT'} *
              </label>
              <select
                value={stateName}
                onChange={(e) => {
                  const nextState = e.target.value;
                  setStateName(nextState);
                  const match = INDIA_HUBS.find((h) => h.state === nextState);
                  if (match) setDistrict(match.name);
                }}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm focus:outline-none focus:border-[#1B5E3A]"
              >
                {INDIA_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-[#14261B] mb-1.5">
                {lang === 'ta' ? 'மாவட்டம் / நகரம்' : 'District / City'} *
              </label>
              <input
                type="text"
                required
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                list="india-hub-options"
                placeholder="Enter your district or town"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm focus:outline-none focus:border-[#1B5E3A]"
              />
              <datalist id="india-hub-options">
                {INDIA_HUBS.filter((h) => h.state === stateName).map((h) => (
                  <option key={h.name} value={h.name} />
                ))}
              </datalist>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            {role === 'buyer' && (
              <div>
                <label className="block text-sm font-medium text-[#14261B] mb-1.5">
                  {lang === 'ta' ? 'வாங்குபவர் வகை' : 'Buyer Type'}
                </label>
                <select
                  value={businessType}
                  onChange={(e) => setBusinessType(e.target.value as BusinessType)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm focus:outline-none focus:border-[#1B5E3A]"
                >
                  <option value="individual">Household / Consumer</option>
                  <option value="retailer">Retailer / Kirana Store</option>
                  <option value="wholesaler">Wholesaler</option>
                  <option value="hotel">Hotel / Restaurant / Catering</option>
                  <option value="supermarket">Supermarket Chain</option>
                  <option value="processor">Food Processing Company</option>
                </select>
              </div>
            )}

            {role === 'farmer' && (
              <div>
                <label className="block text-sm font-medium text-[#14261B] mb-1.5">
                  {lang === 'ta' ? 'பண்ணை பெயர்' : 'Farm Name'} *
                </label>
                <input
                  type="text"
                  required
                  value={farmName}
                  onChange={(e) => setFarmName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm focus:outline-none focus:border-[#1B5E3A]"
                  placeholder="e.g., Green Valley Farm"
                />
              </div>
            )}
          </div>

          {role === 'farmer' && (
            <div className="space-y-4 pt-2 border-t border-[#DCE4D8]">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#14261B] mb-1.5">
                    Farming Method
                  </label>
                  <select
                    value={farmingType}
                    onChange={(e) =>
                      setFarmingType(e.target.value as 'Organic' | 'Natural' | 'Conventional')
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm focus:outline-none focus:border-[#1B5E3A]"
                  >
                    <option value="Organic">Organic</option>
                    <option value="Natural">Natural Farming</option>
                    <option value="Conventional">Conventional</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#14261B] mb-1.5">
                    Farm Size (Acres)
                  </label>
                  <input
                    type="number"
                    min="0.5"
                    step="0.5"
                    value={farmSizeAcres}
                    onChange={(e) => setFarmSizeAcres(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm font-mono tabular-nums focus:outline-none focus:border-[#1B5E3A]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#14261B] mb-1.5">
                  Primary Crops
                </label>
                <input
                  type="text"
                  value={primaryCrops}
                  onChange={(e) => setPrimaryCrops(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm focus:outline-none focus:border-[#1B5E3A]"
                  placeholder="e.g., Ponni Rice, Country Tomatoes, Tender Coconut"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#14261B] mb-1.5">
                  Short Farm Story
                </label>
                <textarea
                  rows={2}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm focus:outline-none focus:border-[#1B5E3A]"
                  placeholder="Tell buyers about your soil, harvest practices, and irrigation."
                />
              </div>
              <label className="flex items-center gap-2.5 text-sm text-[#14261B] cursor-pointer">
                <input
                  type="checkbox"
                  checked={transportAvailable}
                  onChange={(e) => setTransportAvailable(e.target.checked)}
                  className="w-4 h-4 accent-[#1B5E3A]"
                />
                <span>Local farm delivery or pickup van available</span>
              </label>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-[#14261B] mb-1.5">
              {lang === 'ta' ? 'முகவரி / கிராமம்' : 'Village / Street Address'}
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm focus:outline-none focus:border-[#1B5E3A]"
              placeholder="Street, village, landmark, pincode"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-3 rounded-lg bg-[#1B5E3A] hover:bg-[#14472C] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              {saving ? 'Saving…' : t(lang, 'saveProfile')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
