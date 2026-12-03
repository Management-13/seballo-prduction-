import React, { useState, useEffect } from 'react';
import { MessageSquare, Star, Send, CheckCircle2 } from 'lucide-react';
import type { CommentItem } from '../types';
import { Card4D } from './Card4D';

export const CommunityWall: React.FC = () => {
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [name, setName] = useState('');
  const [role, setRole] = useState('Cliente de Eventos');
  const [commentText, setCommentText] = useState('');
  const [rating, setRating] = useState<number>(5);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const loadComments = async () => {
    try {
      const resp = await fetch('/api/comments');
      if (resp.ok) {
        const list = (await resp.json()) as CommentItem[];
        setComments(list);
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadComments();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !commentText.trim()) {
      setErrorMsg('Por favor escribe tu nombre y tu comentario.');
      return;
    }

    setErrorMsg('');
    setIsSubmitting(true);

    try {
      const resp = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          role,
          text: commentText.trim(),
          stars: rating,
        }),
      });
      const json = (await resp.json()) as CommentItem & { error?: string };
      if (!resp.ok) {
        setErrorMsg(json.error || 'No se pudo publicar el comentario.');
        return;
      }

      setComments((prev) => [json, ...prev]);
      setName('');
      setCommentText('');
      setRating(5);
      setIsSubmitted(true);
      setTimeout(() => setIsSubmitted(false), 5000);
    } catch {
      setErrorMsg('Error de conexión con el servidor.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="comentarios" className="w-full space-y-8">
      <div className="pb-2 border-b border-white/10">
        <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-amber-400 mb-1">
          <MessageSquare className="w-4 h-4" />
          <span>OPINIONES & TESTIMONIOS REALES</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-black text-white font-['Unbounded',sans-serif]">
          Comentarios De Clientes Y Oyentes
        </h2>
        <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
          Testimonios reales guardados en la plataforma sobre nuestra radio y producciones
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {comments.map((c) => (
          <Card4D
            key={c.id}
            glowColor="rgba(251, 191, 36, 0.2)"
            className="bg-slate-900/85 border border-white/10 hover:border-amber-400/40 rounded-3xl p-6 flex flex-col justify-between shadow-xl"
          >
            <div className="space-y-3">
              <div className="flex items-center gap-1 text-amber-400">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${i < c.stars ? 'fill-amber-400 text-amber-400' : 'text-slate-600'}`}
                  />
                ))}
              </div>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed italic">
                "{c.text}"
              </p>
            </div>

            <div className="pt-4 mt-4 border-t border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-rose-500 to-amber-500 flex items-center justify-center text-white font-bold text-xs uppercase shadow-md">
                  {c.name.charAt(0)}
                </div>
                <div>
                  <div className="text-sm font-bold text-white leading-tight">{c.name}</div>
                  <div className="text-[11px] text-slate-400">{c.role} · {c.date}</div>
                </div>
              </div>
            </div>
          </Card4D>
        ))}
      </div>

      <div className="max-w-2xl mx-auto bg-slate-900/90 border border-white/15 rounded-3xl p-6 sm:p-8 shadow-2xl">
        <h3 className="text-xl font-bold text-white font-['Unbounded',sans-serif]">
          Deja Tu Comentario
        </h3>
        <p className="text-xs text-slate-400 mt-1">
          Comparte tu experiencia real con Seballo Productions y nuestra emisora.
        </p>

        {isSubmitted && (
          <div className="mt-4 p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>¡Gracias por tu comentario! Quedó guardado en el portal.</span>
          </div>
        )}

        {errorMsg && (
          <div className="mt-4 p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs font-semibold">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">Tu Nombre</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej: Ana Gómez"
                className="w-full bg-slate-950 border border-white/15 focus:border-rose-500 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">¿Eres cliente u oyente?</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full bg-slate-950 border border-white/15 focus:border-rose-500 rounded-xl px-4 py-2.5 text-xs text-white outline-none"
              >
                <option value="Cliente de Eventos">Cliente de Eventos</option>
                <option value="Oyente Fiel de Radio">Oyente Fiel de Radio</option>
                <option value="Artista Promocionado">Artista Promocionado</option>
                <option value="Visitante del Portal">Visitante del Portal</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">Tu Calificación</label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setRating(val)}
                  className="p-1 transition-transform hover:scale-125 focus:outline-none"
                  aria-label={`${val} estrellas`}
                >
                  <Star
                    className={`w-6 h-6 ${val <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-600'}`}
                  />
                </button>
              ))}
              <span className="text-xs text-amber-300 font-bold ml-2">{rating} de 5 estrellas</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">Tu Comentario o Testimonio</label>
            <textarea
              rows={3}
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Cuéntanos cómo fue tu experiencia..."
              className="w-full bg-slate-950 border border-white/15 focus:border-rose-500 rounded-xl p-3.5 text-xs text-white placeholder-slate-500 outline-none resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-rose-600 to-amber-500 hover:from-rose-500 hover:to-amber-400 text-white font-bold text-xs py-3 rounded-xl shadow-lg disabled:opacity-60"
          >
            <Send className="w-4 h-4" />
            <span>{isSubmitting ? 'Guardando...' : 'Publicar Mi Comentario'}</span>
          </button>
        </form>
      </div>
    </section>
  );
};
