import React, { createContext, useContext, useState, useEffect } from 'react';

interface Settings {
  site_title: string;
  hero_title: string;
  hero_subtitle: string;
  about_text: string;
  contact_address: string;
  contact_email: string;
  contact_phone: string;
}

const defaultSettings: Settings = {
  site_title: 'معرض عدسة السلام',
  hero_title: 'معرض عدسة السلام الطلابي',
  hero_subtitle: 'مبادرة فنية بعدسة الطلاب للتوعية بمخاطر التطرف العنيف وبناء مجتمع متسامح ينبذ الكراهية.',
  about_text: 'معرض "عدسة السلام" هو مبادرة طلابية رائدة تهدف إلى استخدام الفن والتصوير الفوتوغرافي كأداة فعالة للتوعية بمخاطر التطرف العنيف وتعزيز قيم التسامح والتعايش السلمي في المجتمع.',
  contact_address: 'مدرسة الأمل الثانوية، شارع السلام، المدينة',
  contact_email: 'contact@peace-lens.edu',
  contact_phone: '+964 123 456 7890'
};

const SettingsContext = createContext<{ settings: Settings; refreshSettings: () => void }>({
  settings: defaultSettings,
  refreshSettings: () => {}
});

export const SettingsProvider = ({ children }: { children: React.ReactNode }) => {
  const [settings, setSettings] = useState<Settings>(defaultSettings);

  const refreshSettings = async () => {
    try {
      const res = await fetch('/api/settings');
      if (res.ok) {
        const data = await res.json();
        setSettings({ ...defaultSettings, ...data });
      }
    } catch (error) {
      console.error('Failed to fetch settings', error);
    }
  };

  useEffect(() => {
    refreshSettings();
  }, []);

  return (
    <SettingsContext.Provider value={{ settings, refreshSettings }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => useContext(SettingsContext);
