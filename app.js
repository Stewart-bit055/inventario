// ===========================
// SISTEMA DE GESTIÓN DE INVENTARIO CON ROLES
// JavaScript Vanilla con localStorage
// ===========================

class AuthManager {
    constructor() {
        this.usuarios = [];
        this.usuarioActual = null;
        this.loadUsuarios();
    }

    // Cargar usuarios del localStorage
    loadUsuarios() {
        const usuariosData = localStorage.getItem('usuarios');
        this.usuarios = usuariosData ? JSON.parse(usuariosData) : [];
        
        // Crear usuarios por defecto si no existen
        if (this.usuarios.length === 0) {
            this.crearUsuariosDefault();
        }

        // Verificar si hay sesión activa
        const sesion = localStorage.getItem('sesionActual');
        if (sesion) {
            this.usuarioActual = JSON.parse(sesion);
        }
    }

    // Crear usuarios de demostración
    crearUsuariosDefault() {
        this.usuarios = [
            {
                id: Date.now(),
                usuario: 'admin',
                password: 'admin123',
                rol: 'admin',
                estado: 'activo',
                fechaCreacion: new Date().toISOString()
            },
            {
                id: Date.now() + 1,
                usuario: 'empleado',
                password: 'emp123',
                rol: 'empleado',
                estado: 'activo',
                fechaCreacion: new Date().toISOString()
            }
        ];
        this.guardarUsuarios();
    }

    // Guardar usuarios en localStorage
    guardarUsuarios() {
        localStorage.setItem('usuarios', JSON.stringify(this.usuarios));
    }

    // Login
    login(usuario, password) {
        const user = this.usuarios.find(u => u.usuario === usuario && u.password === password);
        
        if (!user) {
            return { success: false, mensaje: 'Usuario o contraseña incorrectos' };
        }

        if (user.estado !== 'activo') {
            return { success: false, mensaje: 'Usuario desactivado' };
        }

        this.usuarioActual = {
            id: user.id,
            usuario: user.usuario,
            rol: user.rol
        };

        localStorage.setItem('sesionActual', JSON.stringify(this.usuarioActual));
        return { success: true, mensaje: 'Sesión iniciada correctamente' };
    }

    // Logout
    logout() {
        this.usuarioActual = null;
        localStorage.removeItem('sesionActual');
    }

    // Verificar si está autenticado
    isAuthenticated() {
        return this.usuarioActual !== null;
    }

    // Obtener rol actual
    getRolActual() {
        return this.usuarioActual ? this.usuarioActual.rol : null;
    }

    // Crear nuevo usuario (solo admin)
    crearUsuario(usuario, password, rol) {
        if (this.getRolActual() !== 'admin') {
            return { success: false, mensaje: 'No tienes permiso para crear usuarios' };
        }

        if (this.usuarios.some(u => u.usuario === usuario)) {
            return { success: false, mensaje: 'El usuario ya existe' };
        }

        const nuevoUsuario = {
            id: Date.now(),
            usuario: usuario,
            password: password,
            rol: rol,
            estado: 'activo',
            fechaCreacion: new Date().toISOString()
        };

        this.usuarios.push(nuevoUsuario);
        this.guardarUsuarios();
        return { success: true, mensaje: 'Usuario creado correctamente' };
    }

    // Crear nuevo usuario desde registro (sin estar autenticado)
    crearUsuarioRegistro(usuario, password, rol) {
        if (this.usuarios.some(u => u.usuario === usuario)) {
            return { success: false, mensaje: 'El usuario ya existe' };
        }

        const nuevoUsuario = {
            id: Date.now(),
            usuario: usuario,
            password: password,
            rol: rol,
            estado: 'activo',
            fechaCreacion: new Date().toISOString()
        };

        this.usuarios.push(nuevoUsuario);
        this.guardarUsuarios();
        return { success: true, mensaje: 'Cuenta creada correctamente' };
    }

    // Cambiar estado de usuario
    cambiarEstadoUsuario(usuarioId, nuevoEstado) {
        if (this.getRolActual() !== 'admin') {
            return false;
        }

        const usuario = this.usuarios.find(u => u.id === usuarioId);
        if (!usuario) return false;

        usuario.estado = nuevoEstado;
        this.guardarUsuarios();
        return true;
    }

