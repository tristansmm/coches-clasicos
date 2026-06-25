import { useNavigate } from 'react-router-dom';
import { carsApi } from '../api';
import CarForm, { carToFormState } from '../components/CarForm.jsx';

export default function NuevoCoche() {
  const navigate = useNavigate();

  async function handleSubmit(payload, photoFiles) {
    const { data: car } = await carsApi.create(payload);
    if (photoFiles.length > 0) {
      await carsApi.uploadPhotos(car.id, photoFiles);
    }
    navigate(`/coches/${car.id}`);
  }

  return (
    <div className="max-w-3xl">
      <h1 className="font-serif text-2xl text-gold mb-6">Añadir coche</h1>
      <CarForm
        initial={carToFormState(null)}
        photos
        submitLabel="Guardar coche"
        onSubmit={handleSubmit}
        onCancel={() => navigate('/catalogo')}
      />
    </div>
  );
}
