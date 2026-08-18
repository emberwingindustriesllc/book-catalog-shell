import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import * as store from '../store';

// Schema for book creation/editing
const bookSchema = z.object({
  sku: z.string().trim().min(1, 'SKU is required'),
  title: z.string().trim().min(1, 'Title is required'),
  author: z.string().trim().min(1, 'Author is required'),
  price: z.coerce.number().min(0, 'Price must be 0 or greater'),
  stock: z.coerce.number().int().min(0, 'Stock must be 0 or greater'),
  category: z.string().optional(),
  description: z.string().optional(),
});

type BookFormData = z.infer<typeof bookSchema>;

interface Props {
  book: { id: string; sku: string; title: string; author: string; price: number; stock: number; category: string | null; description: string } | null;
  categoryOptions: { id: string; name: string }[];
  onClose: () => void;
}

export function BookForm({ book, categoryOptions, onClose }: Props) {
  const isEdit = book !== null;
  const title = isEdit ? `Edit Book: ${book.sku}` : 'Add New Book';

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<BookFormData>({
    resolver: zodResolver(bookSchema),
    defaultValues: isEdit
      ? {
          sku: book.sku,
          title: book.title,
          author: book.author,
          price: book.price,
          stock: book.stock,
          category: book.category || '',
          description: book.description || '',
        }
      : {
          sku: '',
          title: '',
          author: '',
          price: 0,
          stock: 0,
          category: '',
          description: '',
        },
    mode: 'onChange',
  });

  const onSubmit = (data: BookFormData) => {
    const cleanData = {
      sku: data.sku.trim(),
      title: data.title.trim(),
      author: data.author.trim(),
      price: data.price,
      stock: data.stock,
      category: (data.category && data.category.trim()) || null,
      description: data.description ? data.description.trim() : '',
    };

    // Use store directly — no API server needed
    try {
      if (isEdit) {
        store.updateBook(book.id, cleanData);
      } else {
        store.createBook(cleanData);
      }
      // Success — close and let parent navigate
      onClose();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not save book';
      alert(msg);
    }
  };

  const handleCancel = () => {
    // If editing, go back to book detail; otherwise go back to list
    onClose();
  };

  return (
    <div style={{
      backgroundColor: 'var(--shell-surface)',
      border: '1px solid var(--shell-border)',
      borderRadius: '8px',
      padding: '24px',
      maxWidth: '560px',
    }}>
      <h2 style={{
        margin: '0 0 20px 0',
        fontSize: '1.1rem',
        fontWeight: '600',
        color: 'var(--shell-fg)',
      }}>
        {title}
      </h2>

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        {/* SKU */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '4px',
          marginBottom: '16px',
        }}>
          <label htmlFor="field-sku" style={{
            fontSize: '0.75rem',
            fontWeight: '600',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            color: 'var(--shell-fg-subtle)',
          }}>
            SKU <span style={{ color: '#dc2626' }}>*</span>
          </label>
          <input
            id="field-sku"
            type="text"
            {...register('sku')}
            aria-invalid={errors.sku ? 'true' : undefined}
            aria-describedby={errors.sku ? 'sku-error' : undefined}
            style={{
              padding: '7px 12px',
              borderRadius: '6px',
              border: errors.sku ? '1px solid #dc2626' : '1px solid var(--shell-border)',
              backgroundColor: 'var(--shell-bg)',
              color: 'var(--shell-fg)',
              fontSize: '0.875rem',
              outline: 'none',
            }}
          />
          {errors.sku && (
            <span id="sku-error" role="alert" style={{
              fontSize: '0.7rem',
              color: '#dc2626',
            }}>
              {errors.sku.message}
            </span>
          )}
        </div>

        {/* Title */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '4px',
          marginBottom: '16px',
        }}>
          <label htmlFor="field-title" style={{
            fontSize: '0.75rem',
            fontWeight: '600',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            color: 'var(--shell-fg-subtle)',
          }}>
            Title <span style={{ color: '#dc2626' }}>*</span>
          </label>
          <input
            id="field-title"
            type="text"
            {...register('title')}
            aria-invalid={errors.title ? 'true' : undefined}
            aria-describedby={errors.title ? 'title-error' : undefined}
            style={{
              padding: '7px 12px',
              borderRadius: '6px',
              border: errors.title ? '1px solid #dc2626' : '1px solid var(--shell-border)',
              backgroundColor: 'var(--shell-bg)',
              color: 'var(--shell-fg)',
              fontSize: '0.875rem',
              outline: 'none',
            }}
          />
          {errors.title && (
            <span id="title-error" role="alert" style={{
              fontSize: '0.7rem',
              color: '#dc2626',
            }}>
              {errors.title.message}
            </span>
          )}
        </div>

        {/* Author */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '4px',
          marginBottom: '16px',
        }}>
          <label htmlFor="field-author" style={{
            fontSize: '0.75rem',
            fontWeight: '600',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            color: 'var(--shell-fg-subtle)',
          }}>
            Author <span style={{ color: '#dc2626' }}>*</span>
          </label>
          <input
            id="field-author"
            type="text"
            {...register('author')}
            aria-invalid={errors.author ? 'true' : undefined}
            aria-describedby={errors.author ? 'author-error' : undefined}
            style={{
              padding: '7px 12px',
              borderRadius: '6px',
              border: errors.author ? '1px solid #dc2626' : '1px solid var(--shell-border)',
              backgroundColor: 'var(--shell-bg)',
              color: 'var(--shell-fg)',
              fontSize: '0.875rem',
              outline: 'none',
            }}
          />
          {errors.author && (
            <span id="author-error" role="alert" style={{
              fontSize: '0.7rem',
              color: '#dc2626',
            }}>
              {errors.author.message}
            </span>
          )}
        </div>

        {/* Price */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '4px',
          marginBottom: '16px',
        }}>
          <label htmlFor="field-price" style={{
            fontSize: '0.75rem',
            fontWeight: '600',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            color: 'var(--shell-fg-subtle)',
          }}>
            Price <span style={{ color: '#dc2626' }}>*</span>
          </label>
          <input
            id="field-price"
            type="number"
            step="0.01"
            min="0"
            {...register('price', { valueAsNumber: true })}
            aria-invalid={errors.price ? 'true' : undefined}
            aria-describedby={errors.price ? 'price-error' : undefined}
            style={{
              padding: '7px 12px',
              borderRadius: '6px',
              border: errors.price ? '1px solid #dc2626' : '1px solid var(--shell-border)',
              backgroundColor: 'var(--shell-bg)',
              color: 'var(--shell-fg)',
              fontSize: '0.875rem',
              outline: 'none',
              width: '100%',
            }}
          />
          {errors.price && (
            <span id="price-error" role="alert" style={{
              fontSize: '0.7rem',
              color: '#dc2626',
            }}>
              {errors.price.message}
            </span>
          )}
        </div>

        {/* Stock */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '4px',
          marginBottom: '16px',
        }}>
          <label htmlFor="field-stock" style={{
            fontSize: '0.75rem',
            fontWeight: '600',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            color: 'var(--shell-fg-subtle)',
          }}>
            Stock <span style={{ color: '#dc2626' }}>*</span>
          </label>
          <input
            id="field-stock"
            type="number"
            step="1"
            min="0"
            {...register('stock', { valueAsNumber: true })}
            aria-invalid={errors.stock ? 'true' : undefined}
            aria-describedby={errors.stock ? 'stock-error' : undefined}
            style={{
              padding: '7px 12px',
              borderRadius: '6px',
              border: errors.stock ? '1px solid #dc2626' : '1px solid var(--shell-border)',
              backgroundColor: 'var(--shell-bg)',
              color: 'var(--shell-fg)',
              fontSize: '0.875rem',
              outline: 'none',
              width: '100%',
            }}
          />
          {errors.stock && (
            <span id="stock-error" role="alert" style={{
              fontSize: '0.7rem',
              color: '#dc2626',
            }}>
              {errors.stock.message}
            </span>
          )}
        </div>

        {/* Category select */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '4px',
          marginBottom: '16px',
        }}>
          <label htmlFor="field-category" style={{
            fontSize: '0.75rem',
            fontWeight: '600',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            color: 'var(--shell-fg-subtle)',
          }}>
            Category
          </label>
          <select
            id="field-category"
            {...register('category')}
            style={{
              padding: '7px 12px',
              borderRadius: '6px',
              border: '1px solid var(--shell-border)',
              backgroundColor: 'var(--shell-bg)',
              color: 'var(--shell-fg)',
              fontSize: '0.875rem',
              outline: 'none',
              width: '100%',
            }}
          >
            <option value="">— No category —</option>
            {categoryOptions.map(cat => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
        </div>

        {/* Description textarea */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '4px',
          marginBottom: '20px',
        }}>
          <label htmlFor="field-description" style={{
            fontSize: '0.75rem',
            fontWeight: '600',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            color: 'var(--shell-fg-subtle)',
          }}>
            Description
          </label>
          <textarea
            id="field-description"
            rows={4}
            {...register('description')}
            style={{
              padding: '7px 12px',
              borderRadius: '6px',
              border: '1px solid var(--shell-border)',
              backgroundColor: 'var(--shell-bg)',
              color: 'var(--shell-fg)',
              fontSize: '0.875rem',
              outline: 'none',
              width: '100%',
              resize: 'vertical',
              fontFamily: 'inherit',
            }}
            placeholder="Brief description of this book…"
          />
        </div>

        {/* Buttons */}
        <div style={{
          display: 'flex',
          justifyContent: 'flex-end',
          gap: '8px',
        }}>
          <button
            type="button"
            onClick={handleCancel}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '7px 14px',
              borderRadius: '6px',
              backgroundColor: 'transparent',
              color: 'var(--shell-fg-subtle)',
              border: '1px solid var(--shell-border)',
              fontSize: '0.875rem',
              cursor: 'pointer',
            }}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '7px 14px',
              borderRadius: '6px',
              backgroundColor: isSubmitting ? 'var(--shell-fg-subtle)' : 'var(--shell-accent-bg)',
              color: isSubmitting ? 'var(--shell-fg-subtle)' : 'var(--shell-accent-fg)',
              fontWeight: '500',
              fontSize: '0.875rem',
              border: isSubmitting ? '1px solid var(--shell-fg-subtle)' : '1px solid var(--shell-accent-fg)',
              cursor: isSubmitting ? 'wait' : 'pointer',
            }}
          >
            {isSubmitting ? 'Saving…' : (isEdit ? 'Update Book' : 'Create Book')}
          </button>
        </div>
      </form>
    </div>
  );
}