    // Eliminar usuario
    eliminarUsuario(usuarioId) {
        if (this.getRolActual() !== 'admin') {
            return false;
        }

        const index = this.usuarios.findIndex(u => u.id === usuarioId);
        if (index === -1) return false;

        this.usuarios.splice(index, 1);
        this.guardarUsuarios();
        return true;
    }

    // Obtener lista de usuarios
    getUsuarios() {
        return this.usuarios;
    }
}

class InventoryManager {
    constructor(authManager) {
        this.productos = [];
        this.movimientos = [];
        this.papeleraProductos = [];
        this.auth = authManager;
        this.init();
    }

    // Inicializar la aplicación
    init() {
        this.loadData();
        
        if (this.auth.isAuthenticated()) {
            this.mostrarMainContent();
            this.setupEventListeners();
            this.actualizarUISegunRol();
            this.renderProductosList();
            this.renderMovimientosList();
            this.updateReportes();
            this.updateBadges();
            this.loadProductosInSelect();
            this.renderUsersTable();
            this.renderPapeleraProductos();
        } else {
            this.setupLoginListeners();
        }
    }

    // ===== MANEJO DE AUTENTICACIÓN =====

    setupLoginListeners() {
        document.getElementById('loginForm').addEventListener('submit', (e) => {
            e.preventDefault();

            const usuario = document.getElementById('loginUser').value;
            const password = document.getElementById('loginPassword').value;

            const resultado = this.auth.login(usuario, password);

            if (resultado.success) {
                document.getElementById('loginForm').reset();
                this.mostrarMainContent();
                this.setupEventListeners();
                this.actualizarUISegunRol();
                this.renderProductosList();
                this.renderMovimientosList();
                this.updateReportes();
                this.loadProductosInSelect();
                this.renderUsersTable();
                this.showAlert('Bienvenido ' + usuario, 'success');
            } else {
                this.showAlert(resultado.mensaje, 'danger');
            }
        });

        // Formulario de registro desde login
        document.getElementById('formRegisterUser').addEventListener('submit', (e) => {
            e.preventDefault();

            const usuario = document.getElementById('registerUsername').value;
            const password = document.getElementById('registerPassword').value;
            const confirmPassword = document.getElementById('registerConfirmPassword').value;
            const rol = document.getElementById('registerRole').value;

            if (password !== confirmPassword) {
                this.showAlert('Las contraseñas no coinciden', 'danger');
                return;
            }

            const resultado = this.auth.crearUsuarioRegistro(usuario, password, rol);

            if (resultado.success) {
                this.showAlert(resultado.mensaje + '. Ya puedes iniciar sesión', 'success');
                const modal = bootstrap.Modal.getInstance(document.getElementById('registerUserModal'));
                modal.hide();
                document.getElementById('formRegisterUser').reset();
                document.getElementById('loginForm').reset();
            } else {
                this.showAlert(resultado.mensaje, 'danger');
            }
        });
    }

    mostrarMainContent() {
        document.getElementById('loginPanel').style.display = 'none';
        document.getElementById('mainContent').style.display = 'block';
        this.actualizarInfoNavbar();
    }

    actualizarInfoNavbar() {
        const usuario = this.auth.usuarioActual;
        const rol = usuario.rol.charAt(0).toUpperCase() + usuario.rol.slice(1);
        
        document.getElementById('usuarioDisplay').textContent = `Usuario: ${usuario.usuario}`;
        const rolBadge = document.getElementById('roleDisplay');
        rolBadge.textContent = `Rol: ${rol}`;
        
        if (usuario.rol === 'admin') {
            rolBadge.classList.remove('bg-warning');
            rolBadge.classList.add('bg-danger');
        }
    }

    actualizarUISegunRol() {
        const rol = this.auth.getRolActual();

        // Mostrar/ocultar tab de admin y papelera
        if (rol === 'admin') {
            document.getElementById('adminTabItem').style.display = 'block';
            document.getElementById('papeleraTabItem').style.display = 'block';
        } else {
            document.getElementById('adminTabItem').style.display = 'none';
            document.getElementById('papeleraTabItem').style.display = 'none';
        }

        // Mostrar/ocultar botón de agregar producto
        const btnAgregarProducto = document.querySelector('[data-bs-target="#addProductModal"]');
        if (rol === 'admin') {
            btnAgregarProducto.style.display = 'block';
        } else {
            btnAgregarProducto.style.display = 'none';
        }

        // Renderizar tabla de productos para mostrar/ocultar acciones según rol
        this.renderProductosList();
    }

