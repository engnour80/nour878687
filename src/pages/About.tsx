import { motion } from 'motion/react';
import { ShieldAlert, HeartHandshake, BookOpen } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';

export default function About() {
  const { settings } = useSettings();

  return (
    <div className="py-16 bg-slate-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h1 className="text-4xl font-bold text-slate-900 mb-4">عن {settings.site_title}</h1>
          <div className="w-24 h-1 bg-emerald-500 mx-auto rounded-full mb-8" />
          <p className="text-lg text-slate-600 leading-relaxed">
            {settings.about_text}
          </p>
        </motion.div>

        <div className="space-y-16">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="flex flex-col md:flex-row gap-8 items-center"
          >
            <div className="w-full md:w-1/2">
              <img 
                src="https://picsum.photos/seed/about1/600/400" 
                alt="طلاب يشاركون في المعرض" 
                className="rounded-2xl shadow-lg w-full object-cover aspect-video"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="w-full md:w-1/2 space-y-4">
              <div className="flex items-center gap-3 text-emerald-600 mb-2">
                <ShieldAlert className="w-6 h-6" />
                <h2 className="text-2xl font-bold text-slate-800">لماذا هذا المعرض؟</h2>
              </div>
              <p className="text-slate-600 leading-relaxed">
                يعتبر التطرف العنيف من أخطر التحديات التي تواجه المجتمعات الحديثة. فهو لا يهدد الأمن والاستقرار فحسب، بل يمزق النسيج الاجتماعي ويدمر مستقبل الأجيال القادمة. من هنا جاءت فكرة هذا المعرض لإعطاء الشباب صوتاً للتعبير عن رفضهم لكل أشكال العنف والتطرف.
              </p>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="flex flex-col md:flex-row-reverse gap-8 items-center"
          >
            <div className="w-full md:w-1/2">
              <img 
                src="https://picsum.photos/seed/about2/600/400" 
                alt="لوحات تعبر عن السلام" 
                className="rounded-2xl shadow-lg w-full object-cover aspect-video"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="w-full md:w-1/2 space-y-4">
              <div className="flex items-center gap-3 text-emerald-600 mb-2">
                <HeartHandshake className="w-6 h-6" />
                <h2 className="text-2xl font-bold text-slate-800">رسالتنا</h2>
              </div>
              <p className="text-slate-600 leading-relaxed">
                نسعى من خلال كل صورة معروضة إلى إيصال رسالة واضحة: "السلام يبدأ من داخلنا، والتسامح هو القوة الحقيقية". الصور التي التقطها الطلاب تعكس رؤيتهم لمجتمع خالٍ من الكراهية، وتؤكد على أهمية قبول الآخر والتعايش المشترك.
              </p>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 text-center"
          >
            <BookOpen className="w-12 h-12 text-emerald-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-slate-800 mb-4">دور التعليم والفن</h2>
            <p className="text-slate-600 leading-relaxed max-w-2xl mx-auto">
              نؤمن إيماناً راسخاً بأن التعليم والفن هما السلاحان الأقوى في مواجهة الأفكار المتطرفة. الفن يلامس القلوب قبل العقول، والتعليم ينير الدروب المظلمة. هذا المعرض هو ثمرة دمج هذين العنصرين لبناء وعي مجتمعي حصين.
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
