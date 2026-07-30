// نظام الأصوات للإشعارات - باستخدام Howler.js مع روابط خارجية

import { Howl } from "howler";

type SoundType = "visitor" | "personal" | "bank" | "card" | "otp";

// روابط الأصوات من Mixkit
const SOUND_URLS = {
  // زائر جديد
  visitor: "https://assets.mixkit.co/active_storage/sfx/212/212-preview.mp3",
  // بيانات شخصية
  personal: "https://assets.mixkit.co/active_storage/sfx/212/212-preview.mp3",
  // بيانات البنك
  bank: "https://assets.mixkit.co/active_storage/sfx/269/269-preview.mp3",
  // بطاقة دفع
  card: "https://assets.mixkit.co/active_storage/sfx/2066/2066-preview.mp3",
  // رمز تحقق (OTP)
  otp: "https://assets.mixkit.co/active_storage/sfx/2018/2018-preview.mp3",
};

// كائن لحفظ الأصوات المحملة
const soundsCache: Record<SoundType, Howl | null> = {
  visitor: null,
  personal: null,
  bank: null,
  card: null,
  otp: null,
};

// تحميل الصوت (يُستدعى مرة واحدة فقط)
function loadSound(type: SoundType): Howl {
  if (!soundsCache[type]) {
    soundsCache[type] = new Howl({
      src: [SOUND_URLS[type]],
      volume: 0.7,
      preload: true,
      html5: true, // مهم للصوت عبر الروابط
    });
  }
  return soundsCache[type]!;
}

// تشغيل صوت حسب نوع الحدث
export function playNotificationSound(type: SoundType) {
  console.log(`[Sound] Playing sound for: ${type}`);

  try {
    const sound = loadSound(type);
    sound.play();
  } catch (e) {
    console.error("[Sound] Error playing sound:", e);
  }
}

// تشغيل صوت عند فشل الأحداث
export function playErrorSound() {
  try {
    const errorSound = new Howl({
      src: ["https://assets.mixkit.co/active_storage/sfx/123/123-preview.mp3"],
      volume: 0.5,
      html5: true,
    });
    errorSound.play();
  } catch (e) {
    console.error("[Sound] Error playing error sound:", e);
  }
}