    // ===== ALMACENAMIENTO DE DATOS =====

    loadData() {
        const productosData = localStorage.getItem('productos');
        const movimientosData = localStorage.getItem('movimientos');
        const papeleraData = localStorage.getItem('papeleraProductos');
        
        this.productos = productosData ? JSON.parse(productosData) : [];
        this.movimientos = movimientosData ? JSON.parse(movimientosData) : [];
        this.papeleraProductos = papeleraData ? JSON.parse(papeleraData) : [];
    }

    saveData() {
        localStorage.setItem('productos', JSON.stringify(this.productos));
        localStorage.setItem('movimientos', JSON.stringify(this.movimientos));
        localStorage.setItem('papeleraProductos', JSON.stringify(this.papeleraProductos));
    }

    // ===== FUNCIONES DE PRODUCTOS =====

    // Generar código de producto automático
    generarCodigoProducto() {
        const ultimoProducto = this.productos.reduce((max, p) => {
            const numero = parseInt(p.codigo.replace('PROD', '')) || 0;
            return numero > max ? numero : max;
        }, 0);

        const nuevoNumero = (ultimoProducto + 1).toString().padStart(3, '0');
        return `PROD${nuevoNumero}`;
    }

    addProducto(codigo, nombre, cantidad, precio, minStock, categoria) {
        // Verificar permiso
        if (this.auth.getRolActual() !== 'admin') {
            this.showAlert('No tienes permiso para agregar productos', 'danger');
            return false;
        }

        // Si no se proporciona código, generar automático
        if (!codigo || codigo.trim() === '') {
            codigo = this.generarCodigoProducto();
        }

        if (this.productos.some(p => p.codigo === codigo)) {
            this.showAlert('El código del producto ya existe', 'danger');
            return false;
        }

        const producto = {
            id: Date.now(),
            codigo: codigo,
            nombre: nombre,
            cantidad: parseInt(cantidad),
            precio: parseFloat(precio),
            minStock: parseInt(minStock) || 5,
            categoria: categoria,
            fechaCreacion: new Date().toISOString(),
            ultimaActualizacion: new Date().toISOString(),
            creadoPor: this.auth.usuarioActual.usuario
        };

        this.productos.push(producto);
        this.saveData();
        this.renderProductosList();
        this.loadProductosInSelect();
        this.updateReportes();
        this.updateBadges();
        return { success: true, codigo: codigo };
    }

    updateProducto(id, codigo, nombre, cantidad, precio, minStock, categoria) {
        // Verificar permiso
        if (this.auth.getRolActual() !== 'admin') {
            this.showAlert('No tienes permiso para editar productos', 'danger');
            return false;
        }

        const producto = this.productos.find(p => p.id === id);
        
        if (!producto) return false;

        if (this.productos.some(p => p.id !== id && p.codigo === codigo)) {
            this.showAlert('El código del producto ya existe', 'danger');
            return false;
        }

        producto.codigo = codigo;
        producto.nombre = nombre;
        producto.cantidad = parseInt(cantidad);
        producto.precio = parseFloat(precio);
        producto.minStock = parseInt(minStock) || 5;
        producto.categoria = categoria;
        producto.ultimaActualizacion = new Date().toISOString();

        this.saveData();
        this.renderProductosList();
        this.loadProductosInSelect();
        this.updateReportes();
        this.updateBadges();
        return true;
    }

    deleteProducto(id) {
        // Verificar permiso
        if (this.auth.getRolActual() !== 'admin') {
            this.showAlert('No tienes permiso para eliminar productos', 'danger');
            return false;
        }

        const index = this.productos.findIndex(p => p.id === id);
        if (index === -1) return false;

        // Mover a papelera en lugar de eliminar
        const producto = this.productos[index];
        producto.fechaEliminacion = new Date().toISOString();
        this.papeleraProductos.push(producto);
        this.productos.splice(index, 1);
        
        this.saveData();
        this.renderProductosList();
        this.loadProductosInSelect();
        this.updateReportes();
        this.updateBadges();
        this.renderPapeleraProductos();
        return true;
    }

