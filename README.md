# Sistema de Gestión de Inventario con Roles

Una aplicación web moderna con **sistema de autenticación y control de permisos** para gestionar el inventario de tu empresa. Implementa dos roles diferenciados con funcionalidades específicas.

## 🎯 Características Principales

### 1. **Sistema de Autenticación**
- ✅ Login con usuario y contraseña
- ✅ Sesión persistente en localStorage
- ✅ Logout y cierre de sesión
- ✅ Validación de credenciales

### 2. **Roles del Sistema**

#### 👨‍💼 Administrador
- Crear, editar y eliminar productos
- Definir categorías
- Visualizar todo el inventario
- Ver historial completo de movimientos
- Acceder a panel de estadísticas (productos con bajo stock, más movimientos, etc.)
- Registrar entradas y salidas
- Gestionar usuarios (crear, activar/desactivar, eliminar)
- Exportar reportes
- Acceso a panel de administración

#### 🧑‍💻 Empleado
- Registrar entradas de productos (compras, devoluciones)
- Registrar salidas (ventas, ajustes)
- Consultar inventario disponible
- No puede eliminar productos
- No puede crear ni gestionar usuarios
- No puede ver panel de administración

### 3. **Gestión de Productos**
- ✅ CRUD completo (solo admin)
- ✅ Búsqueda en tiempo real
- ✅ Control automático de stock
- ✅ Stock mínimo configurable
- ✅ Categorización

### 4. **Movimientos de Inventario**
- ✅ Registrar entradas y salidas
- ✅ Control de stock automático
- ✅ Historial completo con fecha y tipo
- ✅ Reversión de movimientos (solo admin)
- ✅ Filtrado por tipo y fecha

### 5. **Reportes y Análisis**
- ✅ Valor total del inventario
- ✅ Productos con stock bajo
- ✅ Top 5 productos por valor
- ✅ Últimos movimientos
- ✅ Exportación a CSV

### 6. **Persistencia Total**
- ✅ Almacenamiento en localStorage
- ✅ Datos persistentes sin servidor
- ✅ Gestión completa de usuarios

## 🔐 Credenciales de Demo

### Administrador
```
Usuario: admin
Contraseña: admin123
```

### Empleado
```
Usuario: empleado
Contraseña: emp123
```

## 📋 Requisitos

- Navegador web moderno (Chrome, Firefox, Edge, Safari)
- Conexión a internet (para cargar Bootstrap)
- JavaScript habilitado

## 🚀 Cómo Usar

### 1. **Iniciar la Aplicación**
Abre `index.html` en tu navegador

### 2. **Pantalla de Login**
- Ingresa usuario y contraseña
- Usa las credenciales de demo para probar ambos roles
- El sistema validará credenciales y rol

### 3. **Pestaña: Productos** (Según Rol)

#### Admin puede:
- Agregar núevos productos
- Editar productos existentes
- Eliminar productos
- Ver todos los datos

#### Empleado:
- Solo puede consultar productos
- No ve botones de editar/eliminar
- No ve botón para agregar

### 4. **Pestaña: Movimientos**

#### Ambos roles pueden:
- Registrar entradas (compras, devoluciones)
- Registrar salidas (ventas, ajustes)
- Filtrar por tipo y fecha
- Consultar inventario

#### Admin también puede:
- Eliminar movimientos y revertir stock
- Ver todos los movimientos sin restricción

### 5. **Pestaña: Reportes** (Todos los roles)
- Visualizar estadísticas
- Ver productos con stock bajo
- Consultar Top 5 productos
- Ver últimos movimientos
- Exportar reporte a CSV

### 6. **Pestaña: Administración** (Solo Admin)

#### Gestión de Usuarios
- Crear nuevos usuarios
- Asignar rol (Admin o Empleado)
- Activar/desactivar usuarios
- Eliminar usuarios
- Ver lista completa

#### Cómo crear un usuario:
1. Ve a la pestaña "Administración"
2. Haz clic en "Nuevo Usuario"
3. Ingresa:
   - **Usuario**: Nombre de usuario único
   - **Contraseña**: Contraseña de acceso
   - **Rol**: Selecciona Admin o Empleado
4. Haz clic en "Crear Usuario"

#### Cambiar estado de usuario:
1. En la tabla de usuarios, usa el botón toggle para activar/desactivar
2. Los usuarios inactivos no pueden iniciar sesión

## 📊 Información en la Navbar

- **Rol**: Tu rol actual (Admin o Empleado)
- **Usuario**: Tu nombre de usuario
- **Productos**: Cantidad total de productos
- **Valor**: Valor total del inventario
- **Botón Salir**: Cierra tu sesión

## 🔒 Control de Permisos

### Productos
- **Crear**: Solo Admin
- **Editar**: Solo Admin
- **Eliminar**: Solo Admin
- **Consultar**: Todos

### Movimientos
- **Registrar**: Admin y Empleado
- **Eliminar**: Solo Admin
- **Ver historial**: Todos

### Usuarios
- **Crear**: Solo Admin
- **Modificar estado**: Solo Admin
- **Eliminar**: Solo Admin
- **Consultar**: Solo Admin

## 💾 Almacenamiento de Datos

Todos los datos se guardan en localStorage:
- `usuarios`: Lista de usuarios con credenciales y roles
- `productos`: Inventario de productos
- `movimientos`: Historial de transacciones
- `sesionActual`: Usuario actualmente logueado

### Hacer Backup de Datos
1. Abre Herramientas del Desarrollador (F12)
2. Ve a "Application" → "Local Storage"
3. Copia los datos de `usuarios`, `productos`, `movimientos`

### Limpiar Todos los Datos
```javascript
localStorage.clear()
```

