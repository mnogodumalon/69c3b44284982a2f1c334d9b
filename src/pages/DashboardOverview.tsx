import { useState, useMemo } from 'react';
import { useDashboardData } from '@/hooks/useDashboardData';
import type { HandwerkerEintrag } from '@/types/app';
import { LOOKUP_OPTIONS } from '@/types/app';
import { LivingAppsService } from '@/services/livingAppsService';
import { formatDate, formatCurrency } from '@/lib/formatters';
import { HandwerkerEintragDialog } from '@/components/dialogs/HandwerkerEintragDialog';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { StatCard } from '@/components/StatCard';
import { AI_PHOTO_SCAN, AI_PHOTO_LOCATION } from '@/config/ai-features';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  IconAlertCircle,
  IconPlus,
  IconPencil,
  IconTrash,
  IconPhone,
  IconMail,
  IconBuildingStore,
  IconStarFilled,
  IconStar,
  IconSearch,
  IconUsers,
  IconCurrencyEuro,
  IconCalendar,
  IconToolsKitchen2,
} from '@tabler/icons-react';

const GEWERK_COLORS: Record<string, string> = {
  elektriker: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  maler: 'bg-blue-100 text-blue-800 border-blue-200',
  klempner: 'bg-cyan-100 text-cyan-800 border-cyan-200',
  gaertner: 'bg-green-100 text-green-800 border-green-200',
  reinigung: 'bg-purple-100 text-purple-800 border-purple-200',
  sonstiges: 'bg-gray-100 text-gray-700 border-gray-200',
};

const GEWERK_ICONS: Record<string, string> = {
  elektriker: '⚡',
  maler: '🖌️',
  klempner: '🔧',
  gaertner: '🌿',
  reinigung: '🧹',
  sonstiges: '🔨',
};

function StarRating({ value }: { value?: string }) {
  const num = value ? parseInt(value.replace('bewertung_', ''), 10) : 0;
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map(i => (
        i <= num
          ? <IconStarFilled key={i} size={12} className="text-amber-400 shrink-0" />
          : <IconStar key={i} size={12} className="text-muted-foreground/30 shrink-0" />
      ))}
    </div>
  );
}

