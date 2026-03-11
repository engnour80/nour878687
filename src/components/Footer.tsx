import { Link } from 'react-router-dom';
import { useSettings } from '../context/SettingsContext';

export default function Footer() {
  const { settings } = useSettings();

  return (
    <footer className="bg-slate-900 text-slate-300 py-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="text-center md:text-right">
            <h3 className="text-xl font-bold text-white mb-2">{settings.site_title}</h3>
            <p className="text-sm max-w-md">
              {settings.hero_subtitle}
            </p>
          </div>
          
          <div className="flex flex-col items-center md:items-start gap-2">
            <h4 className="text-white font-medium mb-1">روابط سريعة</h4>
            <div className="flex gap-4 text-sm">
              <Link to="/gallery" className="hover:text-emerald-400 transition-colors">المعرض</Link>
              <Link to="/about" className="hover:text-emerald-400 transition-colors">عن المبادرة</Link>
              <Link to="/contact" className="hover:text-emerald-400 transition-colors">تواصل معنا</Link>
              <Link to="/admin" className="hover:text-emerald-400 transition-colors">إدارة المعرض</Link>
            </div>
          </div>
        </div>
        
        <div className="border-t border-slate-800 mt-8 pt-8 text-center text-sm">
          <p>&copy; {new Date().getFullYear()} {settings.site_title}. جميع الحقوق محفوظة.</p>
        </div>
      </div>
    </footer>
  );
}
