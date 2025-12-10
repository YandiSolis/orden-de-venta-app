const IVARATE = 0.16;
let itemCounter = 0;
const productoSelect = document.getElementById('producto');
const precioInput = document.getElementById('precio');
const precioDisplay = document.getElementById('precio-display');
const unidadesInput = document.getElementById('unidades');
const productosLista = document.getElementById('productos-lista');
const subtotalSpan = document.getElementById('subtotal-amount');
const ivaSpan = document.getElementById('iva-amount');
const totalSpan = document.getElementById('total-final');

document.addEventListener('DOMContentLoaded', () => {
    updatePriceDisplay();
    calcularTotales();
});

productoSelect.addEventListener('change', updatePriceDisplay);

function updatePriceDisplay() {
    const selectedValue = JSON.parse(productoSelect.value);
    const precio = selectedValue.precio.toFixed(2);
    precioInput.value = precio;
    precioDisplay.textContent = precio;
}

function calcularTotales() {
    let subtotal = 0;
    productosLista.querySelectorAll('tr').forEach(row => {
        const montoCell = row.cells[4];
        subtotal += parseFloat(montoCell.textContent);
    });

    const iva = subtotal * IVARATE;
    const total = subtotal + iva;

    subtotalSpan.textContent = subtotal.toFixed(2);
    ivaSpan.textContent = iva.toFixed(2);
    totalSpan.textContent = total.toFixed(2);
}

function agregarProducto() {
    const selectedValue = JSON.parse(productoSelect.value);
    const productoNombre = selectedValue.nombre;
    const precioUnitario = parseFloat(precioInput.value);
    const unidades = parseInt(unidadesInput.value);

    if (unidades <= 0 || isNaN(unidades)) {
        alert("Por favor, introduce un número de unidades válido (mayor que 0).");
        return;
    }
    let productoExistente = Array.from(productosLista.querySelectorAll('tr')).find(row => {
        return row.cells[1].textContent === productoNombre;
    });

    if (productoExistente) {
        const unidadesInputEl = productoExistente.querySelector('.editable-units');
        const unidadesActuales = parseInt(unidadesInputEl.value);
        const nuevasUnidades = unidadesActuales + unidades;
        unidadesInputEl.value = nuevasUnidades;
        updateRowMonto(productoExistente, nuevasUnidades);
    } else {
        itemCounter++;
        const monto = (precioUnitario * unidades).toFixed(2);

        const newRow = productosLista.insertRow();
        newRow.setAttribute('data-price', precioUnitario); 
        newRow.innerHTML = `
            <td>${itemCounter}</td>
            <td>${productoNombre}</td>
            <td>${precioUnitario.toFixed(2)}</td>
            <td>
                <input type="number" class="editable-units" value="${unidades}" min="1" onchange="modificarUnidades(this.closest('tr'))">
            </td>
            <td>${monto}</td>
            <td>
                <button class="delete-btn" onclick="eliminarProducto(this.closest('tr'))">Eliminar</button>
            </td>
        `;

        unidadesInput.value = 1;
    }

    calcularTotales();
}

/**
 * @param {HTMLElement} row
 */
window.eliminarProducto = function(row) {
    row.remove();
    Array.from(productosLista.querySelectorAll('tr')).forEach((r, index) => {
        r.cells[0].textContent = index + 1;
    });
    itemCounter = productosLista.childElementCount; 
    calcularTotales();
}

/**
 * @param {HTMLElement} row 
 * @param {number} newUnits 
 */
function updateRowMonto(row, newUnits) {
    const precio = parseFloat(row.getAttribute('data-price'));
    const nuevoMonto = (precio * newUnits).toFixed(2);
    row.cells[4].textContent = nuevoMonto;
}

/**
 * @param {HTMLElement} row 
 */
window.modificarUnidades = function(row) {
    const unidadesInputEl = row.querySelector('.editable-units');
    let nuevasUnidades = parseInt(unidadesInputEl.value);

    if (nuevasUnidades <= 0 || isNaN(nuevasUnidades)) {
        alert("Las unidades deben ser al menos 1. Se restaurará a 1.");
        unidadesInputEl.value = 1;
        nuevasUnidades = 1;
    }

    updateRowMonto(row, nuevasUnidades);
    calcularTotales();
}