import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, Image as ImageIcon, Shield, Users } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';

export default function Home() {
  const { settings } = useSettings();

  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)]">
      {/* Hero Section */}
      <section className="relative flex-grow flex items-center justify-center bg-slate-900 py-20 lg:py-32 overflow-hidden">
        <div className="absolute inset-0 z-0 opacity-30">
          <img 
            src="https://picsum.photos/seed/peace/1920/1080?blur=4" 
            alt="Background" 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/60 to-transparent" />
        </div>
        
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-4xl md:text-6xl font-bold text-white mb-6 leading-tight"
          >
            {settings.hero_title}
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg md:text-2xl text-slate-300 mb-10 max-w-2xl mx-auto leading-relaxed"
          >
            {settings.hero_subtitle}
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Link 
              to="/gallery" 
              className="px-8 py-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-full font-medium text-lg transition-all flex items-center justify-center gap-2"
            >
              <ImageIcon className="w-5 h-5" />
              تصفح المعرض
            </Link>
            <Link 
              to="/about" 
              className="px-8 py-4 bg-white/10 hover:bg-white/20 text-white backdrop-blur-sm rounded-full font-medium text-lg transition-all flex items-center justify-center gap-2"
            >
              <Shield className="w-5 h-5" />
              تعرف على المبادرة
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">رسالتنا من خلال الفن</h2>
            <div className="w-24 h-1 bg-emerald-500 mx-auto rounded-full" />
          </div>
          
          <div className="grid md:grid-cols-3 gap-10">
            <div className="text-center p-6 rounded-2xl bg-slate-50 border border-slate-100 hover:shadow-lg transition-shadow">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Shield className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-3">التوعية والحماية</h3>
              <p className="text-slate-600 leading-relaxed">
                نستخدم الصورة كأداة قوية لتسليط الضوء على مخاطر التطرف العنيف وكيفية حماية مجتمعنا منه.
              </p>
            </div>
            
            <div className="text-center p-6 rounded-2xl bg-slate-50 border border-slate-100 hover:shadow-lg transition-shadow">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <ImageIcon className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-3">التعبير الفني</h3>
              <p className="text-slate-600 leading-relaxed">
                نوفر مساحة آمنة للطلاب للتعبير عن أفكارهم ومشاعرهم تجاه قضايا السلام والتعايش السلمي.
              </p>
            </div>
            
            <div className="text-center p-6 rounded-2xl bg-slate-50 border border-slate-100 hover:shadow-lg transition-shadow">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Users className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-3">المشاركة المجتمعية</h3>
              <p className="text-slate-600 leading-relaxed">
                نؤمن بأن التغيير يبدأ من الشباب، ولذلك نشركهم بشكل مباشر في صياغة رسائل السلام.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
