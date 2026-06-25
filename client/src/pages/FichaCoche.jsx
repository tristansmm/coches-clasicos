import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Wrench, Gauge, Calendar, Banknote, Plus, Upload, Pencil, Trash2, Star, FileText } from 'lucide-react';
import { carsApi } from '../api';
import { useAuth } from '../hooks/useAuth.jsx';
import MaintenanceForm from '../components/MaintenanceForm.jsx';

const DOC_TYPE_LABELS = {
  permiso_circulacion: 'Permiso de circulación',
  seguro: 'Seguro',
  ficha_tecnica: 'Ficha técnica',
  otro: 'Otro',
};

const TYPE_LABELS = {
  oil_change: 'Cambio de aceite',
  itv: 'ITV',
  revision: 'Revisión general',
  repair: 'Reparación',
  bodywork: 'Carrocería / pintura',
  other: 'Otro',
};

export default function FichaCoche() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const [car, setCar] = useState(null);
  const [activePhoto, setActivePhoto] = useState(null);
  const [typeFilter, setTypeFilter] = useState('');
  const [showMaintenanceForm, setShowMaintenanceForm] = useState(false);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [uploadingDocs, setUploadingDocs] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const fileInputRef = useRef(null);
  const docInputRef = useRef(null);

  function reload() {
    carsApi.get(id).then(({ data }) => {
      setCar(data);
      const primary = data.photos?.find((p) => p.isPrimary) || data.photos?.[0];
      setActivePhoto((prev) => prev || primary);
    });
  }

  useEffect(() => {
    reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function handlePhotoUpload(e) {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploadingPhotos(true);
    try {
      await carsApi.uploadPhotos(id, files);
      reload();
    } finally {
      setUploadingPhotos(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  async function handleSetPrimary(photoId) {
    await carsApi.setPrimaryPhoto(id, photoId);
    reload();
  }

  async function handleDeletePhoto(photoId) {
    await carsApi.deletePhoto(id, photoId);
    if (activePhoto?.id === photoId) setActivePhoto(null);
    reload();
  }

  async function handleDocUpload(e) {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploadingDocs(true);
    try {
      await carsApi.uploadDocuments(id, files);
      reload();
    } finally {
      setUploadingDocs(false);
      if (docInputRef.current) docInputRef.current.value = '';
    }
  }

  async function handleDeleteDoc(docId) {
    await carsApi.deleteDocument(id, docId);
    reload();
  }

  async function handleDeleteCar() {
    if (!window.confirm(`¿Eliminar definitivamente ${car.brand} ${car.model}? Esta acción no se puede deshacer.`)) {
      return;
    }
    setDeleting(true);
    try {
      await carsApi.remove(id);
      navigate('/catalogo');
    } finally {
      setDeleting(false);
    }
  }

  if (!car) return <p className="text-gray-400">Cargando…</p>;

  const maintenance = typeFilter
    ? car.maintenance?.filter((m) => m.type === typeFilter)
    : car.maintenance;

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <div className="aspect-video bg-black/30 rounded-xl overflow-hidden mb-3">
            {activePhoto ? (
              <img src={activePhoto.url} alt={car.brand} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-600">
                Sin foto
              </div>
            )}
          </div>
          <div className="flex gap-2 overflow-x-auto items-center">
            {car.photos?.map((p) => (
              <div key={p.id} className="relative group flex-shrink-0">
                <button
                  onClick={() => setActivePhoto(p)}
                  className={`w-20 h-14 rounded-md overflow-hidden border-2 ${
                    activePhoto?.id === p.id ? 'border-gold' : 'border-transparent'
                  }`}
                >
                  <img src={p.url} alt="" className="w-full h-full object-cover" />
                </button>
                {p.isPrimary && (
                  <Star size={12} className="absolute top-1 left-1 text-gold fill-gold" />
                )}
                {isAdmin && (
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-1 transition-opacity">
                    {!p.isPrimary && (
                      <button
                        title="Marcar como principal"
                        onClick={() => handleSetPrimary(p.id)}
                        className="text-gray-200 hover:text-gold"
                      >
                        <Star size={14} />
                      </button>
                    )}
                    <button
                      title="Eliminar foto"
                      onClick={() => handleDeletePhoto(p.id)}
                      className="text-gray-200 hover:text-burgundy"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                )}
              </div>
            ))}
            {isAdmin && (
              <label className="w-20 h-14 rounded-md border-2 border-dashed border-white/20 flex-shrink-0 flex items-center justify-center text-gray-400 hover:text-gold hover:border-gold cursor-pointer">
                {uploadingPhotos ? (
                  <span className="text-xs">…</span>
                ) : (
                  <Upload size={16} />
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={handlePhotoUpload}
                />
              </label>
            )}
          </div>
        </div>

        <div>
          <div className="flex items-start justify-between">
            <div>
              <h1 className="font-serif text-3xl text-gold mb-1">
                {car.brand} {car.model}
              </h1>
              <p className="text-gray-400 mb-4">{car.year}</p>
            </div>
            {isAdmin && (
              <div className="flex gap-2">
                <Link
                  to={`/coches/${id}/editar`}
                  className="flex items-center gap-1 text-sm text-gray-300 hover:text-gold border border-white/10 rounded-md px-3 py-1.5"
                >
                  <Pencil size={14} /> Editar
                </Link>
                <button
                  onClick={handleDeleteCar}
                  disabled={deleting}
                  className="flex items-center gap-1 text-sm text-gray-300 hover:text-burgundy border border-white/10 rounded-md px-3 py-1.5 disabled:opacity-50"
                >
                  <Trash2 size={14} /> {deleting ? 'Eliminando…' : 'Eliminar'}
                </button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 text-sm">
            <Field label="Matrícula" value={car.licensePlate} />
            <Field label="Bastidor" value={car.vin} />
            <Field label="Color" value={car.color} />
            <Field label="Carrocería" value={car.bodyType} />
            <Field label="Motor" value={car.engineCC ? `${car.engineCC} cc` : null} />
            <Field label="Potencia" value={car.power} />
            <Field label="Combustible" value={car.fuelType} />
            <Field label="Plazas" value={car.seats} />
            <Field label="Km actuales" value={car.currentKm ? `${car.currentKm.toLocaleString('es-ES')} km` : null} />
            {isAdmin && (
              <Field
                label="Valoración"
                value={car.estimatedValue ? `${car.estimatedValue.toLocaleString('es-ES')} €` : null}
              />
            )}
          </div>

          {car.description && (
            <p className="mt-4 text-gray-300 leading-relaxed">{car.description}</p>
          )}
        </div>
      </div>

      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-serif text-xl text-gold flex items-center gap-2">
            <Wrench size={20} /> Historial de mantenimiento
          </h2>
          <div className="flex items-center gap-2">
            <select
              className="bg-charcoal2 border border-white/10 rounded-md px-2 py-1 text-sm text-gray-200"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="">Todos los tipos</option>
              {Object.entries(TYPE_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
            {isAdmin && (
              <button
                onClick={() => setShowMaintenanceForm(true)}
                className="flex items-center gap-1 bg-gold text-charcoal font-semibold rounded-md px-3 py-1.5 text-sm hover:bg-gold/90"
              >
                <Plus size={14} /> Añadir
              </button>
            )}
          </div>
        </div>

        {!maintenance || maintenance.length === 0 ? (
          <p className="text-gray-400">Sin registros todavía.</p>
        ) : (
          <ol className="relative border-l border-white/10 ml-2 space-y-6">
            {maintenance.map((m) => (
              <li key={m.id} className="ml-4">
                <div className="absolute w-2.5 h-2.5 bg-gold rounded-full -left-[5px] mt-1.5" />
                <p className="text-sm text-gray-400 flex items-center gap-2">
                  <Calendar size={14} /> {new Date(m.date).toLocaleDateString('es-ES')}
                  {m.km && (
                    <span className="flex items-center gap-1">
                      <Gauge size={14} /> {m.km.toLocaleString('es-ES')} km
                    </span>
                  )}
                  {m.cost != null && (
                    <span className="flex items-center gap-1">
                      <Banknote size={14} /> {m.cost} €
                    </span>
                  )}
                </p>
                <p className="text-gray-100 font-medium">{TYPE_LABELS[m.type] || m.type}</p>
                <p className="text-gray-300">{m.description}</p>
                {m.workshop && <p className="text-sm text-gray-500">Taller: {m.workshop}</p>}
              </li>
            ))}
          </ol>
        )}
      </section>

      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-serif text-xl text-gold flex items-center gap-2">
            <FileText size={20} /> Documentación
          </h2>
          {isAdmin && (
            <label className="flex items-center gap-1 bg-gold text-charcoal font-semibold rounded-md px-3 py-1.5 text-sm hover:bg-gold/90 cursor-pointer">
              {uploadingDocs ? '…' : (
                <>
                  <Plus size={14} /> Subir documento
                </>
              )}
              <input
                ref={docInputRef}
                type="file"
                accept="application/pdf,image/*"
                multiple
                className="hidden"
                onChange={handleDocUpload}
              />
            </label>
          )}
        </div>

        {!car.documents || car.documents.length === 0 ? (
          <p className="text-gray-400">Sin documentos adjuntos.</p>
        ) : (
          <div className="space-y-2">
            {car.documents.map((d) => (
              <div
                key={d.id}
                className="flex items-center justify-between bg-charcoal2 border border-white/10 rounded-md px-4 py-2"
              >
                <a
                  href={d.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-gray-200 hover:text-gold flex items-center gap-2"
                >
                  <FileText size={16} /> {d.label || DOC_TYPE_LABELS[d.type] || d.type}
                </a>
                {isAdmin && (
                  <button onClick={() => handleDeleteDoc(d.id)} className="text-gray-400 hover:text-burgundy">
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {showMaintenanceForm && (
        <MaintenanceForm
          carId={id}
          onClose={() => setShowMaintenanceForm(false)}
          onCreated={() => reload()}
        />
      )}
    </div>
  );
}

function Field({ label, value }) {
  if (!value) return null;
  return (
    <div>
      <p className="text-gray-500">{label}</p>
      <p className="text-gray-100">{value}</p>
    </div>
  );
}
