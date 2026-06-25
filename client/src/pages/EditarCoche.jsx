import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { carsApi } from '../api';
import CarForm, { carToFormState } from '../components/CarForm.jsx';

export default function EditarCoche() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [car, setCar] = useState(null);

  useEffect(() => {
    carsApi.get(id).then(({ data }) => setCar(data));
  }, [id]);

  async function handleSubmit(payload) {
    await carsApi.update(id, payload);
    navigate(`/coches/${id}`);
  }

  if (!car) return <p className="text-gray-400">Cargando…</p>;

  return (
    <div className="max-w-3xl">
      <h1 className="font-serif text-2xl text-gold mb-6">
        Editar {car.brand} {car.model}
      </h1>
      <CarForm
        initial={carToFormState(car)}
        submitLabel="Guardar cambios"
        onSubmit={handleSubmit}
        onCancel={() => navigate(`/coches/${id}`)}
      />
    </div>
  );
}
