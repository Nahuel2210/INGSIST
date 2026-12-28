import { describe, expect, it } from 'vitest';
import { datosIniciales, nombreArchivo, validarJson } from './backup';
import { cambiarInicio, clavePeriodo } from './periodos';

const intento = (cambios: object) => validarJson(JSON.stringify({ ...datosIniciales(), ...cambios }));

describe('respaldo', () => {
  it('lo exportado se puede importar', () => {
    const datos = { ...datosIniciales(), planCursadas: { '2027-1': ['6111'] }, electivasAudesOk: true };
    datos.estados['6112'] = 'final_aprobado';
    const r = validarJson(JSON.stringify(datos));
    expect(r.ok && r.datos).toMatchObject(datos);
  });

  it.each([
    ['otra versión', { version: 2 }],
    ['estado inválido', { estados: { 6111: 'aprobada' } }],
    ['materia desconocida', { estados: { 9999: 'pendiente' } }],
    ['cuatrimestre fuera de la lista', { planCursadas: { '2040-1': ['6111'] } }],
    ['materia repetida', { planCursadas: { '2027-1': ['6111'], '2028-1': ['6111'] } }],
    ['clave heredada de Object', { planCursadas: { '2027-1': ['constructor'] } }],
    ['turnos ausentes', { turnosFinales: null }],
  ])('rechaza: %s', (_, cambios) => {
    expect(intento(cambios).ok).toBe(false);
  });

  it('rechaza texto que no es JSON', () => {
    expect(validarJson('{hola').ok).toBe(false);
    expect(validarJson('null').ok).toBe(false);
  });

  it('nombra el archivo con la fecha local', () => {
    expect(nombreArchivo(new Date(2027, 2, 5))).toBe('ingsist-progreso-2027-03-05.json');
  });
});

describe('cambiarInicio', () => {
  it('conserva lo planificado dentro del nuevo rango y sigue siendo válido', () => {
    const datos = { ...datosIniciales(), planCursadas: { '2027-1': ['6111'], '2028-2': ['6124'] } };
    const r = cambiarInicio(datos, { anio: 2027, cuatrimestre: 2 });
    expect(r.planCursadas).toEqual({ '2028-2': ['6124'] });
    expect(r.periodos.map(clavePeriodo)).toEqual(['2027-2', '2028-1', '2028-2', '2029-1']);
    expect(validarJson(JSON.stringify(r)).ok).toBe(true);
  });
});