function HandwerkerCard({
  entry,
  onEdit,
  onDelete,
}: {
  entry: HandwerkerEintrag;
  onEdit: (e: HandwerkerEintrag) => void;
  onDelete: (e: HandwerkerEintrag) => void;
}) {
  const f = entry.fields;
  const gewerkKey = f.gewerk?.key ?? 'sonstiges';
  const gewerkLabel = f.gewerk?.label ?? 'Sonstiges';
  const colorClass = GEWERK_COLORS[gewerkKey] ?? GEWERK_COLORS.sonstiges;
  const icon = GEWERK_ICONS[gewerkKey] ?? '🔨';
  const ratingKey = f.zufriedenheit?.key;

  return (
    <div className="bg-card border border-border rounded-2xl p-4 flex flex-col gap-3 hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="flex items-start justify-between gap-2 min-w-0">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-lg shrink-0">
            {icon}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-foreground truncate text-sm leading-tight">
              {f.firmenname ?? '—'}
            </p>
            {(f.ansprechpartner_vorname || f.ansprechpartner_nachname) && (
              <p className="text-xs text-muted-foreground truncate mt-0.5">
                {[f.ansprechpartner_vorname, f.ansprechpartner_nachname].filter(Boolean).join(' ')}
              </p>
            )}
          </div>
        </div>
        <div className="flex gap-1 shrink-0">
          <button
            onClick={() => onEdit(entry)}
            className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-accent text-muted-foreground hover:text-foreground transition-colors"
            title="Bearbeiten"
          >
            <IconPencil size={14} className="shrink-0" />
          </button>
          <button
            onClick={() => onDelete(entry)}
            className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
            title="Löschen"
          >
            <IconTrash size={14} className="shrink-0" />
          </button>
        </div>
      </div>

      {/* Gewerk Badge */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${colorClass}`}>
          {gewerkLabel}
        </span>
        {ratingKey && <StarRating value={ratingKey} />}
      </div>

      {/* Contact Info */}
      <div className="space-y-1.5">
        {f.telefonnummer && (
          <a
            href={`tel:${f.telefonnummer}`}
            className="flex items-center gap-2 text-xs text-muted-foreground hover:text-primary transition-colors group"
          >
            <IconPhone size={13} className="shrink-0 text-muted-foreground group-hover:text-primary" />
            <span className="truncate">{f.telefonnummer}</span>
          </a>
        )}
        {f.email && (
          <a
            href={`mailto:${f.email}`}
            className="flex items-center gap-2 text-xs text-muted-foreground hover:text-primary transition-colors group"
          >
            <IconMail size={13} className="shrink-0 text-muted-foreground group-hover:text-primary" />
            <span className="truncate">{f.email}</span>
          </a>
        )}
      </div>

      {/* Footer: last assigned + cost */}
      {(f.zuletzt_beauftragt || f.kosten_letzter_auftrag != null) && (
        <div className="flex flex-wrap gap-3 pt-1 border-t border-border">
          {f.zuletzt_beauftragt && (
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <IconCalendar size={12} className="shrink-0" />
              <span>{formatDate(f.zuletzt_beauftragt)}</span>
            </div>
          )}
          {f.kosten_letzter_auftrag != null && (
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <IconCurrencyEuro size={12} className="shrink-0" />
              <span>{formatCurrency(f.kosten_letzter_auftrag)}</span>
            </div>
          )}
        </div>
      )}

      {f.notizen && (
        <p className="text-xs text-muted-foreground italic line-clamp-2 border-t border-border pt-1">
          {f.notizen}
        </p>
      )}
    </div>
  );
}

export default function DashboardOverview() {
  const { handwerkerEintrag, loading, error, fetchAll } = useDashboardData();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editEntry, setEditEntry] = useState<HandwerkerEintrag | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<HandwerkerEintrag | null>(null);
  const [search, setSearch] = useState('');
  const [filterGewerk, setFilterGewerk] = useState<string>('alle');

  const gewerkOptions = LOOKUP_OPTIONS.handwerker_eintrag?.gewerk ?? [];

  const filtered = useMemo(() => {
    let result = handwerkerEintrag;
    if (filterGewerk !== 'alle') {
      result = result.filter(e => e.fields.gewerk?.key === filterGewerk);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(e => {
        const f = e.fields;
        return (
          f.firmenname?.toLowerCase().includes(q) ||
          f.ansprechpartner_vorname?.toLowerCase().includes(q) ||
          f.ansprechpartner_nachname?.toLowerCase().includes(q) ||
          f.telefonnummer?.toLowerCase().includes(q) ||
          f.email?.toLowerCase().includes(q) ||
          f.gewerk?.label?.toLowerCase().includes(q)
        );
      });
    }
    return result;
  }, [handwerkerEintrag, search, filterGewerk]);

  const stats = useMemo(() => {
    const total = handwerkerEintrag.length;
    const rated = handwerkerEintrag.filter(e => e.fields.zufriedenheit);
    const avgRating = rated.length > 0
      ? rated.reduce((sum, e) => {
          const key = e.fields.zufriedenheit?.key ?? '';
          return sum + parseInt(key.replace('bewertung_', '') || '0', 10);
        }, 0) / rated.length
      : 0;
    const withCost = handwerkerEintrag.filter(e => e.fields.kosten_letzter_auftrag != null);
    const totalCost = withCost.reduce((sum, e) => sum + (e.fields.kosten_letzter_auftrag ?? 0), 0);
    const gewerkCount = new Set(handwerkerEintrag.map(e => e.fields.gewerk?.key).filter(Boolean)).size;
    return { total, avgRating, totalCost, gewerkCount };
  }, [handwerkerEintrag]);

  const handleCreate = async (fields: HandwerkerEintrag['fields']) => {
    await LivingAppsService.createHandwerkerEintragEntry(fields);
    fetchAll();
  };

  const handleEdit = async (fields: HandwerkerEintrag['fields']) => {
    if (!editEntry) return;
    await LivingAppsService.updateHandwerkerEintragEntry(editEntry.record_id, fields);
    fetchAll();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await LivingAppsService.deleteHandwerkerEintragEntry(deleteTarget.record_id);
    setDeleteTarget(null);
    fetchAll();
  };

  if (loading) return <DashboardSkeleton />;
  if (error) return <DashboardError error={error} onRetry={fetchAll} />;

  return (
    <div className="space-y-6">
      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          title="Handwerker"
          value={String(stats.total)}
          description="Einträge gesamt"
          icon={<IconUsers size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Gewerke"
          value={String(stats.gewerkCount)}
          description="Verschiedene Kategorien"
          icon={<IconToolsKitchen2 size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Ø Bewertung"
          value={stats.avgRating > 0 ? stats.avgRating.toFixed(1) : '—'}
          description="Zufriedenheit"
          icon={<IconStarFilled size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Gesamtkosten"
          value={stats.totalCost > 0 ? formatCurrency(stats.totalCost) : '—'}
          description="Letzter Auftrag"
          icon={<IconCurrencyEuro size={18} className="text-muted-foreground" />}
        />
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-0 max-w-sm">
          <IconSearch size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground shrink-0 pointer-events-none" />
          <Input
            placeholder="Suchen…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9 h-9"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setFilterGewerk('alle')}
            className={`px-3 py-1.5 rounded-xl text-sm font-medium transition-colors ${
              filterGewerk === 'alle'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-accent hover:text-accent-foreground'
            }`}
          >
            Alle
          </button>
          {gewerkOptions.map(opt => (
            <button
              key={opt.key}
              onClick={() => setFilterGewerk(opt.key)}
              className={`px-3 py-1.5 rounded-xl text-sm font-medium transition-colors ${
                filterGewerk === opt.key
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              }`}
            >
              <span className="mr-1">{GEWERK_ICONS[opt.key] ?? ''}</span>
              <span className="hidden sm:inline">{opt.label}</span>
            </button>
          ))}
        </div>
        <Button
          onClick={() => { setEditEntry(null); setDialogOpen(true); }}
          className="ml-auto shrink-0"
          size="sm"
        >
          <IconPlus size={15} className="mr-1.5 shrink-0" />
          <span className="hidden sm:inline">Hinzufügen</span>
          <span className="sm:hidden">Neu</span>
        </Button>
      </div>

      {/* Cards Grid */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
          <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center">
            <IconBuildingStore size={28} stroke={1.5} className="text-muted-foreground" />
          </div>
          <div>
            <p className="font-semibold text-foreground">Keine Einträge gefunden</p>
            <p className="text-sm text-muted-foreground mt-1">
              {search || filterGewerk !== 'alle'
                ? 'Versuche andere Suchbegriffe oder Filter.'
                : 'Füge deinen ersten Handwerker hinzu.'}
            </p>
          </div>
          {!search && filterGewerk === 'alle' && (
            <Button size="sm" onClick={() => { setEditEntry(null); setDialogOpen(true); }}>
              <IconPlus size={15} className="mr-1.5 shrink-0" />
              Handwerker hinzufügen
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map(entry => (
            <HandwerkerCard
              key={entry.record_id}
              entry={entry}
              onEdit={e => { setEditEntry(e); setDialogOpen(true); }}
              onDelete={e => setDeleteTarget(e)}
            />
          ))}
        </div>
      )}

      {/* Dialogs */}
      <HandwerkerEintragDialog
        open={dialogOpen}
        onClose={() => { setDialogOpen(false); setEditEntry(null); }}
        onSubmit={editEntry ? handleEdit : handleCreate}
        defaultValues={editEntry?.fields}
        enablePhotoScan={AI_PHOTO_SCAN['HandwerkerEintrag']}
        enablePhotoLocation={AI_PHOTO_LOCATION['HandwerkerEintrag']}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="Eintrag löschen"
        description={`„${deleteTarget?.fields.firmenname ?? 'Dieser Eintrag'}" wird dauerhaft gelöscht.`}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-9 w-36" />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}
      </div>
      <Skeleton className="h-10 rounded-xl" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-48 rounded-2xl" />)}
      </div>
    </div>
  );
}

function DashboardError({ error, onRetry }: { error: Error; onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 gap-4">
      <div className="w-12 h-12 rounded-2xl bg-destructive/10 flex items-center justify-center">
        <IconAlertCircle size={22} className="text-destructive" />
      </div>
      <div className="text-center">
        <h3 className="font-semibold text-foreground mb-1">Fehler beim Laden</h3>
        <p className="text-sm text-muted-foreground max-w-xs">{error.message}</p>
      </div>
      <Button variant="outline" size="sm" onClick={onRetry}>Erneut versuchen</Button>
    </div>
  );
}
