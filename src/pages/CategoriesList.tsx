import React, { useState } from 'react';
import { useCategories, useCreateCategory, useDeleteCategory } from '../hooks/useCategories';
import * as store from '../store';
import { Plus, Trash2 } from 'lucide-react';

export function CategoriesList() {
  const categories = useCategories();
  const createCategory = useCreateCategory();
  const deleteCategory = useDeleteCategory();

  const [showForm, setShowForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newName.trim();
    if (!name) {
      setError('Category name is required');
      return;
    }
    setCreating(true);
    setError('');
    try {
      createCategory(name);
      setNewName('');
      setShowForm(false);
    } catch (err) {
      setError('Could not create category');
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = (id: string, name: string, bookCount: number) => {
    const msg = bookCount > 0
      ? `Cannot delete "${name}": it has ${bookCount} book(s) assigned. Remove the books first.`
      : `Delete category "${name}"? This cannot be undone.`;
    if (window.confirm(msg)) {
      deleteCategory(id);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '12px',
      }}>
        <div>
          <h1 style={{
            margin: '0 0 4px 0',
            fontSize: '1.25rem',
            fontWeight: '600',
            color: 'var(--shell-fg)',
          }}>
            Categories
          </h1>
          <p style={{
            margin: '0',
            fontSize: '0.8rem',
            color: 'var(--shell-fg-subtle)',
          }}>
            Manage book categories. Categories with books cannot be deleted.
          </p>
        </div>
        <button
          onClick={() => {
            setShowForm(true);
            setNewName('');
            setError('');
          }}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '7px 14px',
            borderRadius: '6px',
            backgroundColor: 'var(--shell-accent-bg)',
            color: 'var(--shell-accent-fg)',
            fontWeight: '500',
            fontSize: '0.875rem',
            border: '1px solid var(--shell-accent-fg)',
            cursor: 'pointer',
          }}
        >
          <Plus size={16} aria-hidden="true" />
          Add Category
        </button>
      </div>

      {/* Inline form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          style={{
            backgroundColor: 'var(--shell-surface)',
            border: '1px solid var(--shell-border)',
            borderRadius: '8px',
            padding: '16px',
            maxWidth: '400px',
          }}
        >
          <h3 style={{
            margin: '0 0 8px 0',
            fontSize: '0.9rem',
            fontWeight: '600',
            color: 'var(--shell-fg)',
          }}>
            New Category
          </h3>
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
          }}>
            <label htmlFor="new-category-name" style={{
              fontSize: '0.75rem',
              fontWeight: '600',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              color: 'var(--shell-fg-subtle)',
            }}>
              Category Name
            </label>
            <input
              id="new-category-name"
              type="text"
              value={newName}
              onChange={e => {
                setNewName(e.target.value);
                setError('');
              }}
              onKeyDown={e => {
                if (e.key === 'Enter') handleSubmit(e);
                if (e.key === 'Escape') setShowForm(false);
              }}
              autoFocus
              style={{
                padding: '7px 12px',
                borderRadius: '6px',
                border: error ? '1px solid #dc2626' : '1px solid var(--shell-border)',
                backgroundColor: 'var(--shell-bg)',
                color: 'var(--shell-fg)',
                fontSize: '0.875rem',
                outline: 'none',
              }}
              aria-invalid={!!error}
              aria-describedby={error ? 'category-error' : undefined}
            />
            {error && (
              <span id="category-error" role="alert" style={{
                fontSize: '0.75rem',
                color: '#dc2626',
              }}>
                {error}
              </span>
            )}
            <div style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '8px',
            }}>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setNewName('');
                  setError('');
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 12px',
                  borderRadius: '6px',
                  backgroundColor: 'transparent',
                  color: 'var(--shell-fg-subtle)',
                  border: '1px solid var(--shell-border)',
                  fontSize: '0.8rem',
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={creating || !newName.trim()}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 12px',
                  borderRadius: '6px',
                  backgroundColor: creating || !newName.trim() ? 'var(--shell-fg-subtle)' : 'var(--shell-accent-bg)',
                  color: creating || !newName.trim() ? 'var(--shell-fg-subtle)' : 'var(--shell-accent-fg)',
                  border: '1px solid var(--shell-accent-fg)',
                  fontSize: '0.8rem',
                  cursor: creating || !newName.trim() ? 'wait' : 'pointer',
                }}
              >
                {creating ? 'Creating…' : 'Create Category'}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Categories table */}
      <div style={{
        border: '1px solid var(--shell-border)',
        borderRadius: '8px',
        overflow: 'hidden',
        backgroundColor: 'var(--shell-surface)',
      }}>
        <table style={{
          width: '100%',
          borderCollapse: 'collapse',
          fontSize: '0.875rem',
        }} aria-label="Categories">
          <thead>
            <tr style={{
              backgroundColor: 'var(--shell-bg-elevated)',
              borderBottom: '1px solid var(--shell-border)',
            }}>
              <th scope="col" style={{
                textAlign: 'left',
                padding: '10px 12px',
                fontWeight: '600',
                color: 'var(--shell-fg-subtle)',
                fontSize: '0.75rem',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}>
                Category
              </th>
              <th scope="col" style={{
                textAlign: 'right',
                padding: '10px 12px',
                fontWeight: '600',
                color: 'var(--shell-fg-subtle)',
                fontSize: '0.75rem',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                whiteSpace: 'nowrap',
              }}>
                Books
              </th>
              <th scope="col" style={{
                textAlign: 'right',
                padding: '10px 12px',
                fontWeight: '600',
                color: 'var(--shell-fg-subtle)',
                fontSize: '0.75rem',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                whiteSpace: 'nowrap',
              }}>
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {categories.length === 0 ? (
              <tr>
                <td colSpan={3} style={{
                  textAlign: 'center',
                  padding: '32px 20px',
                  color: 'var(--shell-fg-subtle)',
                  fontSize: '0.875rem',
                }}>
                  No categories yet.{' '}
                  <button
                    onClick={() => setShowForm(true)}
                    style={{
                      backgroundColor: 'var(--shell-accent-bg)',
                      color: 'var(--shell-accent-fg)',
                      border: '1px solid var(--shell-accent-fg)',
                      padding: '4px 10px',
                      borderRadius: '4px',
                      fontSize: '0.8rem',
                      cursor: 'pointer',
                    }}
                  >
                    Create your first category
                  </button>
                </td>
              </tr>
            ) : (
              categories.map(cat => {
                const bookCount = store.getCategoryBookCount(cat.id);
                return (
                  <tr
                    key={cat.id}
                    style={{
                      borderBottom: '1px solid var(--shell-border)',
                      backgroundColor: 'var(--shell-surface)',
                    }}
                  >
                    <td style={{ padding: '10px 12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{
                          width: '8px',
                          height: '8px',
                          borderRadius: '50%',
                          backgroundColor: 'var(--shell-accent-fg)',
                          flexShrink: 0,
                        }} />
                        <span style={{
                          color: 'var(--shell-fg)',
                          fontWeight: '500',
                        }}>
                          {cat.name}
                        </span>
                      </div>
                    </td>
                    <td style={{
                      padding: '10px 12px',
                      textAlign: 'right',
                      color: 'var(--shell-fg-subtle)',
                      fontFamily: 'monospace',
                      fontSize: '0.8rem',
                    }}>
                      {bookCount}
                    </td>
                    <td style={{ padding: '10px 12px', textAlign: 'right' }}>
                      <button
                        aria-label={`Delete category ${cat.name}`}
                        onClick={() => handleDelete(cat.id, cat.name, bookCount)}
                        disabled={bookCount > 0}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: '28px',
                          height: '28px',
                          borderRadius: '4px',
                          backgroundColor: bookCount > 0 ? 'var(--shell-fg-subtle)' : 'transparent',
                          color: bookCount > 0 ? 'var(--shell-fg-subtle)' : '#dc2626',
                          border: `1px solid ${bookCount > 0 ? 'var(--shell-border)' : '#dc2626'}`,
                          cursor: bookCount > 0 ? 'not-allowed' : 'pointer',
                          opacity: bookCount > 0 ? 0.5 : 1,
                          transition: 'all 0.15s',
                        }}
                        title={bookCount > 0 ? `Has ${bookCount} book(s) — cannot delete` : `Delete "${cat.name}"`}
                      >
                        <Trash2 size={14} aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
