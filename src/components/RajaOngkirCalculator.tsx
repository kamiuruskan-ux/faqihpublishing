import React, { useState, useEffect } from 'react';
import { 
  Truck, 
  MapPin, 
  Calculator, 
  Check, 
  Sparkles, 
  PackageCheck, 
  Layers, 
  ArrowRight,
  Info,
  Clock,
  ShieldCheck,
  Search,
  Key,
  Globe,
  Database,
  Building,
  Navigation
} from 'lucide-react';
import { 
  INDONESIA_PROVINCES, 
  getCitiesByProvince, 
  getDistrictsByCity, 
  getVillagesByDistrict,
  calculateRajaOngkirRates, 
  fetchLiveRajaOngkirCost,
  getSavedRajaOngkirKey,
  saveRajaOngkirKey,
  OngkirServiceResult 
} from '../lib/rajaOngkirService';

interface RajaOngkirCalculatorProps {
  initialProvince?: string;
  initialCity?: string;
  initialDistrict?: string;
  initialVillage?: string;
  initialZip?: string;
  weightGrams?: number;
  itemCopies?: number;
  onSelectCourierRate?: (rate: OngkirServiceResult, fullAddressData: {
    province: string;
    city: string;
    district: string;
    village?: string;
    zip?: string;
  }) => void;
  compactMode?: boolean;
  showAdminApiKeyButton?: boolean;
  allowCustomWeight?: boolean;
  originCityName?: string;
}

