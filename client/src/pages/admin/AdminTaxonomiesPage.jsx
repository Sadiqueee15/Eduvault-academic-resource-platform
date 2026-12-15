import { useState } from 'react';
import { Plus, Tags, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../contexts/AuthContext';
import { adminService } from '../../services/adminService';
import { getErrorMessage } from '../../api/axios';
import { Card } from '../../components/common/CardBadge';
import { Input, Select } from '../../components/common/FormFields';
import { Button } from '../../components/common/Button';

export function AdminTaxonomiesPage() {
  const { taxonomies, refreshTaxonomies } = useAuth();
  const [name, setName] = useState('');
  const [type, setType] = useState('category');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      toast.error('Please enter at least 2 characters.');
      return;
    }
    setSubmitting(true);
    try {
      await adminService.createTaxonomy({
        name: name.trim(),
        type,
        description: description.trim(),
      });
      toast.success('Taxonomy item added!');
      setName('');
      setDescription('');
      await refreshTaxonomies();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, label) => {
    try {
      await adminService.deleteTaxonomy(id);
      toast.success(`Removed "${label}"`);
      await refreshTaxonomies();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const sections = [
    { title: 'Categories', items: taxonomies.categories || [] },
    { title: 'Subjects', items: taxonomies.subjects || [] },
    { title: 'Branches', items: taxonomies.branches || [] },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Manage Categories, Subjects & Branches
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Configure academic classifications available in upload forms and library filters.
        </p>
      </div>

      <Card className="p-6">
        <h2 className="mb-4 flex items-center gap-2 font-display text-base font-bold text-slate-900 dark:text-white">
          <Tags className="h-4 w-4 text-indigo-600" />
          Add New Classification
        </h2>
        <form onSubmit={handleAdd} className="grid grid-cols-1 gap-4 md:grid-cols-4 md:items-end">
          <Select label="Type" value={type} onChange={(e) => setType(e.target.value)}>
            <option value="category">Category</option>
            <option value="subject">Subject</option>
            <option value="branch">Branch</option>
          </Select>

          <Input
            label="Name *"
            placeholder="e.g. Cloud Computing"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <Input
            label="Description (Optional)"
            placeholder="Short note..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <Button type="submit" loading={submitting} className="h-[42px]">
            <Plus className="h-4 w-4" />
            Add Item
          </Button>
        </form>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {sections.map((sec) => (
          <Card key={sec.title} className="p-5">
            <h3 className="mb-3 font-display text-base font-bold text-slate-900 dark:text-white">
              {sec.title} ({sec.items.length})
            </h3>
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {sec.items.map((item) => (
                <li key={item._id} className="flex items-center justify-between py-2.5 text-sm">
                  <span className="truncate text-slate-700 dark:text-slate-200">{item.name}</span>
                  <button
                    type="button"
                    onClick={() => handleDelete(item._id, item.name)}
                    className="ml-2 rounded-lg p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30"
                    title={`Remove ${item.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
    </div>
  );
}
