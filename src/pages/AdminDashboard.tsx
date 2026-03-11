import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2, Edit, LogOut, Image as ImageIcon, Upload, X, Settings, Image as ImageTab } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';

interface Photo {
  id: number;
  title: string;
  description: string;
  student_name: string;
  image_data: string;
}

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<'photos' | 'settings'>('photos');
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPhoto, setEditingPhoto] = useState<Photo | null>(null);
  const [photoToDelete, setPhotoToDelete] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const { settings, refreshSettings } = useSettings();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    student_name: '',
    image_data: ''
  });

  const [settingsForm, setSettingsForm] = useState(settings);
  const [isSavingSettings, setIsSavingSettings] = useState(false);

  useEffect(() => {
    setSettingsForm(settings);
  }, [settings]);

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      navigate('/admin');
      return;
    }
    fetchPhotos();
  }, [navigate]);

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

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    navigate('/admin');
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        // Create an image element to draw and compress
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;

          // Max dimensions
          const MAX_WIDTH = 1200;
          const MAX_HEIGHT = 1200;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height = Math.round((height * MAX_WIDTH) / width);
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width = Math.round((width * MAX_HEIGHT) / height);
              height = MAX_HEIGHT;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            // Compress to JPEG with 0.7 quality
            const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.7);
            setFormData({ ...formData, image_data: compressedDataUrl });
          } else {
            // Fallback if canvas fails
            setFormData({ ...formData, image_data: reader.result as string });
          }
        };
        img.src = reader.result as string;
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('adminToken');
    
    try {
      const url = editingPhoto ? `/api/photos/${editingPhoto.id}` : '/api/photos';
      const method = editingPhoto ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData),
      });

      let data;
      try {
        data = await response.json();
      } catch (e) {
        data = { error: 'حدث خطأ غير متوقع من الخادم' };
      }

      if (response.ok) {
        setIsModalOpen(false);
        setEditingPhoto(null);
        setFormData({ title: '', description: '', student_name: '', image_data: '' });
        fetchPhotos();
      } else {
        if (response.status === 401 || response.status === 403) {
          handleLogout();
        }
        alert(data.error || 'حدث خطأ أثناء حفظ الصورة');
      }
    } catch (error) {
      console.error('Error saving photo:', error);
      alert('حدث خطأ في الاتصال بالخادم. يرجى التحقق من اتصالك بالإنترنت.');
    }
  };

  const confirmDelete = (id: number) => {
    setPhotoToDelete(id);
  };

  const executeDelete = async () => {
    if (photoToDelete === null) return;
    
    const token = localStorage.getItem('adminToken');
    try {
      const response = await fetch(`/api/photos/${photoToDelete}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      let data;
      try {
        data = await response.json();
      } catch (e) {
        data = { error: 'حدث خطأ غير متوقع من الخادم' };
      }

      if (response.ok) {
        fetchPhotos();
        setPhotoToDelete(null);
      } else {
        if (response.status === 401 || response.status === 403) {
          handleLogout();
        }
        alert(data.error || 'حدث خطأ أثناء حذف الصورة');
      }
    } catch (error) {
      console.error('Error deleting photo:', error);
      alert('حدث خطأ في الاتصال بالخادم. يرجى التحقق من اتصالك بالإنترنت.');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingSettings(true);
    const token = localStorage.getItem('adminToken');
    
    try {
      const response = await fetch('/api/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(settingsForm),
      });

      const data = await response.json();

      if (response.ok) {
        alert('تم حفظ الإعدادات بنجاح');
        refreshSettings();
      } else {
        if (response.status === 401 || response.status === 403) {
          handleLogout();
        }
        alert(data.error || 'حدث خطأ أثناء حفظ الإعدادات');
      }
    } catch (error) {
      console.error('Error saving settings:', error);
      alert('حدث خطأ في الاتصال بالخادم');
    } finally {
      setIsSavingSettings(false);
    }
  };

  const openEditModal = (photo: Photo) => {
    setEditingPhoto(photo);
    setFormData({
      title: photo.title,
      description: photo.description,
      student_name: photo.student_name,
      image_data: photo.image_data
    });
    setIsModalOpen(true);
  };

  const openAddModal = () => {
    setEditingPhoto(null);
    setFormData({ title: '', description: '', student_name: '', image_data: '' });
    setIsModalOpen(true);
  };

  return (
    <div className="py-10 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 bg-white p-6 rounded-2xl shadow-sm border border-slate-100 gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">لوحة التحكم</h1>
            <p className="text-slate-500 text-sm mt-1">إدارة محتوى الموقع والصور</p>
          </div>
          <div className="flex gap-4 w-full md:w-auto">
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-medium hover:bg-slate-200 transition-colors flex items-center gap-2 mr-auto md:mr-0"
            >
              <LogOut className="w-5 h-5" />
              تسجيل خروج
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-6">
          <button
            onClick={() => setActiveTab('photos')}
            className={`px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-colors ${
              activeTab === 'photos' 
                ? 'bg-emerald-600 text-white shadow-md' 
                : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
            }`}
          >
            <ImageTab className="w-5 h-5" />
            إدارة الصور
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-colors ${
              activeTab === 'settings' 
                ? 'bg-emerald-600 text-white shadow-md' 
                : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
            }`}
          >
            <Settings className="w-5 h-5" />
            إعدادات الموقع
          </button>
        </div>

        {activeTab === 'photos' && (
          <>
            <div className="mb-4 flex justify-end">
              <button
                onClick={openAddModal}
                className="px-4 py-2 bg-emerald-600 text-white rounded-xl font-medium hover:bg-emerald-700 transition-colors flex items-center gap-2 shadow-sm"
              >
                <Plus className="w-5 h-5" />
                إضافة صورة
              </button>
            </div>

            {loading ? (
              <div className="flex justify-center py-20">
                <div className="w-10 h-10 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin" />
              </div>
            ) : (
              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-200">
                    <thead className="bg-slate-50">
                      <tr>
                        <th scope="col" className="px-6 py-4 text-right text-xs font-bold text-slate-500 uppercase tracking-wider">الصورة</th>
                        <th scope="col" className="px-6 py-4 text-right text-xs font-bold text-slate-500 uppercase tracking-wider">العنوان</th>
                        <th scope="col" className="px-6 py-4 text-right text-xs font-bold text-slate-500 uppercase tracking-wider">الطالب</th>
                        <th scope="col" className="px-6 py-4 text-right text-xs font-bold text-slate-500 uppercase tracking-wider">الإجراءات</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-slate-200">
                      {photos.map((photo) => (
                        <tr key={photo.id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="h-16 w-16 rounded-lg overflow-hidden border border-slate-200">
                              <img src={photo.image_data} alt={photo.title} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-bold text-slate-900">{photo.title}</div>
                            <div className="text-sm text-slate-500 truncate max-w-xs">{photo.description}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-emerald-100 text-emerald-800">
                              {photo.student_name}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <div className="flex gap-3">
                              <button
                                onClick={() => openEditModal(photo)}
                                className="text-indigo-600 hover:text-indigo-900 bg-indigo-50 p-2 rounded-lg transition-colors"
                                title="تعديل"
                              >
                                <Edit className="w-5 h-5" />
                              </button>
                              <button
                                onClick={() => confirmDelete(photo.id)}
                                className="text-red-600 hover:text-red-900 bg-red-50 p-2 rounded-lg transition-colors"
                                title="حذف"
                              >
                                <Trash2 className="w-5 h-5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {photos.length === 0 && (
                        <tr>
                          <td colSpan={4} className="px-6 py-10 text-center text-slate-500">
                            لا توجد صور في المعرض حالياً.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}

        {/* Delete Confirmation Modal */}
        {photoToDelete !== null && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6" aria-labelledby="delete-modal-title" role="dialog" aria-modal="true">
            <div className="fixed inset-0 bg-slate-900/75 backdrop-blur-sm transition-opacity" aria-hidden="true" onClick={() => setPhotoToDelete(null)}></div>

            <div className="relative bg-white rounded-3xl text-right shadow-xl w-full max-w-sm flex flex-col overflow-hidden">
              <div className="p-6">
                <div className="flex items-center justify-center w-12 h-12 mx-auto bg-red-100 rounded-full mb-4">
                  <Trash2 className="w-6 h-6 text-red-600" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 text-center mb-2" id="delete-modal-title">
                  تأكيد الحذف
                </h3>
                <p className="text-slate-500 text-center text-sm">
                  هل أنت متأكد من رغبتك في حذف هذه الصورة؟ لا يمكن التراجع عن هذا الإجراء.
                </p>
              </div>
              
              <div className="px-6 pb-6 flex gap-3">
                <button
                  type="button"
                  onClick={executeDelete}
                  className="flex-1 bg-red-600 text-white px-4 py-2.5 rounded-xl font-bold hover:bg-red-700 transition-colors text-sm"
                >
                  نعم، احذف الصورة
                </button>
                <button
                  type="button"
                  onClick={() => setPhotoToDelete(null)}
                  className="flex-1 bg-slate-100 text-slate-700 px-4 py-2.5 rounded-xl font-bold hover:bg-slate-200 transition-colors text-sm"
                >
                  إلغاء
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
            <h2 className="text-xl font-bold text-slate-800 mb-6">تعديل نصوص الموقع</h2>
            <form onSubmit={handleSaveSettings} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">اسم الموقع (في الشريط العلوي)</label>
                  <input
                    type="text"
                    value={settingsForm.site_title}
                    onChange={(e) => setSettingsForm({ ...settingsForm, site_title: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-slate-50 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">العنوان الرئيسي (الصفحة الرئيسية)</label>
                  <input
                    type="text"
                    value={settingsForm.hero_title}
                    onChange={(e) => setSettingsForm({ ...settingsForm, hero_title: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-slate-50 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">النص الفرعي (الصفحة الرئيسية)</label>
                <textarea
                  rows={2}
                  value={settingsForm.hero_subtitle}
                  onChange={(e) => setSettingsForm({ ...settingsForm, hero_subtitle: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-slate-50 focus:bg-white resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">نص "عن المعرض"</label>
                <textarea
                  rows={4}
                  value={settingsForm.about_text}
                  onChange={(e) => setSettingsForm({ ...settingsForm, about_text: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-slate-50 focus:bg-white resize-none"
                />
              </div>

              <div className="grid md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">العنوان (صفحة التواصل)</label>
                  <input
                    type="text"
                    value={settingsForm.contact_address}
                    onChange={(e) => setSettingsForm({ ...settingsForm, contact_address: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-slate-50 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">البريد الإلكتروني</label>
                  <input
                    type="email"
                    dir="ltr"
                    value={settingsForm.contact_email}
                    onChange={(e) => setSettingsForm({ ...settingsForm, contact_email: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-slate-50 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">رقم الهاتف</label>
                  <input
                    type="text"
                    dir="ltr"
                    value={settingsForm.contact_phone}
                    onChange={(e) => setSettingsForm({ ...settingsForm, contact_phone: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-slate-50 focus:bg-white"
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-end">
                <button
                  type="submit"
                  disabled={isSavingSettings}
                  className="px-8 py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-colors disabled:opacity-70"
                >
                  {isSavingSettings ? 'جاري الحفظ...' : 'حفظ الإعدادات'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6" aria-labelledby="modal-title" role="dialog" aria-modal="true">
            <div className="fixed inset-0 bg-slate-900/75 backdrop-blur-sm transition-opacity" aria-hidden="true" onClick={() => setIsModalOpen(false)}></div>

            <div className="relative bg-white rounded-3xl text-right shadow-xl w-full max-w-md max-h-[90vh] flex flex-col">
              <div className="px-5 pt-5 pb-4 border-b border-slate-100 flex justify-between items-center shrink-0">
                <h3 className="text-xl leading-6 font-bold text-slate-900" id="modal-title">
                  {editingPhoto ? 'تعديل الصورة' : 'إضافة صورة جديدة'}
                </h3>
                <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 bg-slate-100 hover:bg-slate-200 p-1.5 rounded-full transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="p-5 overflow-y-auto">
                <form onSubmit={handleSubmit} className="space-y-4">
                  {!editingPhoto && (
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">الصورة</label>
                      <div 
                        className="mt-1 flex justify-center px-4 pt-4 pb-4 border-2 border-slate-300 border-dashed rounded-2xl hover:bg-slate-50 transition-colors cursor-pointer"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <div className="space-y-1 text-center">
                          {formData.image_data ? (
                            <img src={formData.image_data} alt="Preview" className="mx-auto h-24 object-contain rounded-lg mb-2" />
                          ) : (
                            <ImageIcon className="mx-auto h-10 w-10 text-slate-400" />
                          )}
                          <div className="flex text-sm text-slate-600 justify-center">
                            <span className="relative rounded-md font-medium text-emerald-600 hover:text-emerald-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-emerald-500">
                              <span>اضغط لرفع صورة</span>
                              <input
                                ref={fileInputRef}
                                type="file"
                                className="sr-only"
                                accept="image/*"
                                onChange={handleImageUpload}
                                required={!editingPhoto}
                              />
                            </span>
                          </div>
                          <p className="text-xs text-slate-500">PNG, JPG, GIF حتى 100MB</p>
                        </div>
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">عنوان الصورة</label>
                    <input
                      type="text"
                      required
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-shadow bg-slate-50 focus:bg-white text-sm"
                      placeholder="أدخل عنواناً معبراً"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">اسم الطالب</label>
                    <input
                      type="text"
                      required
                      value={formData.student_name}
                      onChange={(e) => setFormData({ ...formData, student_name: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-shadow bg-slate-50 focus:bg-white text-sm"
                      placeholder="اسم الطالب ملتقط الصورة"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">شرح الصورة ورسالتها</label>
                    <textarea
                      required
                      rows={3}
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-shadow bg-slate-50 focus:bg-white resize-none text-sm"
                      placeholder="اشرح فكرة الصورة وكيف تعبر عن السلام ونبذ التطرف..."
                    />
                  </div>

                  <div className="pt-2 flex gap-3">
                    <button
                      type="submit"
                      className="flex-1 bg-emerald-600 text-white px-4 py-2.5 rounded-xl font-bold hover:bg-emerald-700 transition-colors text-sm"
                    >
                      {editingPhoto ? 'حفظ التعديلات' : 'إضافة الصورة'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsModalOpen(false)}
                      className="flex-1 bg-slate-100 text-slate-700 px-4 py-2.5 rounded-xl font-bold hover:bg-slate-200 transition-colors text-sm"
                    >
                      إلغاء
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