export const RajaOngkirCalculator: React.FC<RajaOngkirCalculatorProps> = ({
  initialProvince = 'Jawa Barat',
  initialCity = 'Kota Bandung',
  initialDistrict = 'Coblong',
  initialVillage = '',
  initialZip = '',
  weightGrams = 1000,
  itemCopies = 1,
  onSelectCourierRate,
  compactMode = false,
  showAdminApiKeyButton = false,
  allowCustomWeight = false,
  originCityName
}) => {
  const [province, setProvince] = useState<string>(initialProvince);
  const [city, setCity] = useState<string>(initialCity);
  const [district, setDistrict] = useState<string>(initialDistrict);
  const [village, setVillage] = useState<string>(initialVillage);
  const [zipCode, setZipCode] = useState<string>(initialZip);

  const [weightInput, setWeightInput] = useState<number>(weightGrams);
  const [copiesInput, setCopiesInput] = useState<number>(itemCopies);

  const [availableCities, setAvailableCities] = useState<string[]>([]);
  const [availableDistricts, setAvailableDistricts] = useState<string[]>([]);
  const [availableVillages, setAvailableVillages] = useState<Array<{ name: string; zip: string }>>([]);

  const [rates, setRates] = useState<OngkirServiceResult[]>([]);
  const [selectedRate, setSelectedRate] = useState<OngkirServiceResult | null>(null);

  // Live API State
  const [showApiKeyModal, setShowApiKeyModal] = useState<boolean>(false);
  const [apiKeyInput, setApiKeyInput] = useState<string>('');
  const [apiTypeInput, setApiTypeInput] = useState<string>('starter');
  const [isLiveMode, setIsLiveMode] = useState<boolean>(false);
  const [isLoadingLive, setIsLoadingLive] = useState<boolean>(false);
  const [apiStatusMessage, setApiStatusMessage] = useState<string>('');

  const onSelectRef = React.useRef(onSelectCourierRate);
  useEffect(() => {
    onSelectRef.current = onSelectCourierRate;
  }, [onSelectCourierRate]);

  const lastNotifiedRef = React.useRef<string>('');

  // Load saved API Key on mount & listen to changes
  useEffect(() => {
    const saved = getSavedRajaOngkirKey();
    if (saved.key) {
      setApiKeyInput(saved.key);
      setApiTypeInput(saved.type || 'starter');
      setIsLiveMode(true);
    }
  }, []);

  // Sync prop changes for weightGrams & itemCopies
  useEffect(() => {
    if (weightGrams) {
      setWeightInput(weightGrams);
    }
  }, [weightGrams]);

  useEffect(() => {
    if (itemCopies && itemCopies !== copiesInput) {
      setCopiesInput(itemCopies);
      if (!weightGrams) {
        const approxGrams = Math.max(350, itemCopies * 350);
        setWeightInput(approxGrams);
      }
    }
  }, [itemCopies, weightGrams]);

  // Handle province change
  useEffect(() => {
    const cities = getCitiesByProvince(province);
    setAvailableCities(cities);
    if (cities.length > 0 && !cities.includes(city)) {
      setCity(cities[0]);
    }
  }, [province]);

  // Handle city change
  useEffect(() => {
    const districts = getDistrictsByCity(city);
    setAvailableDistricts(districts);
    if (districts.length > 0 && !districts.includes(district)) {
      setDistrict(districts[0]);
    }
  }, [city]);

  // Handle district change
  useEffect(() => {
    const villages = getVillagesByDistrict(district);
    setAvailableVillages(villages);
    if (villages.length > 0) {
      if (!village || !villages.some(v => v.name === village)) {
        setVillage(villages[0].name);
        setZipCode(villages[0].zip);
      }
    }
  }, [district]);

  // Calculate live rates whenever location or weight changes
  useEffect(() => {
    let isCancelled = false;

    async function loadRates() {
      if (!province || !city) return;

      // Try live API if Key exists
      if (isLiveMode && apiKeyInput.trim()) {
        setIsLoadingLive(true);
        const liveRates = await fetchLiveRajaOngkirCost({
          destinationProvince: province,
          destinationCity: city,
          destinationDistrict: district,
          destinationVillage: village,
          destinationZip: zipCode,
          weightGrams: weightInput,
          itemCount: copiesInput,
          apiKey: apiKeyInput
        });

        if (!isCancelled && liveRates && liveRates.length > 0) {
          setRates(liveRates);
          setIsLoadingLive(false);
          setApiStatusMessage('✅ Connected Live RajaOngkir API');
          applySelectedRate(liveRates);
          return;
        }
      }

      // Fallback or Precision Local Engine
      setIsLoadingLive(false);
      const localRates = calculateRajaOngkirRates({
        destinationProvince: province,
        destinationCity: city,
        destinationDistrict: district,
        destinationVillage: village,
        destinationZip: zipCode,
        weightGrams: weightInput,
        itemCount: copiesInput
      });

      if (!isCancelled) {
        setRates(localRates);
        applySelectedRate(localRates);
      }
    }

    function applySelectedRate(rateList: OngkirServiceResult[]) {
      if (rateList.length > 0) {
        let rateToSelect = rateList[0];
        if (selectedRate) {
          const matched = rateList.find(r => r.serviceName === selectedRate.serviceName);
          if (matched) rateToSelect = matched;
        }
        setSelectedRate(rateToSelect);

        const notifyKey = `${rateToSelect.serviceName}-${rateToSelect.cost}-${province}-${city}-${district}-${village}-${zipCode}`;
        if (lastNotifiedRef.current !== notifyKey) {
          lastNotifiedRef.current = notifyKey;
          if (onSelectRef.current) {
            onSelectRef.current(rateToSelect, {
              province,
              city,
              district,
              village,
              zip: zipCode
            });
          }
        }
      }
    }

    loadRates();

    return () => {
      isCancelled = true;
    };
  }, [province, city, district, village, zipCode, weightInput, copiesInput, isLiveMode, apiKeyInput]);

  const handleChooseRate = (rate: OngkirServiceResult) => {
    setSelectedRate(rate);
    const notifyKey = `${rate.serviceName}-${rate.cost}-${province}-${city}-${district}-${village}-${zipCode}`;
    lastNotifiedRef.current = notifyKey;
    if (onSelectRef.current) {
      onSelectRef.current(rate, {
        province,
        city,
        district,
        village,
        zip: zipCode
      });
    }
  };

  const handleSaveApiKey = () => {
    saveRajaOngkirKey(apiKeyInput, apiTypeInput);
    setIsLiveMode(Boolean(apiKeyInput.trim()));
    setShowApiKeyModal(false);
  };

  const calcWeightKg = Math.max(1, Math.ceil(weightInput / 1000));

  return (
    <div className={`rounded-2xl bg-slate-950 border border-slate-800 text-white ${compactMode ? 'p-3 space-y-3' : 'p-5 space-y-5 shadow-xl'}`}>
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Truck className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-serif font-bold text-white text-sm flex items-center gap-1.5 flex-wrap">
              <span>Kalkulator Ongkos Kirim Real-time</span>
              <span className="text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-full uppercase">
                Multi-Kurir Terintegrasi
              </span>
              {isLiveMode ? (
                <span className="text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-full flex items-center gap-1">
                  <Globe className="w-3 h-3 text-emerald-400" /> API Direct Terhubung
                </span>
              ) : (
                <span className="text-[10px] font-bold bg-sky-500/20 text-sky-300 border border-sky-500/30 px-2 py-0.5 rounded-full flex items-center gap-1">
                  <Database className="w-3 h-3 text-sky-400" /> Database Presisi 38 Provinsi
                </span>
              )}
            </h4>
            <p className="text-[11px] text-slate-400">
              Gudang Asal: <strong className="text-slate-300">{originCityName || 'Kota Yogyakarta (Kotagede / Warehouse Redaksi)'}</strong>
            </p>
          </div>
        </div>

        {/* API Key Modal Button (Shown only for Admin or explicit request) */}
        {showAdminApiKeyButton && (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowApiKeyModal(!showApiKeyModal)}
              className="px-2.5 py-1 rounded-xl bg-slate-900 border border-slate-700 hover:border-amber-500 text-xs text-slate-300 font-bold flex items-center gap-1.5 transition"
            >
              <Key className="w-3.5 h-3.5 text-amber-400" />
              <span>{apiKeyInput ? '⚙️ API Key Live' : '+ Set API Key Ekspedisi'}</span>
            </button>
          </div>
        )}
      </div>

      {/* Collapsible API Key Configuration Modal / Drawer */}
      {showAdminApiKeyButton && showApiKeyModal && (
        <div className="p-4 rounded-xl bg-slate-900 border border-amber-500/30 space-y-3 animate-fadeIn">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
              <Key className="w-4 h-4 text-amber-400" /> Pengaturan API Key Ekspedisi Direct
            </span>
            <span className="text-[10px] text-slate-400">Platform Integrasi Pengiriman</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div className="sm:col-span-2">
              <label className="text-[10px] text-slate-400 block mb-1">API Key Ekspedisi (Starter / Pro)</label>
              <input
                type="text"
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
                placeholder="Masukkan API Key Ekspedisi Pengiriman..."
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-amber-300 font-mono focus:outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label className="text-[10px] text-slate-400 block mb-1">Tipe Lisensi API</label>
              <select
                value={apiTypeInput}
                onChange={(e) => setApiTypeInput(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-amber-400"
              >
                <option value="starter">Starter (Standard)</option>
                <option value="pro">Pro / Enterprise</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs pt-1">
            <p className="text-[11px] text-slate-400">
              *Jika dikosongkan, sistem otomatis menggunakan Database Presisi 38 Provinsi & 514 Kota.
            </p>

            <div className="flex items-center gap-2">
              {apiKeyInput && (
                <button
                  type="button"
                  onClick={() => {
                    setApiKeyInput('');
                    saveRajaOngkirKey('', 'starter');
                    setIsLiveMode(false);
                    setShowApiKeyModal(false);
                  }}
                  className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 text-xs font-bold"
                >
                  Reset / Hapus
                </button>
              )}

              <button
                type="button"
                onClick={handleSaveApiKey}
                className="px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black shadow"
              >
                Simpan & Aktifkan API
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Form Selector Alamat Lengkap Presisi (38 Provinsi, 514 Kota, Kecamatan & Kelurahan) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        
        {/* Provinsi */}
        <div>
          <label className="block text-[11px] font-bold text-slate-300 mb-1 flex items-center gap-1">
            <MapPin className="w-3 h-3 text-amber-400" /> Provinsi Tujuan *
          </label>
          <select
            value={province}
            onChange={(e) => setProvince(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-xs text-white font-medium focus:outline-none focus:border-amber-400"
          >
            {INDONESIA_PROVINCES.map((prov) => (
              <option key={prov} value={prov}>{prov}</option>
            ))}
          </select>
        </div>

        {/* Kota / Kabupaten */}
        <div>
          <label className="block text-[11px] font-bold text-slate-300 mb-1 flex items-center gap-1">
            <Building className="w-3 h-3 text-sky-400" /> Kota / Kabupaten *
          </label>
          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-xs text-white font-medium focus:outline-none focus:border-amber-400"
          >
            {availableCities.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        {/* Kecamatan */}
        <div>
          <label className="block text-[11px] font-bold text-slate-300 mb-1 flex items-center gap-1">
            <Layers className="w-3 h-3 text-emerald-400" /> Kecamatan (District) *
          </label>
          <select
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-xs text-white font-medium focus:outline-none focus:border-amber-400"
          >
            {availableDistricts.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>

        {/* Kelurahan & Kode Pos */}
        <div>
          <label className="block text-[11px] font-bold text-slate-300 mb-1 flex items-center gap-1">
            <Navigation className="w-3 h-3 text-purple-400" /> Kelurahan / Kode Pos
          </label>
          <select
            value={village}
            onChange={(e) => {
              setVillage(e.target.value);
              const matched = availableVillages.find(v => v.name === e.target.value);
              if (matched) setZipCode(matched.zip);
            }}
            className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-xs text-white font-medium focus:outline-none focus:border-amber-400"
          >
            {availableVillages.map((v) => (
              <option key={v.name} value={v.name}>{v.name} ({v.zip})</option>
            ))}
          </select>
        </div>
      </div>

      {/* Input Eksemplar & Berat Paket */}
      <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <PackageCheck className="w-4 h-4 text-amber-400 shrink-0" />
          <div className="text-xs">
            <span className="text-slate-400 font-medium">Kuantitas & Berat: </span>
            <span className="font-bold text-white">{copiesInput} Eksemplar</span>
            <span className="text-slate-400 font-mono text-[11px]"> ({weightInput} gram = <strong className="text-amber-300">{calcWeightKg} Kg Ekspedisi</strong>)</span>
          </div>
        </div>

        {allowCustomWeight ? (
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <label className="text-[11px] text-slate-400 font-medium shrink-0">Atur Berat (Grams):</label>
            <input
              type="number"
              min="100"
              step="100"
              value={weightInput}
              onChange={(e) => setWeightInput(Math.max(100, parseInt(e.target.value) || 1000))}
              className="w-28 bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1 text-xs font-mono text-amber-400 font-bold focus:outline-none"
            />
          </div>
        ) : (
          <span className="text-[10px] text-sky-300 bg-sky-950/60 border border-sky-500/30 px-2.5 py-1 rounded-lg font-mono flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-sky-400" /> Berat buku diatur otomatis oleh sistem Redaksi
          </span>
        )}
      </div>

      {/* Rates Selection Table */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-extrabold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            Pilihan Kurir & Tarif Real-time ({rates.length} Opsi Layanan)
          </span>
          <span className="text-[10px] text-slate-400 font-mono truncate max-w-[280px]">
            Tujuan: {district}, {city}, {province}
          </span>
        </div>

        {isLoadingLive ? (
          <div className="p-6 text-center text-xs text-amber-300 font-bold bg-slate-900 rounded-xl animate-pulse">
            Mengambil tarif real-time langsung dari server ekspedisi...
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-64 overflow-y-auto pr-1">
            {rates.map((rate, idx) => {
              const isSelected = selectedRate?.serviceName === rate.serviceName;

              return (
                <button
                  key={`${rate.serviceName}-${idx}`}
                  type="button"
                  onClick={() => handleChooseRate(rate)}
                  className={`p-3 rounded-xl text-left border transition relative flex items-center justify-between ${
                    isSelected
                      ? 'bg-amber-500/10 border-amber-500 text-white shadow-lg shadow-amber-500/10 ring-1 ring-amber-500'
                      : 'bg-slate-900/90 border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-900'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5">
                      <span className="font-extrabold text-xs text-white">{rate.serviceName}</span>
                      {rate.isCargo && (
                        <span className="text-[9px] font-black bg-sky-500/20 text-sky-300 border border-sky-500/30 px-1.5 py-0.2 rounded">
                          CARGO
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-slate-400 leading-tight line-clamp-1">
                      {rate.serviceDescription}
                    </p>
                    <div className="flex items-center gap-2 text-[10px] text-slate-400">
                      <span className="flex items-center gap-1 font-mono text-slate-300">
                        <Clock className="w-3 h-3 text-amber-400" /> {rate.etdDays}
                      </span>
                      <span>•</span>
                      <span>{rate.weightKg} Kg</span>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <p className={`font-mono text-sm font-black ${isSelected ? 'text-amber-400' : 'text-emerald-400'}`}>
                      Rp {rate.cost.toLocaleString('id-ID')}
                    </p>
                    {isSelected ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-300 bg-amber-500/20 px-2 py-0.5 rounded-full mt-1">
                        <Check className="w-3 h-3 text-amber-400" /> Terpilih
                      </span>
                    ) : (
                      <span className="text-[10px] text-slate-500 block mt-1">Pilih Opsi</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {selectedRate && (
        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between text-xs text-amber-200">
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-amber-400 shrink-0" />
            <div>
              <span className="font-bold block">Kurir Terpilih: {selectedRate.serviceName}</span>
              <span className="text-[11px] text-amber-300/80">
                Estimasi Tiba: {selectedRate.etdDays} ({selectedRate.weightKg} Kg)
              </span>
            </div>
          </div>
          <span className="font-mono text-base font-black text-amber-400">
            Rp {selectedRate.cost.toLocaleString('id-ID')}
          </span>
        </div>
      )}
    </div>
  );
};
