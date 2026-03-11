import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Loader2, Search } from 'lucide-react';

interface Photo {
  id: number;
  title: string;
  description: string;
  student_name: string;
  image_data: string;
}

export default function Gallery() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchPhotos();
  }, []);

  const fetchPhotos = async () => {
    try {
      const response = await fetch('/api/photos');
      const data = await response.json();
      setPhotos(data);
    } catch (error) {
      console.error('Error fetching photos:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredPhotos = photos.filter(photo => 
    photo.title.includes(searchTerm) || 
    photo.student_name.includes(searchTerm) ||
    photo.description.includes(searchTerm)
  );

  return (
    <div className="py-16 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-slate-900 mb-4">معرض الصور</h1>
          <div className="w-24 h-1 bg-emerald-500 mx-auto rounded-full mb-8" />
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            تصفح أعمال الطلاب التي تعبر عن رؤيتهم للسلام ورفضهم للتطرف العنيف.
          </p>
        </div>

        {/* Search Bar */}
        <div className="max-w-md mx-auto mb-12 relative">
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-slate-400" />
          </div>
          <input
            type="text"
            placeholder="ابحث عن صورة، طالب، أو كلمة مفتاحية..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="block w-full pl-3 pr-10 py-3 border border-slate-200 rounded-xl leading-5 bg-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-shadow shadow-sm"
          />
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <Loader2 className="w-10 h-10 text-emerald-500 animate-spin" />
          </div>
        ) : filteredPhotos.length === 0 ? (
          <div className="text-center py-20 text-slate-500">
            <p className="text-xl">لم يتم العثور على صور مطابقة للبحث.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredPhotos.map((photo, index) => (
              <motion.div
                key={photo.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="group bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-100 cursor-pointer hover:shadow-xl transition-all duration-300"
                onClick={() => setSelectedPhoto(photo)}
              >
                <div className="aspect-square overflow-hidden relative">
                  <img
                    src={photo.image_data}
                    alt={photo.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-6">
                    <span className="text-white font-medium">عرض التفاصيل</span>
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-bold text-slate-800 mb-2">{photo.title}</h3>
                  <p className="text-sm text-emerald-600 font-medium">بعدسة: {photo.student_name}</p>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {selectedPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/90 backdrop-blur-sm"
            onClick={() => setSelectedPhoto(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl overflow-hidden max-w-5xl w-full max-h-[90vh] flex flex-col md:flex-row shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-full md:w-2/3 bg-slate-100 flex items-center justify-center relative">
                <button
                  onClick={() => setSelectedPhoto(null)}
                  className="absolute top-4 right-4 p-2 bg-white/50 hover:bg-white rounded-full text-slate-800 transition-colors z-10 md:hidden"
                >
                  <X className="w-6 h-6" />
                </button>
                <img
                  src={selectedPhoto.image_data}
                  alt={selectedPhoto.title}
                  className="max-w-full max-h-[60vh] md:max-h-[90vh] object-contain"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="w-full md:w-1/3 p-8 flex flex-col relative overflow-y-auto">
                <button
                  onClick={() => setSelectedPhoto(null)}
                  className="absolute top-4 left-4 p-2 text-slate-400 hover:text-slate-800 transition-colors hidden md:block"
                >
                  <X className="w-6 h-6" />
                </button>
                
                <h2 className="text-3xl font-bold text-slate-900 mb-2 mt-4 md:mt-0">{selectedPhoto.title}</h2>
                <p className="text-emerald-600 font-medium mb-6">الطالب: {selectedPhoto.student_name}</p>
                
                <div className="w-12 h-1 bg-slate-200 rounded-full mb-6" />
                
                <div className="prose prose-slate">
                  <p className="text-slate-600 leading-relaxed text-lg">
                    {selectedPhoto.description}
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