## 🎨 Interfaz de Usuario

- **Diseño Responsive**: Funciona en computadoras, tablets y móviles
- **Bootstrap 5**: Framework CSS moderno
- **Diseño Intuitivo**: Fácil de usar sin capacitación
- **Iconografía**: Bootstrap Icons para mejor visualización
- **Notificaciones**: Alertas visuales para acciones

## 📁 Estructura de Archivos

```
GestiónDeInventario/
├── index.html          # Estructura HTML con login y vistas
├── styles.css          # Estilos y diseño responsive
├── app.js              # Lógica completa (AuthManager + InventoryManager)
└── README.md           # Este archivo
```

### Clases Principales en app.js

**AuthManager**: Gestiona autenticación y usuarios
- `login()`: Valida credenciales
- `logout()`: Cierra sesión
- `crearUsuario()`: Crea nuevos usuarios (solo admin)
- `cambiarEstadoUsuario()`: Activa/desactiva usuarios
- `eliminarUsuario()`: Elimina usuarios

**InventoryManager**: Gestiona el inventario
- `addProducto()`: Agrega productos (solo admin)
- `updateProducto()`: Edita productos (solo admin)
- `deleteProducto()`: Elimina productos (solo admin)
- `addMovimiento()`: Registra movimientos
- `deleteMovimiento()`: Elimina movimientos (solo admin)

## 🔧 Tecnologías Utilizadas

- **HTML5**: Estructura semántica
- **CSS3**: Estilos modernos y responsive
- **Bootstrap 5**: Framework CSS
- **JavaScript Vanilla**: Lógica sin librerías externas (excepto Bootstrap)
- **localStorage**: Almacenamiento cliente
- **Bootstrap Icons**: Iconografía

## 🎓 Guía de Roles Paso a Paso

### Admin - Primeros Pasos
1. Inicia con las credenciales: `admin / admin123`
2. Crea productos usando "Agregar Producto"
3. Crea un usuario Empleado en "Administración"
4. Presiona logout para cambiar de usuario

### Empleado - Primeros Pasos
1. Inicia con: `empleado / emp123`
2. Verás los productos en modo consulta (sin editar)
3. Registra movimientos en "Movimientos"
4. Consulta reportes en "Reportes"
5. No verás la pestaña "Administración"

## 🚨 Restricciones de Seguridad

- **No se pueden duplicar usuarios**
- **No se pueden editar usuarios propios**
- **Las contraseñas se almacenan en texto** (para demo, en producción usar hash)
- **Un usuario inactivo no puede iniciar sesión**
- **Los permisos se validan en cada operación**

## 📈 Mejoras Futuras

Posibles enhancements:
- Backend con base de datos
- Autenticación OAuth
- Hash seguro de contraseñas
- Roles más granulares
- Auditoría de cambios
- Gráficos con Chart.js
- Sinc ualquier web
- Notificaciones en tiempo real
- Integración con APIs de proveedores

## ⚙️ Configuración

No requiere configuración adicional. La aplicación:
- Crea usuarios por defecto en la primera carga
- Usa localStorage para persistencia
- Es completamente cliente-side

## 🐛 Troubleshooting

### "No aparece la pestaña Administración"
- Verifica que hayas iniciado sesión como admin
- El rol se muestra en la esquina superior derecha

### "No puedo crear productos"
- Solo el rol Admin puede crear productos
- Inicia sesión con admin / admin123

### "Mi sesión se cierra al recargar"
- Verifica que el navegador permita localStorage
- No uses modo incógnito para persistencia

### Limpiar caché
```javascript
localStorage.clear()
location.reload()
```

## 📞 Soporte

Para problemas:
1. Abre Herramientas del Desarrollador (F12)
2. Ve a la pestaña "Console"
3. Busca mensajes de error
4. Asegúrate de usar credenciales válidas

## 📄 Licencia

Producto de código abierto. Modifications Are Permitted Freely.

---

## 📝 Historial de Prompts del Desarrollo

Esta sección documenta exactamente todos los prompts (solicitudes) que se realizaron para desarrollar esta aplicación, en el orden en que fueron solicitados.

### Prompt 1 - Aplicación Base
```
Desarrollar una aplicación web que simule la gestión de inventario de una empresa
```

### Prompt 2 - Sistema de Roles
```
Agrega un sistema de roles (Administrador y Empleado) 
con permisos específicos para cada rol. 
El administrador tendrá acceso total a crear, editar y eliminar productos. 
El empleado solo podrá registrar movimientos y consultar inventario.
```

### Prompt 3 - Creación de Usuarios
```
Agrega la opción de crear usuario y que se guarde en el LocalStorage
```

### Prompt 4 - Funcionalidades de Productos y Autenticación
```
Agrega el botón de crear usuario al formulario de inicio de sesión y permite que ese usuario creado 
también pueda ingresar a la pagina con sus credenciales, al crear un producto se debe generar 
el codigo del producto de forma automatica en consecutivo, los productos se deben poder editar y eliminar
```

### Prompt 5 - Papelera y Actualizaciones Dinámicas
```
Al guardar, eliminar o editar debe cerrar automaticamente el modal, 
los productos eliminados deben ir a una papelera donde se puedan recuperar, 
la cantidad de productos se debe actualizar dependiendo del stock en id=totalProductosBadge
```

### Prompt 6 - Diseño Visual con Colores Pastel
```
Asegurate de llevar los productos eliminados a la papelera, 
que sean visibles, la pagina debe tener colores pastel en la paleta del azul 
con un gradient agradable a la vista
```

---

**¡Gracias por usar nuestro Sistema de Gestión de Inventario!** 🎉

Versión con Roles y Papelera - Febrero 2026
#   i n v e n t a r i o  
 