    // Recuperar producto de la papelera
    recuperarProducto(id) {
        if (this.auth.getRolActual() !== 'admin') {
            this.showAlert('No tienes permiso para recuperar productos', 'danger');
            return false;
        }

        const index = this.papeleraProductos.findIndex(p => p.id === id);
        if (index === -1) return false;

        // Mover de papelera a productos
        const producto = this.papeleraProductos[index];
        delete producto.fechaEliminacion;
        this.productos.push(producto);
        this.papeleraProductos.splice(index, 1);
        
        this.saveData();
        this.renderProductosList();
        this.loadProductosInSelect();
        this.updateReportes();
        this.updateBadges();
        this.renderPapeleraProductos();
        return true;
    }

    // Eliminar permanentemente de la papelera
    eliminarPermanentemente(id) {
        if (this.auth.getRolActual() !== 'admin') {
            this.showAlert('No tienes permiso para eliminar permanentemente', 'danger');
            return false;
        }

        const index = this.papeleraProductos.findIndex(p => p.id === id);
        if (index === -1) return false;

        this.papeleraProductos.splice(index, 1);
        this.saveData();
        this.renderPapeleraProductos();
        return true;
    }

    getProductoById(id) {
        return this.productos.find(p => p.id === id);
    }

    getProductoByCodigo(codigo) {
        return this.productos.find(p => p.codigo === codigo);
    }

    // ===== FUNCIONES DE MOVIMIENTOS =====

    addMovimiento(tipo, productoId, cantidad, razon, usuario) {
        const rol = this.auth.getRolActual();
        
        // Validar permisos según tipo
        if ((tipo === 'entrada' || tipo === 'salida') && rol !== 'admin' && rol !== 'empleado') {
            this.showAlert('No tienes permiso para registrar movimientos', 'danger');
            return false;
        }

        const producto = this.getProductoById(productoId);
        if (!producto) {
            this.showAlert('Producto no encontrado', 'danger');
            return false;
        }

        cantidad = parseInt(cantidad);

        if (tipo === 'salida' && producto.cantidad < cantidad) {
            this.showAlert(`Stock insuficiente. Disponible: ${producto.cantidad}`, 'danger');
            return false;
        }

        if (tipo === 'entrada') {
            producto.cantidad += cantidad;
        } else if (tipo === 'salida') {
            producto.cantidad -= cantidad;
        }

        const movimiento = {
            id: Date.now(),
            fecha: new Date().toISOString(),
            tipo: tipo,
            productoId: productoId,
            productoNombre: producto.nombre,
            cantidad: cantidad,
            razon: razon,
            usuario: usuario || this.auth.usuarioActual.usuario,
            cantidad_anterior: tipo === 'entrada' 
                ? producto.cantidad - cantidad 
                : producto.cantidad + cantidad,
            cantidad_nueva: producto.cantidad
        };

        this.movimientos.push(movimiento);
        producto.ultimaActualizacion = new Date().toISOString();
        
        this.saveData();
        this.renderProductosList();
        this.renderMovimientosList();
        this.updateReportes();
        this.updateBadges();
        
        return true;
    }

    deleteMovimiento(id) {
        // Solo admin puede eliminar movimientos
        if (this.auth.getRolActual() !== 'admin') {
            this.showAlert('No tienes permiso para eliminar movimientos', 'danger');
            return false;
        }

        const movimiento = this.movimientos.find(m => m.id === id);
        if (!movimiento) return false;

        const producto = this.getProductoById(movimiento.productoId);
        if (producto) {
            if (movimiento.tipo === 'entrada') {
                producto.cantidad -= movimiento.cantidad;
            } else if (movimiento.tipo === 'salida') {
                producto.cantidad += movimiento.cantidad;
            }
        }

        const index = this.movimientos.findIndex(m => m.id === id);
        this.movimientos.splice(index, 1);

        this.saveData();
        this.renderProductosList();
        this.renderMovimientosList();
        this.updateReportes();
        this.updateBadges();
        return true;
    }

    // ===== FUNCIONES DE RENDERIZADO =====

