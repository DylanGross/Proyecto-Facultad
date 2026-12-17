'use client';

import { useAuthGuard } from '@/hooks/auth/useAuthGuard';
import useAuth from '@/hooks/auth/useAuth';
import { useVisitas } from '@/hooks/visita/useVisita';

import Header from '@/components/layout/Header';
import BotonVolver from '@/components/layout/BotonVolver';

import { FaMapMarkedAlt } from "react-icons/fa";
import { FaStoreAlt } from "react-icons/fa";
import { FaGoogle } from "react-icons/fa";



import React, { useRef, useEffect, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { set } from 'date-fns';
import toast from 'react-hot-toast';

// [DEMO TEMPORAL] No consumir tokens del entorno durante la presentación demo.
const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_DEMO_MODE === 'false'
    ? process.env.NEXT_PUBLIC_MAPBOX_TOKEN
    : undefined;


export default function Ruteo() {
    if (MAPBOX_TOKEN) mapboxgl.accessToken = MAPBOX_TOKEN;
    const mapContainer = useRef(null);
    const mapRef = useRef<mapboxgl.Map | null>(null); // referencia al mapa
    const markersRef = useRef<mapboxgl.Marker[]>([]); // Para limpiar los marcadores viejos
    const ubicacionMarkerRef = useRef<mapboxgl.Marker | null>(null); // Para el marcador de ubicación del usuario

    //ruteo
    const [rutaOptimizada, setRutaOptimizada] = useState<{
        distance: number;
        duration: number;
        geometry: {
            type: string;
            coordinates: number[][];
        };
    } | null>(null);
    const [ordenOptimizado, setOrdenOptimizado] = useState<number[]>([]);
    const [cargandoRuta, setCargandoRuta] = useState(false);
    const [ubicacionUsuario, setUbicacionUsuario] = useState<{ lng: number; lat: number } | null>(null);
    const [cargandoUbicacion, setCargandoUbicacion] = useState(false);


    const [fechaSeleccionada, setFechaSeleccionada] = useState(() => {
        const hoy = new Date();
        return hoy.toISOString().slice(0, 10); // formato 'YYYY-MM-DD'
    });


    const { user, loading: authLoading } = useAuthGuard('vendedor');
    const vendedorId = user?.vendedorId ?? null;

    // Solo llamar useVisitas con filtros correctos cuando tengamos el vendedorId
    const { visitas } = useVisitas(
        vendedorId !== null
            ? { vendedorId, estado: 'pendiente', fecha: fechaSeleccionada }
            : authLoading
                ? { vendedorId: -1 } // Valor temporal que no traerá resultados mientras carga auth
                : {}, // Si no está cargando y no hay vendedorId, no traer nada
        {} // opciones de paginación
    );


    // EFECTO 1: Crear el mapa UNA SOLA VEZ (solo cuando se monta el componente)
    useEffect(() => {
        if (!MAPBOX_TOKEN || !mapContainer.current || mapRef.current) return; // Si ya existe, no crear otro

        const map = new mapboxgl.Map({
            container: mapContainer.current,
            style: 'mapbox://styles/mapbox/streets-v11',
            center: [-60.3059936, -32.029871],
            zoom: 13,
            pitch: 0 //Fuerza la vista desde arriba
        });

        mapRef.current = map; // guardamos la instancia

        return () => {
            map.remove();
            mapRef.current = null;
        };
    }, []); // ← Array vacío = solo se ejecuta UNA vez

    // EFECTO 2: Actualizar SOLO los marcadores cuando cambien las visitas
    useEffect(() => {
        if (!mapRef.current) return; // Esperar a que exista el mapa

        // Limpiar marcadores anteriores
        markersRef.current.forEach(marker => marker.remove());
        markersRef.current = [];

        // Agregar nuevos marcadores
        visitas.forEach((visita) => {
            const cliente = visita.cliente;
            if (cliente?.latitud && cliente?.longitud) {
                const marker = new mapboxgl.Marker({ color: 'red' })
                    .setLngLat([cliente.longitud, cliente.latitud])
                    .setPopup(new mapboxgl.Popup().setText(cliente.nombreComercio ?? "Cliente desconocido"))
                    .addTo(mapRef.current!);

                markersRef.current.push(marker); // Guardar referencia para limpiar después
            }
        });
    }, [visitas]); // ← Solo se ejecuta cuando cambian las visitas

    const handleCentrarVisita = (lat: number, lng: number) => {
        if (mapRef.current) {
            mapRef.current.flyTo({
                center: [lng, lat],
                zoom: 15,
                speed: 1.5,
                curve: 1.2,
                essential: true
            });
        }
    };

    const optimizarRuta = async () => {
        // 1. Validar que haya al menos 2 visitas con coordenadas
        const visitasConCoordenadas = visitas.filter(
            v => v.cliente?.latitud && v.cliente?.longitud
        );

        if (visitasConCoordenadas.length < 1) {
            alert('Necesitas al menos 1 visita con ubicación para optimizar la ruta');
            return;
        }

        if (!MAPBOX_TOKEN) {
            // [DEMO TEMPORAL] Simular la optimización con las coordenadas de las visitas, sin llamar a Mapbox.
            const coordinates = visitasConCoordenadas.map((visita) => [
                visita.cliente!.longitud!,
                visita.cliente!.latitud!,
            ]);
            const routeCoordinates = coordinates.length > 1
                ? [...coordinates, coordinates[0]]
                : coordinates;
            setRutaOptimizada({
                distance: visitasConCoordenadas.length * 1400,
                duration: visitasConCoordenadas.length * 300,
                geometry: { type: 'LineString', coordinates: routeCoordinates },
            });
            setOrdenOptimizado(ubicacionUsuario
                ? [0, ...visitas.map((_, index) => index + 1)]
                : visitas.map((_, index) => index));
            toast.success('Ruta de demostración preparada');
            return;
        }

        setCargandoRuta(true);

        try {
            // Construir array de coordenadas
            let coordinates: number[][] = [];

            // Ubicación por defecto (Otto Sagemuller, Rosario)
            const ubicacionPorDefecto = { lat: -32.027949, lng: -60.305519 };
            const puntoPartida = ubicacionUsuario || ubicacionPorDefecto;

            // Agregar punto de partida (ubicación del usuario o por defecto)
            coordinates.push([puntoPartida.lng, puntoPartida.lat]);
            console.log('🏁 Punto de inicio:', ubicacionUsuario ? 'Ubicación del usuario' : 'Ubicación por defecto (Otto Sagemuller)', puntoPartida);


            // 2. Extraer coordenadas en formato [longitud, latitud]
            const visitasCoords = visitasConCoordenadas
                .map(v => {
                    const lng = v.cliente?.longitud;
                    const lat = v.cliente?.latitud;
                    if (typeof lng === 'number' && typeof lat === 'number') {
                        return [lng, lat];
                    }
                    return null;
                })
                .filter((coord): coord is [number, number] => coord !== null);//filtra valores null
            coordinates = coordinates.concat(visitasCoords);


            if (coordinates.length < 2) {
                alert('Necesitas al menos 2 puntos (ubicación + 1 visita)');
                return;
            }


            // 3. Convertir a formato de Mapbox: "lng,lat;lng,lat;lng,lat"
            const coordsString = coordinates.map(c => c.join(',')).join(';');

            // 4. Construir URL de la API
            const url = `https://api.mapbox.com/optimized-trips/v1/mapbox/driving/${coordsString}?` +
                `access_token=${mapboxgl.accessToken}&` +
                `source=first&` +       // Empezar desde el primer punto
                `destination=last&` +   // Terminar en el último punto
                `roundtrip=true&` +    // Volver al inicio
                `geometries=geojson`;   // Formato de geometría

            console.log('🚗 Llamando a Mapbox Optimization API...');

            // 5. Hacer la petición
            const response = await fetch(url);

            if (!response.ok) {
                throw new Error(`Error ${response.status}: ${response.statusText}`);
            }

            const data = await response.json();

            console.log('✅ Respuesta de Mapbox:', data);

            // 6. Guardar la ruta optimizada
            setRutaOptimizada(data.trips[0]);

            // 7. Guardar el orden optimizado de las visitas
            const waypoints = data.waypoints;
            const orden = waypoints.map((wp: { waypoint_index: number }) => wp.waypoint_index);
            setOrdenOptimizado(orden);

            console.log('📍 Orden optimizado:', orden);

            // 8. Dibujar la ruta en el mapa
            dibujarRutaEnMapa(data.trips[0].geometry);

        } catch (error) {
            console.error('❌ Error al optimizar ruta:', error);
            alert('Error al optimizar la ruta. Revisa la consola para más detalles.');
        } finally {
            setCargandoRuta(false);
        }
    };

    const dibujarRutaEnMapa = (geometry: { type: string; coordinates: number[][] }) => {
        if (!mapRef.current) return;

        const map = mapRef.current;

        // Eliminar ruta anterior si existe
        if (map.getSource('route')) {
            map.removeLayer('route');
            map.removeSource('route');
        }

        // Agregar la nueva ruta como capa
        map.addSource('route', {
            type: 'geojson',
            data: {
                type: 'Feature',
                properties: {},
                geometry: {
                    type: 'LineString',
                    coordinates: geometry.coordinates
                }
            }
        });

        map.addLayer({
            id: 'route',
            type: 'line',
            source: 'route', //usa los datos de la fuente source
            layout: {
                'line-join': 'round',
                'line-cap': 'round'
            },
            paint: {
                'line-color': '#3b82f6',
                'line-width': 5,
                'line-opacity': 0.75
            }
        });

        // Ajustar el zoom para mostrar toda la ruta
        const coordinates = geometry.coordinates;
        const bounds = coordinates.reduce((bounds: mapboxgl.LngLatBounds, coord: number[]) => {
            return bounds.extend(coord as [number, number]);
        }, new mapboxgl.LngLatBounds(coordinates[0] as [number, number], coordinates[0] as [number, number]));

        map.fitBounds(bounds, { padding: 50 });

        console.log('🗺️ Ruta dibujada en el mapa');
    };

    const obtenerUbicacionUsuario = () => {
        if (!navigator.geolocation) {
            alert('Tu navegador no soporta geolocalización');
            return;
        }
        setCargandoUbicacion(true);


        navigator.geolocation.getCurrentPosition(
            (position) => {
                const ubicacion = {
                    lng: position.coords.longitude,
                    lat: position.coords.latitude
                };
                setUbicacionUsuario(ubicacion);
                setCargandoUbicacion(false);

                toast.success('Ubicación obtenida correctamente');

                console.log('📍 Ubicación del usuario:', ubicacion);

                // Centrar el mapa en la ubicación del usuario
                if (mapRef.current) {
                    mapRef.current.flyTo({
                        center: [ubicacion.lng, ubicacion.lat],
                        zoom: 13
                    });

                    // Eliminar el marcador de ubicación anterior si existe
                    if (ubicacionMarkerRef.current) {
                        ubicacionMarkerRef.current.remove();
                    }

                    // Crear marcador personalizado con ícono de camión
                    const el = document.createElement('div');
                    el.className = 'custom-marker';
                    el.innerHTML = `
                        <svg stroke="currentColor" fill="currentColor" stroke-width="0" viewBox="0 0 640 512" height="30px" width="30px" xmlns="http://www.w3.org/2000/svg">
                            <path d="M624 352h-16V243.9c0-12.7-5.1-24.9-14.1-33.9L494 110.1c-9-9-21.2-14.1-33.9-14.1H416V48c0-26.5-21.5-48-48-48H48C21.5 0 0 21.5 0 48v320c0 26.5 21.5 48 48 48h16c0 53 43 96 96 96s96-43 96-96h128c0 53 43 96 96 96s96-43 96-96h48c8.8 0 16-7.2 16-16v-32c0-8.8-7.2-16-16-16zM160 464c-26.5 0-48-21.5-48-48s21.5-48 48-48 48 21.5 48 48-21.5 48-48 48zm320 0c-26.5 0-48-21.5-48-48s21.5-48 48-48 48 21.5 48 48-21.5 48-48 48zm80-208H416V144h44.1l99.9 99.9V256z"></path>
                        </svg>
                    `;
                    el.style.color = '#201F1F'; // Azul para diferenciar
                    el.style.cursor = 'pointer';
                    el.style.display = 'flex';
                    el.style.alignItems = 'center';
                    el.style.justifyContent = 'center';

                    // Crear el marcador y guardarlo en la ref
                    const marker = new mapboxgl.Marker({ element: el })
                        .setLngLat([ubicacion.lng, ubicacion.lat])
                        .setPopup(new mapboxgl.Popup().setText('Tu ubicación'))
                        .addTo(mapRef.current);
                    
                    ubicacionMarkerRef.current = marker;
                }

            },
            (error) => {
                console.error('❌ Error al obtener ubicación:', error);
                alert('No se pudo obtener tu ubicación. Asegúrate de dar permisos al navegador.');
                setCargandoUbicacion(false);
            },
            {
                enableHighAccuracy: true, // Mejor precisión (usa GPS)
                timeout: 10000,           // 10 segundos máximo
                maximumAge: 0             // No usar ubicación en caché
            }
        );
    };

    // Función reutilizable para ordenar las visitas según el orden optimizado
    const obtenerVisitasOrdenadas = () => {
        // Si no hay orden optimizado, devolver las visitas originales
        if (ordenOptimizado.length === 0) {
            return visitas;
        }

        // Si hay ubicación del usuario, el primer índice (0) es la ubicación
        // Los índices de las visitas empiezan desde 1
        const offset = ubicacionUsuario ? 1 : 0;

        return ordenOptimizado
            .slice(offset) // Omitir el índice de ubicación del usuario si existe
            .map(idx => visitas[idx - offset]) // Ajustar índices
            .filter(v => v !== undefined); // Filtrar undefined por seguridad
    };

    const exportarAGoogleMaps = () => {
        if (!rutaOptimizada || ordenOptimizado.length === 0) {
            toast.error('No hay una ruta optimizada para exportar');
            return;
        }

        try {
            // Construir la URL para Google Maps con parámetros para ruta de ida y vuelta
            const baseUrl = 'https://www.google.com/maps/dir/';
            
            // Ubicación por defecto (Otto Sagemuller, Rosario)
            const ubicacionPorDefecto = { lat: -32.027949, lng: -60.305519 };
            const puntoPartida = ubicacionUsuario || ubicacionPorDefecto;
            
            console.log('📍 Punto de partida:', ubicacionUsuario ? 'Ubicación del usuario' : 'Ubicación por defecto (Otto Sagemuller)', puntoPartida);

            // Construir waypoints usando un solo array con const y métodos inmutables
            const waypoints = [`${puntoPartida.lat},${puntoPartida.lng}`];

            // Si hay orden optimizado, usar ese orden para las visitas
            if (ordenOptimizado.length > 0) {
                console.log('🔢 Orden optimizado:', ordenOptimizado);
                
                // Obtener las visitas en el orden optimizado usando la función reutilizable
                const visitasOrdenadas = obtenerVisitasOrdenadas();
                
                visitasOrdenadas.forEach((visita) => {
                    if (visita && visita.cliente?.latitud && visita.cliente?.longitud) {
                        const lat = visita.cliente.latitud;
                        const lng = visita.cliente.longitud;
                        console.log(`🏪 Visita #${waypoints.length}: ${visita.cliente.nombreComercio} (${lat}, ${lng})`);
                        waypoints.push(`${lat},${lng}`);
                    }
                });
            }

            // Agregar el punto de retorno para completar el viaje de ida y vuelta
            if (waypoints.length > 1) {
                waypoints.push(`${puntoPartida.lat},${puntoPartida.lng}`);
                console.log('🏁 Punto de retorno:', ubicacionUsuario ? 'Ubicación del usuario' : 'Ubicación por defecto', puntoPartida);
            }

            if (waypoints.length < 2) {
                toast.error('Se necesitan al menos 2 puntos para crear una ruta en Google Maps');
                return;
            }

            // Construir la URL completa con parámetros para optimización
            const url = baseUrl + waypoints.join('/') + '/?entry=ttu';
            console.log('🗺️ URL de Google Maps generada:', url);

            // Abrir Google Maps en una nueva pestaña
            window.open(url, '_blank');
            
            toast.success('Exportando ruta optimizada a Google Maps (ida y vuelta)...');
        } catch (error) {
            console.error('❌ Error al exportar a Google Maps:', error);
            toast.error('Error al exportar la ruta a Google Maps');
        }
    };

    useEffect(() => {
    setRutaOptimizada(null);
    setOrdenOptimizado([]);
    // Opcional: borrar la línea del mapa si existe
    if (mapRef.current && mapRef.current.getSource('route')) {
        mapRef.current.removeLayer('route');
        mapRef.current.removeSource('route');
    }
}, [fechaSeleccionada]);



    return (
        <div className='min-h-screen bg-linear-to-b from-white to-gray-200 flex flex-col items-center gap-3 pt-12 md:pt-4 pb-6'>
            <Header icon={<FaMapMarkedAlt className="text-3xl" />} />
            <div className="w-full flex justify-start px-4">
                <BotonVolver />
            </div>
            
            {/* Controles de fecha */}
            <div className="flex items-center justify-center gap-2 md:gap-4 px-4 mt-3">
                <button
                    onClick={() => {
                        const nuevaFecha = new Date(fechaSeleccionada);
                        nuevaFecha.setDate(nuevaFecha.getDate() - 1);
                        setFechaSeleccionada(nuevaFecha.toISOString().slice(0, 10));
                    }}
                    className="px-2 md:px-3 py-1 text-sm md:text-base rounded bg-neutral-800 text-white border border-red-700 cursor-pointer hover:scale-105 transition"
                >
                    ← Anterior
                </button>
                <span className="font-bold text-sm md:text-lg text-neutral-800 bg-white px-3 md:px-4 py-2 rounded shadow">
                    {fechaSeleccionada.split('-').reverse().join('/')}
                </span>

                <button
                    onClick={() => {
                        const nuevaFecha = new Date(fechaSeleccionada);
                        nuevaFecha.setDate(nuevaFecha.getDate() + 1);
                        setFechaSeleccionada(nuevaFecha.toISOString().slice(0, 10));
                    }}
                    className="px-2 md:px-3 py-1 text-sm md:text-base rounded bg-neutral-800 text-white border border-red-700 cursor-pointer hover:scale-105 transition"
                >
                    Siguiente →
                </button>
            </div>
            
            {/* Contenedor principal - layout diferente en mobile vs desktop */}
            <div className='flex flex-col md:flex-row justify-center rounded-lg w-full max-w-[95vw] md:max-w-5xl bg-white shadow-2xl p-2 md:p-4 gap-4'>
                
                {/* Mapa */}
                {MAPBOX_TOKEN ? (
                    <div ref={mapContainer} className='w-full md:w-[750px] h-[300px] md:h-[555px] rounded-lg focus:outline-none' />
                ) : (
                    <div className='w-full md:w-[750px] h-[300px] md:h-[555px] rounded-lg bg-neutral-100 border border-neutral-300 flex items-center justify-center text-neutral-600 text-sm'>
                        {/* [DEMO TEMPORAL] Mantiene el espacio del mapa cuando falta un token propio. */}
                        Mapa de demostración: ubicaciones de ejemplo
                    </div>
                )}
                
                {/* Lista de visitas - a la derecha en desktop, abajo en mobile */}
                <div className='flex flex-col justify-start items-center w-full md:w-[300px] bg-neutral-800 rounded-lg shadow p-3 md:p-5 max-h-[250px] md:max-h-none overflow-y-auto'>
                    <h2 className='text-base md:text-lg font-bold mb-3 text-white sticky top-0 bg-neutral-800 z-10 pb-2'>Visitas en el mapa</h2>
                    {visitas.length === 0 ? (
                        <span className='text-gray-500 text-sm'>No hay visitas para mostrar</span>
                    ) : (
                        <div className='grid grid-cols-2 md:grid-cols-1 gap-2 w-full'>
                            {(() => {
                                const visitasMostradas = obtenerVisitasOrdenadas();

                                return visitasMostradas.map((visita, idx) => (
                                    <div
                                        key={visita.id}
                                        onClick={() => visita.cliente?.latitud && visita.cliente?.longitud && handleCentrarVisita(visita.cliente.latitud, visita.cliente.longitud)}
                                        className='p-1.5 bg-linear-to-b from-neutral-900 to-neutral-800 rounded shadow text-center w-full border-2 border-red-700 cursor-pointer hover:scale-105 transition'
                                    >
                                        {ordenOptimizado.length > 0 && (
                                            <div className='flex justify-end mb-1'>
                                                <div className='bg-blue-600 text-white px-2 py-0.5 rounded-full text-xs font-bold'>
                                                    #{idx + 1}
                                                </div>
                                            </div>
                                        )}
                                        <div className='text-sm md:text-base'>
                                            <span className='font-semibold text-white'>{`${visita.cliente?.nombreComercio ?? 'Cliente desconocido'}`}</span>
                                            <p className='text-gray-400 text-xs'>{visita.cliente?.ciudad ?? 'Ciudad desconocida'}</p>
                                        </div>
                                        <span className='text-xs text-gray-500'>{visita.cliente?.nombre} {visita.cliente?.apellido}</span>
                                    </div>
                                ));
                            })()}
                        </div>
                    )}
                </div>
            </div>
            
            {/* Controles de ruteo - abajo en mobile, parte del contenedor en desktop */}
            <div className='flex flex-col md:flex-row justify-center md:justify-start gap-2 md:gap-3 w-full max-w-[95vw] md:max-w-5xl px-2'>
                <button
                    onClick={obtenerUbicacionUsuario}
                    className='px-2 md:px-3 h-11 md:h-12 text-sm md:text-base rounded-lg font-semibold transition shadow-lg bg-neutral-800 hover:bg-neutral-950 cursor-pointer border-2 border-red-700 text-white hover:shadow-xl bg-linear-to-b from-neutral-900 to-neutral-800'
                >
                    {cargandoUbicacion ? 'Obteniendo...' : '📍 Ubicación'}
                </button>
                
                <div className='flex flex-col md:flex-row gap-2'>
                    <button
                        onClick={optimizarRuta}
                        disabled={cargandoRuta || visitas.length < 2}
                        className={`px-2 md:px-3 h-11 md:h-12 text-sm md:text-base rounded-lg font-semibold transition shadow-lg ${cargandoRuta || visitas.length < 2
                            ? 'bg-gray-400 cursor-not-allowed text-gray-700'
                            : 'bg-blue-600 hover:bg-blue-700 text-white hover:shadow-xl'
                        }`}
                    >
                        {cargandoRuta ? '🔄 Optimizando...' : 'Optimizar Ruta'}
                    </button>
                    
                    {rutaOptimizada && (
                        <>
                            <div className='bg-green-600 text-white text-center text-xs md:text-sm px-2 py-1.5 md:py-2 rounded-lg shadow-lg bg-linear-to-b from-neutral-900 to-neutral-800 border-2 border-red-700'>
                                <p className='font-bold'>✅ Ruta optimizada:</p>
                                <p>{(rutaOptimizada.distance / 1000).toFixed(2)} km - {Math.round(rutaOptimizada.duration / 60)} min</p>
                            </div>
                            
                            <button
                                onClick={exportarAGoogleMaps}
                                className='px-2 md:px-3 h-11 md:h-12 text-sm md:text-base rounded-lg font-semibold transition shadow-lg bg-red-600 hover:bg-red-700 text-white hover:shadow-xl cursor-pointer border-2 border-red-700'
                            >
                                <FaGoogle className="inline mr-1 md:mr-2" />
                                <span className="hidden md:inline">Exportar a </span>Google Maps
                            </button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}

