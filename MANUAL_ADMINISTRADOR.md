# Manual de Usuario - Administrador
## Sistema VadaCorp

---

## Tabla de Contenidos
1. [Introducción](#introducción)
2. [Acceso al Sistema](#acceso-al-sistema)
3. [Panel Principal](#panel-principal)
4. [Gestión de Vendedores](#gestión-de-vendedores)
5. [Gestión de Visitas](#gestión-de-visitas)
6. [Gestión de Clientes](#gestión-de-clientes)
7. [Agenda de Visitas](#agenda-de-visitas)
8. [Sugerencias](#sugerencias)
9. [Gestión de Administradores](#gestión-de-administradores)
10. [Cerrar Sesión](#cerrar-sesión)

---

## 1. Introducción

Bienvenido al Manual de Usuario para Administradores del Sistema VadaCorp. Este sistema está diseñado para facilitar la gestión integral de vendedores, clientes, visitas y sugerencias de su organización.

Como administrador, usted tiene acceso completo a todas las funcionalidades del sistema, incluyendo:
- Gestión de vendedores y administradores
- Supervisión de visitas
- Administración de clientes
- Visualización de agenda
- Gestión de sugerencias

---

## 2. Acceso al Sistema

### 2.1 Iniciar Sesión

1. **Abrir el navegador web** y dirigirse a la URL del sistema VadaCorp
2. En la pantalla de inicio de sesión, ingresar:
   - **Email:** Su correo electrónico registrado
   - **Contraseña:** Su contraseña personal
3. Hacer clic en el botón **"Iniciar Sesión"**

### 2.2 Recuperación de Contraseña

Si olvidó su contraseña, contacte con el administrador principal del sistema para restablecerla.

### 2.3 Requisitos del Sistema

- Navegador web actualizado (Chrome, Firefox, Edge, Safari)
- Conexión a Internet estable
- Resolución mínima de pantalla: 1024x768 px

---

## 3. Panel Principal

Al iniciar sesión correctamente, se mostrará el **Panel Principal del Administrador** con las siguientes opciones:

### Opciones del Menú Principal:

1. **Vendedores** - Gestionar vendedores del sistema
2. **Visitas** - Supervisar todas las visitas realizadas
3. **Clientes** - Administrar la base de datos de clientes
4. **Agenda** - Visualizar calendario de visitas
5. **Sugerencias** - Crear y gestionar sugerencias para vendedores
6. **Administradores** - Gestionar otros administradores

Para acceder a cualquier módulo, simplemente haga clic sobre la opción deseada.

---

## 4. Gestión de Vendedores

### 4.1 Visualizar Vendedores

1. Desde el panel principal, hacer clic en **"Vendedores"**
2. Se mostrará una lista con todos los vendedores registrados
3. Cada tarjeta de vendedor muestra:
   - Nombre completo
   - Email
   - Teléfono
   - Estado (Activo/Inactivo)

### 4.2 Registrar Nuevo Vendedor

1. Hacer clic en el botón **"+ Agregar"** (ícono verde con signo más)
2. Completar el formulario con los siguientes datos:
   - **Nombre:** Nombre del vendedor (obligatorio)
   - **Apellido:** Apellido del vendedor (obligatorio)
   - **Email:** Correo electrónico único (obligatorio)
   - **Contraseña:** Contraseña de acceso (obligatorio, mínimo 6 caracteres)
   - **Teléfono:** Número de contacto (obligatorio)
3. Hacer clic en **"Registrar"**
4. El sistema mostrará un mensaje de confirmación
5. El nuevo vendedor aparecerá en la lista

### 4.3 Editar Vendedor

1. En la lista de vendedores, localizar al vendedor que desea editar
2. Hacer clic en el ícono de **lápiz (Editar)** en la tarjeta del vendedor
3. Se abrirá un formulario con los datos actuales
4. Modificar los campos deseados:
   - Nombre
   - Apellido
   - Email
   - Teléfono
   - Contraseña (opcional - solo si desea cambiarla)
5. Hacer clic en **"Guardar cambios"**
6. El sistema confirmará la actualización

### 4.4 Eliminar Vendedor

1. En la tarjeta del vendedor, hacer clic en el ícono de **papelera (Eliminar)**
2. Se mostrará un mensaje de confirmación
3. Confirmar la eliminación haciendo clic en **"Sí, eliminar"**
4. El vendedor pasará a estado inactivo

**Nota importante:** Eliminar un vendedor no borra su información del sistema, solo lo inactiva. Sus visitas y clientes asociados se mantienen.

### 4.5 Filtrar Vendedores

1. Hacer clic en el ícono de **filtro** en la parte superior
2. Se abrirá un menú con opciones:
   - **Activos:** Muestra solo vendedores activos
   - **Inactivos:** Muestra solo vendedores inactivos
   - **Todos:** Muestra todos los vendedores
3. Seleccionar la opción deseada

### 4.6 Buscar Vendedor

1. Utilizar la barra de búsqueda en la parte superior
2. Escribir el nombre, apellido, email o teléfono del vendedor
3. La lista se filtrará automáticamente mientras escribe

### 4.7 Reactivar Vendedor Inactivo

1. Cambiar el filtro a **"Inactivos"**
2. Localizar al vendedor que desea reactivar
3. Hacer clic en el botón **"Reactivar"**
4. Confirmar la acción
5. El vendedor volverá a estar activo en el sistema

---

## 5. Gestión de Visitas

### 5.1 Visualizar Visitas

1. Desde el panel principal, hacer clic en **"Visitas"**
2. Se mostrará una tabla con todas las visitas del sistema
3. Información mostrada por cada visita:
   - Cliente (nombre y comercio)
   - Vendedor asignado
   - Clasificación (En proceso, Concretada, Cotizado, Fallida)
   - Fecha programada
   - Horario (inicio y fin)
   - Dirección
   - Estado (Pendiente/Completada)
   - Comentario

### 5.2 Tipos de Vistas

El sistema ofrece dos formas de visualizar las visitas:

#### Vista de Tarjetas (Móvil)
- Cada visita se muestra en una tarjeta individual
- Ideal para dispositivos móviles
- Muestra información resumida

#### Vista de Tabla (Desktop)
- Todas las visitas en formato tabla
- Permite ordenar por columnas
- Mejor para análisis de datos
- Más información visible simultáneamente

### 5.3 Filtrar Visitas

1. Hacer clic en el ícono de **filtro**
2. Aplicar filtros por:
   - **Cliente:** Seleccionar de la lista de clientes
   - **Vendedor:** Seleccionar de la lista de vendedores
   - **Clasificación:** En proceso, Concretada, Cotizado, Fallida
   - **Estado:** Pendiente o Completada
   - **Rango de Fechas:** 
     - Fecha desde
     - Fecha hasta
3. Hacer clic en **"Aplicar filtros"**
4. Para limpiar filtros, hacer clic en **"Limpiar filtros"**

### 5.4 Buscar Visitas

1. Utilizar la barra de búsqueda
2. El sistema buscará en:
   - Nombre del cliente
   - Nombre del comercio
   - Nombre del vendedor
   - Dirección
   - Comentarios
3. Los resultados se filtran en tiempo real

### 5.5 Ordenar Visitas

1. En la vista de tabla, hacer clic en el encabezado de cualquier columna
2. Columnas ordenables:
   - Cliente
   - Comercio
   - Vendedor
   - Clasificación
   - Fecha
   - Hora
   - Estado
3. Hacer clic nuevamente para invertir el orden

### 5.6 Ver Comentario de Visita

1. Localizar la visita en la lista
2. En la columna "Comentario", hacer clic en **"Ver comentario"**
3. Se abrirá una ventana modal mostrando el comentario completo
4. Hacer clic fuera de la ventana o en **"Cerrar"** para salir

### 5.7 Exportar o Imprimir

El sistema permite navegar entre páginas si hay muchas visitas:
- Usar los controles de paginación en la parte inferior
- Muestra el número total de resultados
- Navegar entre páginas para ver más visitas

---

## 6. Gestión de Clientes

### 6.1 Visualizar Clientes

1. Desde el panel principal, hacer clic en **"Clientes"**
2. Se mostrará la lista completa de clientes
3. Información mostrada:
   - Nombre completo
   - Nombre comercial
   - Email
   - Teléfono
   - Ciudad
   - Provincia
   - Vendedor asignado
   - Estado (Activo/Inactivo)

### 6.2 Registrar Nuevo Cliente

1. Hacer clic en el botón **"+ Agregar"**
2. Completar el formulario de registro:

**Información Personal:**
   - Nombre (obligatorio)
   - Apellido (obligatorio)
   - Email (obligatorio, formato válido)
   - Teléfono (obligatorio)

**Información Comercial:**
   - Nombre del comercio (obligatorio)
   - Razón social (opcional)

**Ubicación:**
   - Dirección (obligatorio)
   - Ciudad (obligatorio)
   - Provincia (obligatorio)
   - Código Postal (opcional)
   - El sistema calculará automáticamente las coordenadas GPS para geolocalización

**Asignación:**
   - Vendedor asignado (obligatorio - seleccionar de la lista)

3. Hacer clic en **"Registrar"**
4. El sistema confirmará el registro exitoso
5. El cliente aparecerá en la lista

### 6.3 Editar Cliente

1. Localizar el cliente en la lista
2. Hacer clic en el ícono de **lápiz (Editar)**
3. Modificar los campos necesarios
4. **Importante:** Si cambia la dirección, el sistema recalculará las coordenadas GPS
5. Hacer clic en **"Guardar cambios"**
6. El sistema confirmará la actualización

### 6.4 Eliminar Cliente

1. En la tarjeta del cliente, hacer clic en el ícono de **papelera**
2. Aparecerá un mensaje de confirmación
3. Confirmar haciendo clic en **"Sí, eliminar"**
4. El cliente pasará a estado inactivo

**Nota:** El cliente no se borra del sistema, solo se inactiva. Sus visitas históricas se mantienen.

### 6.5 Ver Cliente Inactivo

1. Hacer clic en el botón de **filtro**
2. Seleccionar **"Inactivos"**
3. Se mostrarán los clientes inactivos
4. Al hacer clic en un cliente inactivo, verá su información completa

### 6.6 Reactivar Cliente

1. Con el filtro en "Inactivos", localizar el cliente
2. Hacer clic en el botón **"Reactivar"**
3. Confirmar la acción
4. El cliente volverá a estar activo

### 6.7 Filtrar Clientes

**Por Estado:**
- Activos
- Inactivos
- Todos

**Por Vendedor:**
1. Hacer clic en el filtro
2. Seleccionar un vendedor específico
3. Ver solo los clientes asignados a ese vendedor

### 6.8 Buscar Clientes

1. Usar la barra de búsqueda
2. El sistema busca en:
   - Nombre
   - Apellido
   - Email
   - Teléfono
   - Nombre comercial
   - Ciudad
   - Dirección
3. Resultados en tiempo real mientras escribe

### 6.9 Cambiar Vendedor Asignado

1. Editar el cliente
2. En el campo "Vendedor asignado", seleccionar el nuevo vendedor
3. Guardar cambios
4. Todas las visitas futuras se pueden reasignar según sea necesario

---

## 7. Agenda de Visitas

### 7.1 Acceder a la Agenda

1. Desde el panel principal, hacer clic en **"Agenda"**
2. Se mostrará un calendario interactivo con todas las visitas programadas

### 7.2 Vistas del Calendario

El sistema ofrece tres vistas diferentes:

**Vista Mensual:**
- Muestra todo el mes
- Ideal para planificación general
- Click en los botones de navegación para cambiar de mes

**Vista Semanal:**
- Muestra una semana completa
- Detalle de horarios por día
- Mejor para planificación a corto plazo

**Vista Diaria:**
- Muestra un día específico
- Máximo detalle de horarios
- Ideal para seguimiento detallado

### 7.3 Cambiar entre Vistas

1. En la parte superior del calendario, localizar los botones:
   - **Mes**
   - **Semana**
   - **Día**
2. Hacer clic en la vista deseada
3. El calendario se actualizará automáticamente

### 7.4 Navegar en el Calendario

**Botones de Navegación:**
- **Anterior (<)**: Ir al período anterior
- **Hoy**: Volver a la fecha actual
- **Siguiente (>)**: Ir al período siguiente

**Navegación Rápida:**
- Hacer clic en una fecha específica para ir a ese día

### 7.5 Filtrar por Vendedor

1. En la parte superior, localizar el selector de vendedor
2. Opciones disponibles:
   - **Todos los vendedores**: Muestra todas las visitas
   - **Vendedor específico**: Muestra solo visitas de ese vendedor
3. Seleccionar el vendedor deseado
4. El calendario se actualizará mostrando solo sus visitas

### 7.6 Ver Detalles de una Visita

1. En el calendario, localizar una visita (aparece como evento)
2. Hacer clic sobre la visita
3. Se mostrará información:
   - Cliente
   - Nombre comercial
   - Horario (inicio y fin)
   - Estado (pendiente/completada)
   - Dirección

### 7.7 Códigos de Color

El calendario usa colores para diferenciar estados:
- **Color principal**: Visitas pendientes
- **Color alternativo**: Visitas completadas
- Los colores ayudan a identificar rápidamente el estado

### 7.8 Imprimir Agenda

Para imprimir la agenda:
1. Usar la función de impresión del navegador (Ctrl+P o Cmd+P)
2. El sistema aplicará formato optimizado para impresión
3. Seleccionar las opciones de impresión deseadas

---

## 8. Sugerencias

### 8.1 ¿Qué son las Sugerencias?

Las sugerencias son mensajes que el administrador envía a los vendedores para:
- Comunicar estrategias de venta
- Informar sobre promociones
- Dar instrucciones específicas
- Compartir información importante

### 8.2 Visualizar Sugerencias

1. Desde el panel principal, hacer clic en **"Sugerencias"**
2. Se mostrará una lista con todas las sugerencias creadas
3. Información visible:
   - Fecha de creación
   - Mensaje
   - Vendedores destinatarios
   - Estado de lectura

### 8.3 Crear Nueva Sugerencia

1. Hacer clic en el botón **"+ Agregar sugerencia"**
2. Se abrirá un formulario modal

**Paso 1: Seleccionar Destinatarios**
- **Opción 1 - Todos los vendedores:**
  - Marcar la casilla "Todos los vendedores"
  - La sugerencia llegará a todos los vendedores activos

- **Opción 2 - Vendedores específicos:**
  - Desmarcar "Todos los vendedores"
  - Se mostrará la lista de vendedores
  - Seleccionar los vendedores deseados marcando sus casillas
  - Puede seleccionar múltiples vendedores

**Paso 2: Escribir el Mensaje**
- En el campo "Mensaje", escribir el contenido de la sugerencia
- No hay límite de caracteres
- Sea claro y específico

**Paso 3: Enviar**
- Hacer clic en **"Enviar sugerencia"**
- El sistema confirmará el envío
- Los vendedores recibirán una notificación

### 8.4 Editar Sugerencia

1. En la lista de sugerencias, localizar la sugerencia a editar
2. Hacer clic en el ícono de **lápiz (Editar)**
3. Se abrirá el formulario con la información actual
4. Modificar:
   - Lista de destinatarios
   - Contenido del mensaje
5. Hacer clic en **"Guardar cambios"**

**Nota:** Solo se puede editar una sugerencia si aún no ha sido leída por ningún vendedor.

### 8.5 Ver Destinatarios

1. En cada sugerencia, se muestra la lista de vendedores destinatarios
2. Ver si está marcado "Todos los vendedores" o vendedores específicos
3. Los vendedores que ya leyeron la sugerencia pueden tener un indicador

### 8.6 Eliminar Sugerencia

1. Localizar la sugerencia a eliminar
2. Hacer clic en el ícono de **papelera**
3. Confirmar la eliminación en el mensaje emergente
4. Hacer clic en **"Sí, eliminar"**

**Importante:** Al eliminar una sugerencia, se elimina para todos los vendedores, incluso si ya la leyeron.

### 8.7 Buscar Sugerencias

1. Usar la barra de búsqueda
2. El sistema buscará en:
   - Contenido del mensaje
   - Nombre de vendedores
   - Fecha
3. Resultados en tiempo real

### 8.8 Ordenar Sugerencias

Las sugerencias se pueden ordenar por:
- Fecha de creación (más reciente primero)
- Fecha de creación (más antigua primero)

---

## 9. Gestión de Administradores

### 9.1 Visualizar Administradores

1. Desde el panel principal, hacer clic en **"Administradores"**
2. Se mostrará la lista de todos los administradores
3. Información mostrada:
   - Nombre completo
   - Email
   - Teléfono
   - Estado (Activo/Inactivo)

### 9.2 Registrar Nuevo Administrador

1. Hacer clic en el botón **"+ Agregar"**
2. Completar el formulario:
   - **Nombre:** Nombre del administrador (obligatorio)
   - **Apellido:** Apellido del administrador (obligatorio)
   - **Email:** Correo electrónico único (obligatorio)
   - **Contraseña:** Contraseña de acceso (obligatorio, mínimo 6 caracteres)
   - **Teléfono:** Número de contacto (obligatorio)
3. Hacer clic en **"Registrar"**
4. El nuevo administrador recibirá acceso completo al sistema

**Nota de Seguridad:** 
- Cada administrador debe tener un email único
- La contraseña debe ser segura
- Comunique las credenciales de forma segura al nuevo administrador

### 9.3 Editar Administrador

1. Localizar al administrador en la lista
2. Hacer clic en el ícono de **lápiz (Editar)**
3. Modificar los campos necesarios:
   - Nombre
   - Apellido
   - Email
   - Teléfono
   - Contraseña (opcional)
4. Hacer clic en **"Guardar cambios"**

### 9.4 Eliminar Administrador

1. Hacer clic en el ícono de **papelera** en la tarjeta del administrador
2. Aparecerá un mensaje de confirmación
3. Confirmar con **"Sí, eliminar"**
4. El administrador pasará a estado inactivo

**Importante:** 
- No puede eliminarse a sí mismo
- Debe haber al menos un administrador activo en el sistema
- El administrador inactivo pierde acceso inmediatamente

### 9.5 Reactivar Administrador

1. Cambiar el filtro a **"Inactivos"**
2. Localizar al administrador
3. Hacer clic en **"Reactivar"**
4. Confirmar la acción
5. El administrador recupera acceso completo

### 9.6 Filtrar Administradores

Opciones de filtro:
- **Activos**: Solo administradores con acceso
- **Inactivos**: Administradores sin acceso
- **Todos**: Todos los administradores registrados

### 9.7 Buscar Administrador

1. Usar la barra de búsqueda
2. Buscar por:
   - Nombre
   - Apellido
   - Email
   - Teléfono
3. Resultados instantáneos

---

## 10. Cerrar Sesión

### 10.1 Salir del Sistema

Para cerrar sesión de forma segura:

1. Localizar el ícono de **usuario** o **menú** en la esquina superior derecha
2. Hacer clic en **"Cerrar Sesión"** o **"Logout"**
3. El sistema cerrará su sesión inmediatamente
4. Será redirigido a la página de inicio de sesión

### 10.2 Seguridad

**Recomendaciones:**
- Siempre cierre sesión al terminar de usar el sistema
- No deje la sesión abierta en computadoras compartidas
- Cierre sesión antes de cerrar el navegador
- En caso de inactividad prolongada, el sistema puede cerrar sesión automáticamente por seguridad

---

## Resolución de Problemas

### Problemas Comunes

**No puedo iniciar sesión:**
- Verificar que el email esté escrito correctamente
- Verificar que la contraseña sea correcta
- Contactar al administrador principal si olvidó su contraseña

**No veo información actualizada:**
- Actualizar la página (F5 o Ctrl+R)
- Verificar su conexión a Internet
- Limpiar caché del navegador si el problema persiste

**El sistema está lento:**
- Verificar la velocidad de su conexión a Internet
- Cerrar pestañas del navegador que no esté usando
- Verificar que no haya actualizaciones pendientes del navegador

**Los filtros no funcionan:**
- Hacer clic en "Limpiar filtros" y volver a aplicarlos
- Actualizar la página
- Verificar que haya datos que coincidan con los filtros aplicados

**No puedo agregar/editar registros:**
- Verificar que todos los campos obligatorios estén completos
- Verificar que no haya errores en el formato (email, teléfono, etc.)
- Asegurarse de tener conexión a Internet estable

---

## Soporte Técnico

Si encuentra problemas que no puede resolver:

1. Anote el mensaje de error exacto (si aparece)
2. Anote qué estaba haciendo cuando ocurrió el problema
3. Tome una captura de pantalla si es posible
4. Contacte al soporte técnico con esta información

---

## Glosario

**Cliente:** Persona o negocio que es visitado por los vendedores

**Vendedor:** Usuario del sistema que realiza visitas a clientes

**Visita:** Actividad programada donde un vendedor visita a un cliente

**Sugerencia:** Mensaje del administrador dirigido a vendedores

**Estado:** Condición de un registro (Activo/Inactivo, Pendiente/Completado)

**Clasificación:** Resultado de una visita (En proceso, Concretada, Cotizado, Fallida)

**Geolocalización:** Coordenadas GPS calculadas automáticamente a partir de una dirección

---

## Conclusión

Este manual cubre todas las funcionalidades disponibles para administradores en el Sistema VadaCorp. Para cualquier consulta adicional o funcionalidad no documentada, por favor contacte al equipo de soporte técnico.

**Versión del Manual:** 1.0  
**Fecha:** Febrero 2026  
**Sistema:** VadaCorp - Gestión de Vendedores y Visitas
