import { useState, useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../store/db';
import { Settings, CheckCircle, Book, Calendar, Sparkles, Lock, Save, X, Edit3, Plus, Trash2, Upload } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import styles from './Profile.module.css';

const STICKERS = ['✨', '🌸', '🎀', '🧸', '🍭', '👒', '🎐', '🍰', '🦢', '☁️'];
const PRESET_STICKERS = ['📌', '✨', '🎀', '🧸', '🦢', '🍒', '🍋', '🌷', '🦋', '🧸'];

const PRESET_IMAGES = [
  { url: 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?q=80&w=600&auto=format&fit=crop', label: 'Corazón 💖' },
  { url: 'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?q=80&w=600&auto=format&fit=crop', label: 'Abrazo 🤗' },
  { url: 'https://images.unsplash.com/photo-1490730141103-6cac27aaab94?q=80&w=600&auto=format&fit=crop', label: 'Atardecer 🌅' },
  { url: 'https://images.unsplash.com/photo-1475669698648-2f144fcaaeb1?q=80&w=600&auto=format&fit=crop', label: 'Flores 🌸' },
];

export function Profile() {
  // Settings state in local storage
  const [nickname, setNickname] = useState('Preciosa');
  const [avatarUrl, setAvatarUrl] = useState('https://i.pinimg.com/736x/8f/3e/6b/8f3e6bb6adfc2c2901dbfa153fb50942.jpg');
  const [pin, setPin] = useState('0000');
  
  const [isEditing, setIsEditing] = useState(false);
  const [tempNickname, setTempNickname] = useState('');
  const [tempAvatarUrl, setTempAvatarUrl] = useState('');
  const [tempPin, setTempPin] = useState('');

  // Memory Wall state
  const [showAddMemory, setShowAddMemory] = useState(false);
  const [newMemoryUrl, setNewMemoryUrl] = useState('');
  const [newMemoryCaption, setNewMemoryCaption] = useState('');
  const [newMemoryDate, setNewMemoryDate] = useState(new Date().toISOString().split('T')[0]);
  const [newMemorySticker, setNewMemorySticker] = useState('📌');
  
  // Real-time stats from IndexedDB
  const journalCount = useLiveQuery(() => db.journalEntries.count()) ?? 0;
  const completedTasksCount = useLiveQuery(() => db.tasks.filter(t => t.isCompleted).count()) ?? 0;
  const moodCount = useLiveQuery(() => db.moodEntries.count()) ?? 0;
  const memories = useLiveQuery(() => db.memories.orderBy('timestamp').reverse().toArray()) ?? [];

  // Load from LocalStorage on mount
  useEffect(() => {
    const savedName = localStorage.getItem('profile_nickname');
    const savedAvatar = localStorage.getItem('profile_avatar');
    const savedPin = localStorage.getItem('profile_pin');

    if (savedName) setNickname(savedName);
    if (savedAvatar) setAvatarUrl(savedAvatar);
    if (savedPin) setPin(savedPin);
  }, []);

  const handleOpenEdit = () => {
    setTempNickname(nickname);
    setTempAvatarUrl(avatarUrl);
    setTempPin(pin);
    setIsEditing(true);
  };

  const handleSaveSettings = () => {
    const cleanedName = tempNickname.trim() || 'Preciosa';
    const cleanedAvatar = tempAvatarUrl.trim() || 'https://i.pinimg.com/736x/8f/3e/6b/8f3e6bb6adfc2c2901dbfa153fb50942.jpg';
    const cleanedPin = tempPin.trim().substring(0, 4) || '0000';

    setNickname(cleanedName);
    setAvatarUrl(cleanedAvatar);
    setPin(cleanedPin);

    localStorage.setItem('profile_nickname', cleanedName);
    localStorage.setItem('profile_avatar', cleanedAvatar);
    localStorage.setItem('profile_pin', cleanedPin);

    setIsEditing(false);
  };

  const handleSaveMemory = async () => {
    const img = newMemoryUrl.trim() || PRESET_IMAGES[0].url;
    const caption = newMemoryCaption.trim() || 'Un momento feliz ✨';
    
    await db.memories.add({
      timestamp: Date.now(),
      imageUrl: img,
      caption: caption,
      date: newMemoryDate,
      sticker: newMemorySticker
    });

    setNewMemoryUrl('');
    setNewMemoryCaption('');
    setNewMemoryDate(new Date().toISOString().split('T')[0]);
    setNewMemorySticker('📌');
    setShowAddMemory(false);
  };

  const handleDeleteMemory = async (id: number) => {
    if (confirm('¿Quieres eliminar este recuerdo de tu muro, chaparrita? 📸')) {
      await db.memories.delete(id);
    }
  };

  // Helper to compress and convert devices images to Base64 on-the-fly
  const handleDeviceImageUpload = (e: React.ChangeEvent<HTMLInputElement>, target: 'avatar' | 'memory') => {
    const file = e.target.files?.[0];
    if (!file) return;

    const maxSize = target === 'avatar' ? 300 : 800; // Resizing sizes to prevent high DB load
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxSize) {
            height = Math.round((height * maxSize) / width);
            width = maxSize;
          }
        } else {
          if (height > maxSize) {
            width = Math.round((width * maxSize) / height);
            height = maxSize;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          // Compress as lightweight jpeg
          const base64 = canvas.toDataURL('image/jpeg', 0.7);
          if (target === 'avatar') {
            setTempAvatarUrl(base64);
          } else {
            setNewMemoryUrl(base64);
          }
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  // Helper to detect if pasted URL is not a direct image resource (e.g. Pinterest/Instagram page)
  const isNotDirectLink = (url: string) => {
    if (!url) return false;
    // Don't flag direct base64 data URLs
    if (url.startsWith('data:image/')) return false;
    const cleanUrl = url.trim().toLowerCase();
    return (
      cleanUrl.includes('pinterest.com/pin') ||
      cleanUrl.includes('pin.it') ||
      cleanUrl.includes('instagram.com') ||
      cleanUrl.includes('vsco.co') ||
      (!cleanUrl.match(/\.(jpeg|jpg|gif|png|webp|svg)/) && !cleanUrl.includes('i.pinimg.com'))
    );
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1 className="serif-text">Tu Rinconcito 🌸</h1>
        <p className={styles.subtitle}>Tu espacio personalizado, ojitos preciosos. Mira todo lo que has logrado.</p>
      </header>

      <div className={styles.mainLayout}>
        {/* PROFILE CARD */}
        <section className={`${styles.profileCard} glass-panel-darker`}>
          <div className={styles.avatarWrapper}>
            <img 
              src={avatarUrl} 
              alt="Foto de perfil" 
              className={styles.avatarImg} 
              onError={(e) => { 
                (e.target as HTMLImageElement).src = 'https://i.pinimg.com/736x/8f/3e/6b/8f3e6bb6adfc2c2901dbfa153fb50942.jpg'; 
              }}
            />
          </div>
          <h2 className={`${styles.nickname} serif-text`}>{nickname}</h2>
          <p className={styles.role}>El amor de mi vida ✨</p>
          
          <button className={`${styles.editBtn} hover-lift`} onClick={handleOpenEdit}>
            <Settings size={18} /> Ajustes
          </button>
        </section>

        {/* STATS AND STICKERS GRID */}
        <div className={styles.detailsGroup}>
          {/* STATS ROW */}
          <section className={`${styles.statsSection} glass-panel`}>
            <div className={styles.statBox}>
              <div className={`${styles.statIcon} ${styles.pinkBg}`}><Book size={20} /></div>
              <div className={styles.statInfo}>
                <span className={styles.statVal}>{journalCount}</span>
                <span className={styles.statLabel}>Diarios escritos</span>
              </div>
            </div>
            
            <div className={styles.statBox}>
              <div className={`${styles.statIcon} ${styles.greenBg}`}><CheckCircle size={20} /></div>
              <div className={styles.statInfo}>
                <span className={styles.statVal}>{completedTasksCount}</span>
                <span className={styles.statLabel}>Tareas hechas</span>
              </div>
            </div>

            <div className={styles.statBox}>
              <div className={`${styles.statIcon} ${styles.brownBg}`}><Calendar size={20} /></div>
              <div className={styles.statInfo}>
                <span className={styles.statVal}>{moodCount}</span>
                <span className={styles.statLabel}>Vibras anotadas</span>
              </div>
            </div>
          </section>

          {/* STICKER ALBUM */}
          <section className={`${styles.albumSection} glass-panel-darker`}>
            <div className={styles.albumHeader}>
              <Sparkles size={18} className={styles.accentIcon} />
              <h3 className={`${styles.albumTitle} serif-text`}>Álbum de Stickers</h3>
            </div>
            <p className={styles.albumDesc}>
              Completa pendientes en tu planificador para desbloquear stickers, chaparrita. ({Math.min(completedTasksCount, STICKERS.length)} / {STICKERS.length} desbloqueados)
            </p>

            <div className={styles.stickersGrid}>
              {STICKERS.map((sticker, index) => {
                const isUnlocked = index < completedTasksCount;
                return (
                  <div
                    key={index}
                    className={`${styles.stickerSlot} ${isUnlocked ? styles.slotUnlocked : styles.slotLocked}`}
                  >
                    {isUnlocked ? (
                      <motion.span 
                        className={styles.stickerEmoji}
                        whileHover={{ scale: 1.25, rotate: 10 }}
                      >
                        {sticker}
                      </motion.span>
                    ) : (
                      <span className={styles.stickerLocked}>
                        <Lock size={16} className={styles.lockSticker} />
                      </span>
                    )}
                    <span className={styles.stickerNum}>#{index + 1}</span>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>

      {/* POLAROID MEMORIES WALL */}
      <section className={`${styles.memoriesSection} glass-panel-darker`}>
        <div className={styles.memoriesHeader}>
          <div className={styles.memTitleBox}>
            <Sparkles size={20} className={styles.accentIcon} />
            <h2 className="serif-text">Muro de Recuerdos 📸</h2>
          </div>
          <button className={`${styles.addMemoryBtn} hover-lift`} onClick={() => setShowAddMemory(true)}>
            <Plus size={16} /> Añadir Recuerdo
          </button>
        </div>
        <p className={styles.memoriesDesc}>
          Nuestros momentos favoritos congelados en el tiempo, chaparrita. 💖
        </p>

        {memories.length === 0 ? (
          <div className={styles.emptyMemories}>
            <p>Aún no hay fotos en tu muro de recuerdos, ojitos preciosos. ¡Agrega la primera! 🧸💞</p>
          </div>
        ) : (
          <div className={styles.polaroidGrid}>
            {memories.map((mem, index) => {
              const rotation = index % 3 === 0 ? -2 : index % 3 === 1 ? 3 : -1;
              return (
                <motion.div
                  key={mem.id}
                  className={`${styles.polaroidCard} hover-lift`}
                  style={{ rotate: rotation }}
                  whileHover={{ scale: 1.04, rotate: 0, zIndex: 10 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                >
                  <div className={styles.polaroidSticker}>{mem.sticker}</div>
                  <div className={styles.polaroidImageWrapper}>
                    <img 
                      src={mem.imageUrl} 
                      alt={mem.caption} 
                      className={styles.polaroidImage} 
                      onError={(e) => { 
                        (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?q=80&w=600&auto=format&fit=crop'; 
                      }}
                    />
                  </div>
                  <div className={styles.polaroidCaption}>
                    <p className={`${styles.captionText} serif-text`}>{mem.caption}</p>
                    <span className={styles.captionDate}>{mem.date}</span>
                  </div>
                  <button
                    className={styles.deleteMemoryBtn}
                    onClick={() => handleDeleteMemory(mem.id!)}
                    title="Eliminar este recuerdo"
                  >
                    <Trash2 size={13} />
                  </button>
                </motion.div>
              );
            })}
          </div>
        )}
      </section>

      {/* PROFILE EDIT MODAL */}
      <AnimatePresence>
        {isEditing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={styles.modalOverlay}
            onClick={() => setIsEditing(false)}
          >
            <motion.div
              initial={{ y: 50, scale: 0.9, opacity: 0 }}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              exit={{ y: 50, scale: 0.9, opacity: 0 }}
              className={`${styles.editModal} glass-panel`}
              onClick={(e) => e.stopPropagation()}
            >
              <div className={styles.modalHeader}>
                <h3 className={`${styles.modalTitle} serif-text`}>Tu rinconcito 🎀</h3>
                <button className={styles.closeBtn} onClick={() => setIsEditing(false)}>
                  <X size={18} />
                </button>
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>
                  <Edit3 size={14} /> ¿Cómo quieres que te llame, chaparrita?
                </label>
                <input
                  type="text"
                  value={tempNickname}
                  onChange={(e) => setTempNickname(e.target.value)}
                  className={styles.input}
                  maxLength={15}
                  placeholder="Ej. Preciosa, Chaparrita, Mi amor..."
                />
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>
                  🖼️ Foto de Perfil (Enlace o Sube tu archivo)
                </label>
                <div className={styles.uploadRow}>
                  <input
                    type="text"
                    value={tempAvatarUrl.startsWith('data:image/') ? '📷 Foto de tus archivos' : tempAvatarUrl}
                    onChange={(e) => setTempAvatarUrl(e.target.value)}
                    className={styles.input}
                    placeholder="Pegar enlace de imagen..."
                    disabled={tempAvatarUrl.startsWith('data:image/')}
                  />
                  {tempAvatarUrl.startsWith('data:image/') ? (
                    <button 
                      type="button" 
                      className={styles.clearUploadBtn}
                      onClick={() => setTempAvatarUrl('')}
                      title="Quitar foto"
                    >
                      <X size={16} />
                    </button>
                  ) : (
                    <label className={styles.fileUploadLabel}>
                      <Upload size={16} />
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleDeviceImageUpload(e, 'avatar')}
                        className={styles.fileInputHidden}
                      />
                    </label>
                  )}
                </div>
                {isNotDirectLink(tempAvatarUrl) && (
                  <p className={styles.helperWarning}>
                    💡 <b>Tip de amor propio:</b> Has pegado un enlace de página de Pinterest, Instagram o VSCO. Para que cargue perfecto, mantén presionado (o haz clic derecho) sobre la imagen misma y selecciona <b>"Copiar dirección de imagen"</b> (el enlace directo debe venir de i.pinimg.com, cdn o terminar en .jpg, .png).
                  </p>
                )}
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>
                  <Lock size={14} /> PIN de Acceso a "Mi Mind" (4 dígitos)
                </label>
                <input
                  type="password"
                  value={tempPin}
                  onChange={(e) => setTempPin(e.target.value.replace(/\D/g, '').substring(0, 4))}
                  className={styles.input}
                  maxLength={4}
                  pattern="\d*"
                  inputMode="numeric"
                  placeholder="Ej. 0000"
                />
              </div>

              <div className={styles.modalActions}>
                <button className={`${styles.saveAction} hover-lift`} onClick={handleSaveSettings}>
                  <Save size={16} /> Guardar mis cambios 🌸
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ADD MEMORY MODAL */}
      <AnimatePresence>
        {showAddMemory && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={styles.modalOverlay}
            onClick={() => setShowAddMemory(false)}
          >
            <motion.div
              initial={{ y: 50, scale: 0.9, opacity: 0 }}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              exit={{ y: 50, scale: 0.9, opacity: 0 }}
              className={`${styles.editModal} glass-panel`}
              onClick={(e) => e.stopPropagation()}
            >
              <div className={styles.modalHeader}>
                <h3 className="serif-text">Añadir Recuerdo Hermoso 📸</h3>
                <button className={styles.closeBtn} onClick={() => setShowAddMemory(false)}>
                  <X size={18} />
                </button>
              </div>

              {/* Presets Row */}
              <div className={styles.formGroup}>
                <label className={styles.label}>🌸 Presets Lindos de Imagen</label>
                <div className={styles.presetImagesGrid}>
                  {PRESET_IMAGES.map((img) => (
                    <button
                      key={img.label}
                      type="button"
                      className={`${styles.presetBtn} ${newMemoryUrl === img.url ? styles.presetActive : ''}`}
                      onClick={() => setNewMemoryUrl(img.url)}
                    >
                      <img src={img.url} alt={img.label} className={styles.presetThumb} />
                      <span className={styles.presetLabel}>{img.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>🖼️ Foto del Recuerdo (Enlace o Sube tu archivo)</label>
                <div className={styles.uploadRow}>
                  <input
                    type="text"
                    value={newMemoryUrl.startsWith('data:image/') ? '📷 Foto de tus archivos' : newMemoryUrl}
                    onChange={(e) => setNewMemoryUrl(e.target.value)}
                    className={styles.input}
                    placeholder="Pegar enlace de imagen..."
                    disabled={newMemoryUrl.startsWith('data:image/')}
                  />
                  {newMemoryUrl.startsWith('data:image/') ? (
                    <button 
                      type="button" 
                      className={styles.clearUploadBtn}
                      onClick={() => setNewMemoryUrl('')}
                      title="Quitar foto"
                    >
                      <X size={16} />
                    </button>
                  ) : (
                    <label className={styles.fileUploadLabel}>
                      <Upload size={16} />
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleDeviceImageUpload(e, 'memory')}
                        className={styles.fileInputHidden}
                      />
                    </label>
                  )}
                </div>
                {isNotDirectLink(newMemoryUrl) && (
                  <p className={styles.helperWarning}>
                    💡 <b>Tip de amor propio:</b> Has pegado un enlace de página de Pinterest, Instagram o VSCO. Para que cargue perfecto, mantén presionado (o haz clic derecho) sobre la imagen misma y selecciona <b>"Copiar dirección de imagen"</b> (el enlace directo debe venir de i.pinimg.com, cdn o terminar en .jpg, .png).
                  </p>
                )}
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>📝 ¿Qué pasó en este momento? (Frase/Título)</label>
                <input
                  type="text"
                  value={newMemoryCaption}
                  onChange={(e) => setNewMemoryCaption(e.target.value)}
                  className={styles.input}
                  maxLength={50}
                  placeholder="Ej. Nuestra cena bajo la lluvia 🌧️❤️"
                />
              </div>

              <div className={styles.formGroup} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label className={styles.label}>📅 Fecha</label>
                  <input
                    type="date"
                    value={newMemoryDate}
                    onChange={(e) => setNewMemoryDate(e.target.value)}
                    className={styles.input}
                  />
                </div>
                <div>
                  <label className={styles.label}>📌 Pin / Sticker</label>
                  <select
                    value={newMemorySticker}
                    onChange={(e) => setNewMemorySticker(e.target.value)}
                    className={styles.input}
                    style={{ background: 'white' }}
                  >
                    {PRESET_STICKERS.map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className={styles.modalActions}>
                <button className={`${styles.saveAction} hover-lift`} onClick={handleSaveMemory}>
                  <Save size={16} /> Colgar en mi Muro 📸
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
