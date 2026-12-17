export default function AccesoDenegado() {
  return (
    <div className="flex items-center justify-center h-screen bg-gray-100">
      <div className="bg-white p-8 rounded-lg shadow text-center">
        <h1 className="text-2xl font-bold mb-4 text-red-600">Acceso denegado</h1>
        <p className="text-lg">No tiene permisos para acceder a esta sección.</p>
      </div>
    </div>
  );
}
