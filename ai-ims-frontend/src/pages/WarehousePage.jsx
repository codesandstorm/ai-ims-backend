import { useState } from 'react';
import { Warehouse, MapPin, ChevronDown, ChevronUp } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import SkeletonLoader from '../components/SkeletonLoader';
import ErrorAlert from '../components/ErrorAlert';
import { useFetch } from '../hooks/useFetch';
import { warehouseService } from '../services/warehouseService';

export default function WarehousePage() {
  const [expandedZone, setExpandedZone] = useState(null);
  const { data: zones, loading, error, refetch } = useFetch(() => warehouseService.getZones());

  return (
    <div>
      <PageHeader title="Warehouse" subtitle="Zone and location overview" />

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <SkeletonLoader type="card" count={6} />
        </div>
      ) : error ? (
        <ErrorAlert message={error} onRetry={refetch} />
      ) : (zones || []).length === 0 ? (
        <div className="glass-card p-12 text-center">
          <Warehouse className="w-10 h-10 text-surface-200/20 mx-auto mb-3" />
          <p className="text-[13px] text-surface-200/50">No zones configured</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {(zones || []).map((zone) => {
            const locationCount = zone.locations?.length || 0;
            const isExpanded = expandedZone === zone.zoneId;
            return (
              <div key={zone.zoneId} className="glass-card overflow-hidden">
                <button
                  onClick={() => setExpandedZone(isExpanded ? null : zone.zoneId)}
                  className="w-full p-5 text-left cursor-pointer hover:bg-white/[0.02] transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center">
                        <MapPin className="w-5 h-5 text-brand-400" />
                      </div>
                      <div>
                        <p className="text-[15px] font-semibold text-white">{zone.name}</p>
                        <p className="text-[11px] text-surface-200/40">
                          {zone.warehouse?.name || 'Warehouse'} · {locationCount} locations
                        </p>
                      </div>
                    </div>
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-surface-200/40" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-surface-200/40" />
                    )}
                  </div>

                  {/* Utilization bar */}
                  <div className="mt-4">
                    <div className="flex justify-between text-[10px] text-surface-200/40 mb-1">
                      <span>Locations</span>
                      <span>{locationCount}</span>
                    </div>
                    <div className="h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-brand-500"
                        style={{ width: `${Math.min(locationCount * 10, 100)}%` }}
                      />
                    </div>
                  </div>
                </button>

                {/* Expanded locations */}
                {isExpanded && zone.locations && zone.locations.length > 0 && (
                  <div className="border-t border-white/[0.06] p-3 space-y-1.5">
                    {zone.locations.map((loc) => (
                      <div
                        key={loc.locationId}
                        className="flex items-center justify-between px-3 py-2 rounded-lg bg-white/[0.02] hover:bg-white/[0.04] transition-colors"
                      >
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded bg-white/[0.04] flex items-center justify-center">
                            <span className="text-[9px] font-bold text-surface-200/40">
                              {loc.locationId}
                            </span>
                          </div>
                          <div>
                            <p className="text-[12px] text-white">
                              {loc.rack ? `Rack ${loc.rack}` : `Location #${loc.locationId}`}
                            </p>
                            <p className="text-[10px] text-surface-200/40">
                              {[loc.shelf && `Shelf ${loc.shelf}`, loc.bin && `Bin ${loc.bin}`].filter(Boolean).join(' · ') || loc.locationType || '—'}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