    renderProductosList() {
        const tbody = document.getElementById('productosTableBody');
        const searchTerm = document.getElementById('searchProductos').value.toLowerCase();
        const rol = this.auth.getRolActual();

        let productosFiltrados = this.productos.filter(p =>
            p.nombre.toLowerCase().includes(searchTerm) ||
            p.codigo.toLowerCase().includes(searchTerm) ||
            p.categoria.toLowerCase().includes(searchTerm)
        );

        if (productosFiltrados.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted">No hay productos registrados</td></tr>';
            return;
        }

        tbody.innerHTML = productosFiltrados.map(producto => {
            const valorTotal = (producto.cantidad * producto.precio).toFixed(2);
            const estado = this.getEstadoStock(producto);
            
            let acciones = `
                <div class="btn-group-action">
                    ${rol === 'admin' ? `
                        <button class="btn btn-sm btn-info" onclick="inventory.editProductoModal(${producto.id})" title="Editar">
                            <i class="bi bi-pencil"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="inventory.confirmDelete('producto', ${producto.id})" title="Eliminar">
                            <i class="bi bi-trash"></i>
                        </button>
                    ` : ''}
                </div>
            `;

            return `
                <tr>
                    <td><strong>${producto.codigo}</strong></td>
                    <td>${producto.nombre}</td>
                    <td>${producto.cantidad}</td>
                    <td>$${producto.precio.toFixed(2)}</td>
                    <td>$${valorTotal}</td>
                    <td>${estado}</td>
                    <td>${acciones}</td>
                </tr>
            `;
        }).join('');

        this.updateBadges();
    }

    renderMovimientosList() {
        const tbody = document.getElementById('movimientosTableBody');
        const tipoFilter = document.getElementById('filterTipo').value;
        const fechaFilter = document.getElementById('filterFecha').value;

        let movimientosFiltrados = this.movimientos.filter(m => {
            const matchTipo = !tipoFilter || m.tipo === tipoFilter;
            const matchFecha = !fechaFilter || m.fecha.split('T')[0] === fechaFilter;
            return matchTipo && matchFecha;
        });

        movimientosFiltrados.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

        if (movimientosFiltrados.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted">No hay movimientos registrados</td></tr>';
            return;
        }

        tbody.innerHTML = movimientosFiltrados.map(movimiento => {
            const fecha = new Date(movimiento.fecha).toLocaleDateString('es-ES');
            const tipo = movimiento.tipo === 'entrada' 
                ? '<span class="badge bg-success">Entrada</span>' 
                : '<span class="badge bg-danger">Salida</span>';

            return `
                <tr>
                    <td>${fecha}</td>
                    <td>${tipo}</td>
                    <td>${movimiento.productoNombre}</td>
                    <td>${movimiento.cantidad}</td>
                    <td>${movimiento.razon}</td>
                    <td>${movimiento.usuario}</td>
                    <td>
                        ${this.auth.getRolActual() === 'admin' ? `
                            <button class="btn btn-sm btn-danger" onclick="inventory.confirmDelete('movimiento', ${movimiento.id})" title="Eliminar">
                                <i class="bi bi-trash"></i>
                            </button>
                        ` : '-'}
                    </td>
                </tr>
            `;
        }).join('');
    }

    renderUsersTable() {
        const tbody = document.getElementById('usuariosTableBody');
        const usuarios = this.auth.getUsuarios();

        if (usuarios.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted">No hay usuarios registrados</td></tr>';
            return;
        }

        tbody.innerHTML = usuarios.map(usuario => {
            const fechaCreacion = new Date(usuario.fechaCreacion).toLocaleDateString('es-ES');
            const rol = usuario.rol.charAt(0).toUpperCase() + usuario.rol.slice(1);
            const estado = usuario.estado === 'activo' 
                ? '<span class="badge bg-success">Activo</span>'
                : '<span class="badge bg-danger">Inactivo</span>';

            return `
                <tr>
                    <td><strong>${usuario.usuario}</strong></td>
                    <td>${rol}</td>
                    <td>${estado}</td>
                    <td>${fechaCreacion}</td>
                    <td>
                        <button class="btn btn-sm btn-warning" onclick="inventory.toggleUserStatus(${usuario.id})" title="Cambiar estado">
                            <i class="bi bi-toggle-${usuario.estado === 'activo' ? 'on' : 'off'}"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="inventory.confirmDelete('usuario', ${usuario.id})" title="Eliminar">
                            <i class="bi bi-trash"></i>
                        </button>
                    </td>
                </tr>
            `;
        }).join('');
    }

    // ===== FUNCIONES AUXILIARES =====

    getEstadoStock(producto) {
        if (producto.cantidad === 0) {
            return '<span class="status-badge status-critico">Sin Stock</span>';
        } else if (producto.cantidad < producto.minStock) {
            return '<span class="status-badge status-bajo">Stock Bajo</span>';
        } else {
            return '<span class="status-badge status-ok">OK</span>';
        }
    }

