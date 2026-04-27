import { useState, useRef, useEffect } from 'react';
import { useAuth } from '@/_core/hooks/useAuth';
import { trpc } from '@/lib/trpc';
import { Pencil, Check, X, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface InlineEditableProps {
  contentKey: string;
  defaultValue: string;
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'span' | 'div';
  className?: string;
  multiline?: boolean;
}

export function InlineEditable({
  contentKey,
  defaultValue,
  as: Tag = 'span',
  className,
  multiline = false,
}: InlineEditableProps) {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin' || user?.role === 'super_admin';
  
  const utils = trpc.useUtils();
  const { data: serverContent } = trpc.content.getByKey.useQuery({ key: contentKey });
  const content = serverContent || defaultValue;
  
  const updateMutation = trpc.content.update.useMutation({
    onSuccess: () => {
      utils.content.getByKey.invalidate({ key: contentKey });
      utils.content.getAll.invalidate();
      toast.success('Contenido actualizado');
    },
    onError: () => {
      toast.error('Error al actualizar el contenido');
    },
  });

  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(content);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { setEditValue(content); }, [content]);

  useEffect(() => {
    if (isEditing) {
      const el = multiline ? textareaRef.current : inputRef.current;
      el?.focus();
      if (!multiline && inputRef.current) inputRef.current.select();
    }
  }, [isEditing, multiline]);

  const handleSave = () => {
    if (editValue.trim() === '') {
      toast.error('El contenido no puede estar vacío');
      return;
    }
    updateMutation.mutate({ key: contentKey, value: editValue });
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditValue(content);
    setIsEditing(false);
  };

  if (!isAdmin) {
    return <Tag className={className}>{content}</Tag>;
  }

  if (isEditing) {
    return (
      <div className={cn('relative inline-block w-full', className)}>
        {multiline && (
          <textarea
            ref={textareaRef}
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            rows={3}
            className="w-full px-3 py-2 text-sm bg-yellow-50 border-2 border-primary rounded-md outline-none resize-none"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && e.ctrlKey) handleSave();
              if (e.key === 'Escape') handleCancel();
            }}
          />
        )}
        {!multiline && (
          <input
            ref={inputRef}
            type="text"
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            className="w-full px-2 py-1 text-sm bg-yellow-50 border-2 border-primary rounded outline-none"
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSave();
              if (e.key === 'Escape') handleCancel();
            }}
          />
        )}
        <span className="absolute -right-16 top-0 flex gap-1 z-10">
          <button
            onClick={handleSave}
            disabled={updateMutation.isPending}
            className="p-1 bg-green-500 text-white rounded hover:bg-green-600"
            title="Guardar"
          >
            {updateMutation.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : <Check className="w-3 h-3" />}
          </button>
          <button
            onClick={handleCancel}
            className="p-1 bg-red-500 text-white rounded hover:bg-red-600"
            title="Cancelar"
          >
            <X className="w-3 h-3" />
          </button>
        </span>
      </div>
    );
  }

  return (
    <div className="relative group inline-block">
      <Tag className={cn('transition-all', className)}>{content}</Tag>
      <button
        onClick={() => setIsEditing(true)}
        className="absolute -right-6 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity p-1 bg-primary/10 hover:bg-primary hover:text-primary-foreground rounded text-primary"
        title="Editar contenido"
      >
        <Pencil className="w-3 h-3" />
      </button>
    </div>
  );
}
