import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { User, Loader2, Award } from 'lucide-react';

interface Photo {
  id: number;
  student_name: string;
}

export default function Students() {
  const [students, setStudents] = useState<{ name: string; count: number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const response = await fetch('/api/photos');
        const data: Photo[] = await response.json();
        
        const studentCounts = data.reduce((acc, photo) => {
          acc[photo.student_name] = (acc[photo.student_name] || 0) + 1;
          return acc;
        }, {} as Record<string, number>);

        const sortedStudents = Object.entries(studentCounts)
          .map(([name, count]) => ({ name, count }))
          .sort((a, b) => b.count - a.count);

        setStudents(sortedStudents);
      } catch (error) {
        console.error('Error fetching students:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStudents();
  }, []);

  return (
    <div className="py-16 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold text-slate-900 mb-4">الطلاب المشاركون</h1>
          <div className="w-24 h-1 bg-emerald-500 mx-auto rounded-full mb-8" />
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            نفخر بمشاركة هؤلاء الطلاب المبدعين الذين ساهموا بأعمالهم الفنية لنشر رسالة السلام والتسامح.
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <Loader2 className="w-10 h-10 text-emerald-500 animate-spin" />
          </div>
        ) : students.length === 0 ? (
          <div className="text-center py-20 text-slate-500">
            <p className="text-xl">لا يوجد طلاب مشاركين حتى الآن.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {students.map((student, index) => (
              <motion.div
                key={student.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow flex flex-col items-center text-center"
              >
                <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mb-4 text-emerald-600">
                  <User className="w-10 h-10" />
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">{student.name}</h3>
                <div className="flex items-center gap-2 text-sm text-slate-500 bg-slate-50 px-3 py-1 rounded-full">
                  <Award className="w-4 h-4 text-emerald-500" />
                  <span>{student.count} {student.count === 1 ? 'صورة مشاركة' : 'صور مشاركة'}</span>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