    showAlert(mensaje, tipo = 'info') {
        const alertDiv = document.createElement('div');
        alertDiv.className = `alert alert-${tipo} alert-dismissible fade show position-fixed`;
        alertDiv.style.top = '100px';
        alertDiv.style.right = '20px';
        alertDiv.style.zIndex = '9999';
        alertDiv.style.maxWidth = '400px';
        alertDiv.innerHTML = `
            ${mensaje}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;

        document.body.appendChild(alertDiv);
        setTimeout(() => alertDiv.remove(), 4000);
    }

    loadProductosInSelect() {
        const select = document.getElementById('movementProduct');
        select.innerHTML = '<option value="">Seleccionar producto...</option>';

        this.productos.forEach(p => {
            const option = document.createElement('option');
            option.value = p.id;
            option.textContent = `${p.nombre} (Stock: ${p.cantidad})`;
            select.appendChild(option);
        });
    }

    editProductoModal(id) {
        const producto = this.getProductoById(id);
        if (!producto) return;

        document.getElementById('addProductModalTitle').textContent = 'Editar Producto';
        document.getElementById('productIdEdit').value = id;
        document.getElementById('productCode').value = producto.codigo;
        document.getElementById('productName').value = producto.nombre;
        document.getElementById('productQuantity').value = producto.cantidad;
        document.getElementById('productPrice').value = producto.precio;
        document.getElementById('productMinStock').value = producto.minStock;
        document.getElementById('productCategory').value = producto.categoria;

        const modal = new bootstrap.Modal(document.getElementById('addProductModal'));
        modal.show();
    }

    clearProductForm() {
        document.getElementById('addProductModalTitle').textContent = 'Agregar Producto';
        document.getElementById('productIdEdit').value = '';
        document.getElementById('formAddProduct').reset();
    }

    toggleUserStatus(usuarioId) {
        const usuario = this.auth.usuarios.find(u => u.id === usuarioId);
        if (!usuario) return;

        const nuevoEstado = usuario.estado === 'activo' ? 'inactivo' : 'activo';
        if (this.auth.cambiarEstadoUsuario(usuarioId, nuevoEstado)) {
            this.renderUsersTable();
            this.showAlert(`Usuario ${usuario.estado === 'activo' ? 'desactivado' : 'activado'} correctamente`, 'success');
        }
    }

    confirmDelete(tipo, id) {
        let mensaje = '';
        if (tipo === 'producto') {
            const producto = this.getProductoById(id);
            mensaje = `¿Está seguro de que desea eliminar el producto "${producto.nombre}"? Se moverá a la papelera donde puede recuperarlo.`;
        } else if (tipo === 'movimiento') {
            mensaje = '¿Está seguro de que desea eliminar este movimiento?';
        } else if (tipo === 'usuario') {
            const usuario = this.auth.usuarios.find(u => u.id === id);
            mensaje = `¿Está seguro de que desea eliminar el usuario "${usuario.usuario}"?`;
        } else if (tipo === 'papelera') {
            const producto = this.papeleraProductos.find(p => p.id === id);
            mensaje = `¿Está seguro de que desea eliminar permanentemente el producto "${producto.nombre}"? No podrá recuperarlo después.`;
        }

        document.getElementById('deleteMessage').textContent = mensaje;
        const confirmBtn = document.getElementById('confirmDeleteBtn');
        
        confirmBtn.replaceWith(confirmBtn.cloneNode(true));
        const newConfirmBtn = document.getElementById('confirmDeleteBtn');

        newConfirmBtn.addEventListener('click', () => {
            let exito = false;
            
            if (tipo === 'producto') {
                exito = this.deleteProducto(id);
                if (exito) this.showAlert('Producto movido a la papelera', 'success');
            } else if (tipo === 'movimiento') {
                exito = this.deleteMovimiento(id);
                if (exito) this.showAlert('Movimiento eliminado exitosamente', 'success');
            } else if (tipo === 'usuario') {
                exito = this.auth.eliminarUsuario(id);
                if (exito) {
                    this.renderUsersTable();
                    this.showAlert('Usuario eliminado exitosamente', 'success');
                }
            } else if (tipo === 'papelera') {
                exito = this.eliminarPermanentemente(id);
                if (exito) this.showAlert('Producto eliminado permanentemente', 'success');
            }

            if (!exito && tipo !== 'movimiento') {
                this.showAlert('No tienes permisos para realizar esta acción', 'danger');
            }

            const modal = bootstrap.Modal.getInstance(document.getElementById('deleteConfirmModal'));
            modal.hide();
        });

        const modal = new bootstrap.Modal(document.getElementById('deleteConfirmModal'));
        modal.show();
    }

    exportarReporte() {
        let csv = 'Reporte de Inventario\n';
        csv += new Date().toLocaleDateString() + '\n\n';

        csv += 'PRODUCTOS\n';
        csv += 'Código,Nombre,Cantidad,Precio,Valor Total\n';
        this.productos.forEach(p => {
            const valor = (p.cantidad * p.precio).toFixed(2);
            csv += `${p.codigo},"${p.nombre}",${p.cantidad},${p.precio},${valor}\n`;
        });

        csv += '\n\nMOVIMIENTOS\n';
        csv += 'Fecha,Tipo,Producto,Cantidad,Motivo\n';
        this.movimientos.forEach(m => {
            const fecha = new Date(m.fecha).toLocaleDateString('es-ES');
            csv += `${fecha},${m.tipo},"${m.productoNombre}",${m.cantidad},"${m.razon}"\n`;
        });

        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        
        link.setAttribute('href', url);
        link.setAttribute('download', `inventario_${new Date().getTime()}.csv`);
        link.style.visibility = 'hidden';
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        this.showAlert('Reporte exportado exitosamente', 'success');
    }

    // Actualizar badge de productos basado en stock > 0
    updateBadges() {
        const productosActivos = this.productos.filter(p => p.cantidad > 0).length;
        const badge = document.getElementById('totalProductosBadge');
        if (badge) {
            badge.textContent = `Productos: ${productosActivos}`;
        }
    }

    // Actualizar reportes
    updateReportes() {
        const totalProductos = this.productos.length;
        const valorInventario = this.productos.reduce((sum, p) => sum + (p.cantidad * p.precio), 0);
        const stockBajo = this.productos.filter(p => p.cantidad <= p.minStock).length;
        const totalMovimientos = this.movimientos.length;

        document.getElementById('reportTotalProductos').textContent = totalProductos;
        document.getElementById('reportValorInventario').textContent = `$${valorInventario.toFixed(2)}`;
        document.getElementById('reportStockBajo').textContent = stockBajo;
        document.getElementById('reportTotalMovimientos').textContent = totalMovimientos;

        // Productos con stock bajo
        const productosStockBajo = this.productos
            .filter(p => p.cantidad <= p.minStock)
            .map(p => `<li><strong>${p.nombre}</strong> (${p.cantidad}/${p.minStock})</li>`)
            .join('');
        document.getElementById('reportStockBajoList').innerHTML = productosStockBajo || '<p class="text-muted text-center">Sin productos con stock bajo</p>';

        // Top 5 productos por valor
        const top5 = this.productos
            .sort((a, b) => (b.cantidad * b.precio) - (a.cantidad * a.precio))
            .slice(0, 5)
            .map(p => `<li><strong>${p.nombre}</strong>: $${(p.cantidad * p.precio).toFixed(2)}</li>`)
            .join('');
        document.getElementById('reportTop5Productos').innerHTML = top5 || '<p class="text-muted text-center">Sin datos disponibles</p>';
    }

    // Renderizar papelera de productos
    renderPapeleraProductos() {
        const tbody = document.getElementById('papeleraTableBody');
        
        if (!tbody) {
            console.log('Tabla de papelera no encontrada en HTML');
            return;
        }

        if (this.papeleraProductos.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted">No hay productos en la papelera</td></tr>';
            return;
        }

        tbody.innerHTML = this.papeleraProductos.map(producto => {
            const fechaEliminacion = new Date(producto.fechaEliminacion).toLocaleDateString('es-ES');
            
            return `
                <tr>
                    <td><strong>${producto.codigo}</strong></td>
                    <td>${producto.nombre}</td>
                    <td>${producto.cantidad}</td>
                    <td>$${producto.precio.toFixed(2)}</td>
                    <td>${fechaEliminacion}</td>
                    <td>
                        <button class="btn btn-sm btn-success" onclick="inventory.recuperarProducto(${producto.id})" title="Recuperar">
                            <i class="bi bi-arrow-counterclockwise"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="inventory.confirmDelete('papelera', ${producto.id})" title="Eliminar permanentemente">
                            <i class="bi bi-trash"></i>
                        </button>
                    </td>
                </tr>
            `;
        }).join('');
    }

    // ===== EVENT LISTENERS =====

    setupEventListeners() {
        // Botón para auto-generar código de producto
        document.getElementById('generateProductCode').addEventListener('click', () => {
            const codigo = this.generarCodigoProducto();
            document.getElementById('productCode').value = codigo;
        });

        // Formulario de producto
        document.getElementById('formAddProduct').addEventListener('submit', (e) => {
            e.preventDefault();

            const productIdEdit = document.getElementById('productIdEdit').value;
            let codigo = document.getElementById('productCode').value.trim();
            const nombre = document.getElementById('productName').value;
            const cantidad = document.getElementById('productQuantity').value;
            const precio = document.getElementById('productPrice').value;
            const minStock = document.getElementById('productMinStock').value;
            const categoria = document.getElementById('productCategory').value;

            if (productIdEdit) {
                // Editar producto
                if (!codigo) {
                    this.showAlert('El código del producto es requerido al editar', 'danger');
                    return;
                }
                if (this.updateProducto(parseInt(productIdEdit), codigo, nombre, cantidad, precio, minStock, categoria)) {
                    this.showAlert('Producto actualizado exitosamente', 'success');
                    const modal = bootstrap.Modal.getInstance(document.getElementById('addProductModal'));
                    modal.hide();
                    this.clearProductForm();
                }
            } else {
                // Agregar producto
                const resultado = this.addProducto(codigo, nombre, cantidad, precio, minStock, categoria);
                if (resultado && resultado.success) {
                    this.showAlert(`Producto agregado exitosamente con código ${resultado.codigo}`, 'success');
                    const modal = bootstrap.Modal.getInstance(document.getElementById('addProductModal'));
                    modal.hide();
                    this.clearProductForm();
                }
            }
        });

        document.getElementById('addProductModal').addEventListener('hide.bs.modal', () => {
            this.clearProductForm();
        });

        // Formulario de movimiento
        document.getElementById('formAddMovement').addEventListener('submit', (e) => {
            e.preventDefault();

            const tipo = document.getElementById('movementType').value;
            const productoId = parseInt(document.getElementById('movementProduct').value);
            const cantidad = document.getElementById('movementQuantity').value;
            const razon = document.getElementById('movementReason').value;
            const usuario = document.getElementById('movementUser').value;

            if (this.addMovimiento(tipo, productoId, cantidad, razon, usuario)) {
                this.showAlert('Movimiento registrado exitosamente', 'success');
                const modal = bootstrap.Modal.getInstance(document.getElementById('addMovementModal'));
                modal.hide();
                document.getElementById('formAddMovement').reset();
            }
        });

        // Formulario de usuario
        document.getElementById('formAddUser').addEventListener('submit', (e) => {
            e.preventDefault();

            const usuario = document.getElementById('newUsername').value;
            const password = document.getElementById('newPassword').value;
            const rol = document.getElementById('newUserRole').value;

            const resultado = this.auth.crearUsuario(usuario, password, rol);

            if (resultado.success) {
                this.showAlert(resultado.mensaje, 'success');
                const modal = bootstrap.Modal.getInstance(document.getElementById('addUserModal'));
                modal.hide();
                document.getElementById('formAddUser').reset();
                this.renderUsersTable();
            } else {
                this.showAlert(resultado.mensaje, 'danger');
            }
        });

        // Búsqueda de productos
        document.getElementById('searchProductos').addEventListener('input', () => {
            this.renderProductosList();
        });

        // Filtros de movimientos
        document.getElementById('filterTipo').addEventListener('change', () => {
            this.renderMovimientosList();
        });

        document.getElementById('filterFecha').addEventListener('change', () => {
            this.renderMovimientosList();
        });

        // Botón de exportar
        document.getElementById('exportarReportBtn').addEventListener('click', () => {
            this.exportarReporte();
        });

        // Botón de logout
        document.getElementById('logoutBtn').addEventListener('click', () => {
            this.auth.logout();
            location.reload();
        });
    }
}

// ===== INICIALIZAR LA APLICACIÓN =====
let authManager;
let inventory;

document.addEventListener('DOMContentLoaded', () => {
    authManager = new AuthManager();
    inventory = new InventoryManager(authManager);
});
