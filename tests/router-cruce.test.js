'use strict';

const assert = require('assert');
const CP = require('../js/logic.js');

function test(nombre, fn) {
  try {
    fn();
    console.log('ok ' + nombre);
  } catch (err) {
    console.error('FAIL ' + nombre);
    console.error(err && err.stack ? err.stack : err);
    process.exitCode = 1;
  }
}

var HOY = new Date(2026, 11, 20);

function datos() {
  return {
    clientes: [
      { id: 'a', nombre: 'Lucía Prado Vega', proximo_vencimiento: '2026-12-15', archivado: 'NO' },
      { id: 'b', nombre: 'Tomás Ríos Luna', proximo_vencimiento: '2026-12-15', archivado: 'NO' },
      { id: 'c', nombre: 'Elena Soto Mar', proximo_vencimiento: '2026-12-15', archivado: 'NO' },
      { id: 'd', nombre: 'Bruno Canto Gil', proximo_vencimiento: '2026-12-15', archivado: 'NO' },
      { id: 'e', nombre: 'Al corriente Ejemplo', proximo_vencimiento: '2027-01-15', archivado: 'NO' },
      { id: 'f', nombre: 'Archivado Ejemplo', proximo_vencimiento: '2026-12-15', archivado: 'SI' }
    ],
    dispositivos: [
      { id: 'd1', cliente_id: 'b', mac: 'AA-BB-CC-DD-EE-02' }
    ],
    pagos: []
  };
}

test('pega la lista del router y cruza vencidos con nombres escritos distinto', function () {
  var texto = [
    '1\tVega_Lucia_Prado\tAA-BB-CC-DD-EE-01',
    '2\tNombre_Distinto\tAA-BB-CC-DD-EE-02',
    '3\tDra_Elena_Soto_Celular\tAA-BB-CC-DD-EE-03',
    '4\tDra_Elena_Soto_Ipad\tAA-BB-CC-DD-EE-04',
    '5\tCanto_Pereira\tAA-BB-CC-DD-EE-05',
    'renglón sin mac'
  ].join('\n');
  var r = CP.cruzarVencidosRouter(datos(), texto, HOY);
  assert.strictEqual(r.entradas.length, 5);
  assert.strictEqual(r.sinLeer, 1);
  assert.strictEqual(r.vencidos, 4);
  assert.deepStrictEqual(r.conAcceso.map(function (g) { return g.cliente.id; }), ['a', 'b', 'c']);
  assert.strictEqual(r.conAcceso[0].entradas[0].nombre, 'Vega_Lucia_Prado');
  assert.strictEqual(r.conAcceso[1].entradas[0].coincidencia, 'mac');
  assert.strictEqual(r.conAcceso[2].entradas.length, 2);
  assert.deepStrictEqual(r.probables.map(function (g) { return g.cliente.id; }), ['d']);
  assert.strictEqual(r.sinAcceso.length, 0);
  assert.deepStrictEqual(r.paraDesactivar.map(function (e) { return e.nombre; }), [
    'Vega_Lucia_Prado',
    'Nombre_Distinto',
    'Dra_Elena_Soto_Celular',
    'Dra_Elena_Soto_Ipad'
  ]);
});

test('tolera acentos, guiones bajos y error leve; quien no aparece queda aparte', function () {
  var texto = '1\tLucia_Pradp_Vega\tAA:BB:CC:DD:EE:01\n2\tPersona_Ajena\tAA-BB-CC-DD-EE-09';
  var r = CP.cruzarVencidosRouter(datos(), texto, HOY);
  assert.deepStrictEqual(r.conAcceso.map(function (g) { return g.cliente.id; }), ['a']);
  assert.deepStrictEqual(r.sinAcceso.map(function (c) { return c.id; }), ['b', 'c', 'd']);
  assert.strictEqual(r.paraDesactivar.length, 1);
});
