/**
 * Manifesta de recursos lingüísticos.
 *
 * Este archivo importa estáticamente todos los JSON de reglas y explicaciones.
 * webpack los empaqueta en el bundle. El cargador valida e indexa al iniciar.
 *
 * Formatos soportados: objeto único `{...}` o array `[{...}, {...}]`.
 * Los arrays se aplanan automáticamente.
 *
 * Para agregar una nueva regla o explicación:
 * 1. Crear el JSON en la carpeta correspondiente
 * 2. Importar y agregar al array correspondiente aquí
 */

import acentoDiacritico from './reglas/ortografia/acento-diacritico.json'
import contracciones from './reglas/ortografia/contracciones.json'
import hunspell from './reglas/ortografia/hunspell.json'
import acuerdoGeneroNumero from './reglas/gramatica/acuerdo-genero-numero.json'
import voseo from './reglas/regionalismos/voseo.json'
import erroresTipograficos from './reglas/ortografia/errores-tipograficos.json'
import erroresTipograficos2 from './reglas/ortografia/errores-tipograficos-2.json'
import erroresTipograficos3 from './reglas/ortografia/errores-tipograficos-3.json'
import confusionBv from './reglas/ortografia/confusion-bv.json'
import hMuda from './reglas/ortografia/h-muda.json'
import confusionGj from './reglas/ortografia/confusion-gj.json'
import confusionSzc from './reglas/ortografia/confusion-szc.json'
import abreviaturasInformales from './reglas/ortografia/abreviaturas-informales.json'
import nombresPropios from './reglas/ortografia/nombres-propios.json'
import doblesConsonantes from './reglas/ortografia/dobles-consonantes.json'
import acentoContextual from './reglas/sintaxis/acento-contextual.json'
import concordanciaSujetoVerbo from './reglas/gramatica/concordancia-sujeto-verbo.json'
import concordanciaArticulo from './reglas/gramatica/concordancia-articulo-sustantivo.json'
import mayusculasPostPuntuacion from './reglas/puntuacion/mayusculas-post-puntuacion.json'
import puntuacionDuplicada from './reglas/puntuacion/puntuacion-duplicada.json'
import muletillas from './reglas/estilo/muletillas.json'
import redundancias from './reglas/estilo/redundancias.json'
import vozPasiva from './reglas/estilo/voz-pasiva.json'
import sustantivosVagos from './reglas/estilo/sustantivos-vagos.json'
import preposiciones from './reglas/gramatica/preposiciones.json'
import conjunciones from './reglas/gramatica/conjunciones.json'
import comas from './reglas/puntuacion/comas.json'
import interrogacionExclamacion from './reglas/puntuacion/interrogacion-exclamacion.json'
import serEstar from './reglas/gramatica/ser-estar.json'
import oracionesCompuestas from './reglas/sintaxis/oraciones-compuestas.json'

import explicacionAcentoDiacritico from './explicaciones/acento-diacritico.json'
import explicacionContracciones from './explicaciones/contracciones.json'
import explicacionesHunspellAcuerdoRegionalismos from './explicaciones/hunspell-acuerdo-regionalismos.json'
import explicacionErroresTipograficos from './explicaciones/errores-tipograficos.json'
import explicacionConfusionBv from './explicaciones/confusion-bv.json'
import explicacionHMuda from './explicaciones/h-muda.json'
import explicacionConfusionGj from './explicaciones/confusion-gj.json'
import explicacionConfusionSzc from './explicaciones/confusion-szc.json'
import explicacionAbreviaturasInformales from './explicaciones/abreviaturas-informales.json'
import explicacionNombresPropios from './explicaciones/nombres-propios.json'
import explicacionDoblesConsonantes from './explicaciones/dobles-consonantes.json'
import explicacionAcentoContextual from './explicaciones/acento-contextual.json'
import explicacionConcordanciaSujetoVerbo from './explicaciones/concordancia-sujeto-verbo.json'
import explicacionConcordanciaArticulo from './explicaciones/concordancia-articulo.json'
import explicacionMayusculasPostPuntuacion from './explicaciones/mayusculas-post-puntuacion.json'
import explicacionPuntuacionDuplicada from './explicaciones/puntuacion-duplicada.json'
import explicacionMuletillas from './explicaciones/muletillas.json'
import explicacionRedundancias from './explicaciones/redundancias.json'
import explicacionVozPasiva from './explicaciones/voz-pasiva.json'
import explicacionSustantivosVagos from './explicaciones/sustantivos-vagos.json'
import explicacionParidadSignos from './explicaciones/paridad-signos.json'
import explicacionOracionesLargas from './explicaciones/oraciones-largas.json'
import explicacionCasing from './explicaciones/casing.json'
import explicacionPreposiciones from './explicaciones/preposiciones.json'
import explicacionConjunciones from './explicaciones/conjunciones.json'
import explicacionComas from './explicaciones/comas.json'
import explicacionInterrogacionExclamacion from './explicaciones/interrogacion-exclamacion.json'
import explicacionSerEstar from './explicaciones/ser-estar.json'
import explicacionOracionesCompuestas from './explicaciones/oraciones-compuestas.json'

type EntradaCruda = Record<string, unknown>

function aplanar(raw: EntradaCruda | EntradaCruda[]): EntradaCruda[] {
  return Array.isArray(raw) ? raw : [raw]
}

export const REGLAS_CRUDAS: EntradaCruda[] = [
  ...aplanar(acentoDiacritico as EntradaCruda | EntradaCruda[]),
  ...aplanar(contracciones as EntradaCruda | EntradaCruda[]),
  ...aplanar(hunspell as EntradaCruda | EntradaCruda[]),
  ...aplanar(acuerdoGeneroNumero as EntradaCruda | EntradaCruda[]),
  ...aplanar(voseo as EntradaCruda | EntradaCruda[]),
  ...aplanar(erroresTipograficos as EntradaCruda | EntradaCruda[]),
  ...aplanar(erroresTipograficos2 as EntradaCruda | EntradaCruda[]),
  ...aplanar(erroresTipograficos3 as EntradaCruda | EntradaCruda[]),
  ...aplanar(confusionBv as EntradaCruda | EntradaCruda[]),
  ...aplanar(hMuda as EntradaCruda | EntradaCruda[]),
  ...aplanar(confusionGj as EntradaCruda | EntradaCruda[]),
  ...aplanar(confusionSzc as EntradaCruda | EntradaCruda[]),
  ...aplanar(abreviaturasInformales as EntradaCruda | EntradaCruda[]),
  ...aplanar(nombresPropios as EntradaCruda | EntradaCruda[]),
  ...aplanar(doblesConsonantes as EntradaCruda | EntradaCruda[]),
  ...aplanar(acentoContextual as EntradaCruda | EntradaCruda[]),
  ...aplanar(concordanciaSujetoVerbo as EntradaCruda | EntradaCruda[]),
  ...aplanar(concordanciaArticulo as EntradaCruda | EntradaCruda[]),
  ...aplanar(mayusculasPostPuntuacion as EntradaCruda | EntradaCruda[]),
  ...aplanar(puntuacionDuplicada as EntradaCruda | EntradaCruda[]),
  ...aplanar(muletillas as EntradaCruda | EntradaCruda[]),
  ...aplanar(redundancias as EntradaCruda | EntradaCruda[]),
  ...aplanar(vozPasiva as EntradaCruda | EntradaCruda[]),
  ...aplanar(sustantivosVagos as EntradaCruda | EntradaCruda[]),
  ...aplanar(preposiciones as EntradaCruda | EntradaCruda[]),
  ...aplanar(conjunciones as EntradaCruda | EntradaCruda[]),
  ...aplanar(comas as EntradaCruda | EntradaCruda[]),
  ...aplanar(interrogacionExclamacion as EntradaCruda | EntradaCruda[]),
  ...aplanar(serEstar as EntradaCruda | EntradaCruda[]),
  ...aplanar(oracionesCompuestas as EntradaCruda | EntradaCruda[]),
]

export const EXPLICACIONES_CRUDAS: EntradaCruda[] = [
  ...aplanar(explicacionAcentoDiacritico as EntradaCruda | EntradaCruda[]),
  ...aplanar(explicacionContracciones as EntradaCruda | EntradaCruda[]),
  ...aplanar(explicacionesHunspellAcuerdoRegionalismos as EntradaCruda | EntradaCruda[]),
  ...aplanar(explicacionErroresTipograficos as EntradaCruda | EntradaCruda[]),
  ...aplanar(explicacionConfusionBv as EntradaCruda | EntradaCruda[]),
  ...aplanar(explicacionHMuda as EntradaCruda | EntradaCruda[]),
  ...aplanar(explicacionConfusionGj as EntradaCruda | EntradaCruda[]),
  ...aplanar(explicacionConfusionSzc as EntradaCruda | EntradaCruda[]),
  ...aplanar(explicacionAbreviaturasInformales as EntradaCruda | EntradaCruda[]),
  ...aplanar(explicacionNombresPropios as EntradaCruda | EntradaCruda[]),
  ...aplanar(explicacionDoblesConsonantes as EntradaCruda | EntradaCruda[]),
  ...aplanar(explicacionAcentoContextual as EntradaCruda | EntradaCruda[]),
  ...aplanar(explicacionConcordanciaSujetoVerbo as EntradaCruda | EntradaCruda[]),
  ...aplanar(explicacionConcordanciaArticulo as EntradaCruda | EntradaCruda[]),
  ...aplanar(explicacionMayusculasPostPuntuacion as EntradaCruda | EntradaCruda[]),
  ...aplanar(explicacionPuntuacionDuplicada as EntradaCruda | EntradaCruda[]),
  ...aplanar(explicacionMuletillas as EntradaCruda | EntradaCruda[]),
  ...aplanar(explicacionRedundancias as EntradaCruda | EntradaCruda[]),
  ...aplanar(explicacionVozPasiva as EntradaCruda | EntradaCruda[]),
  ...aplanar(explicacionSustantivosVagos as EntradaCruda | EntradaCruda[]),
  ...aplanar(explicacionParidadSignos as EntradaCruda | EntradaCruda[]),
  ...aplanar(explicacionOracionesLargas as EntradaCruda | EntradaCruda[]),
  ...aplanar(explicacionCasing as EntradaCruda | EntradaCruda[]),
  ...aplanar(explicacionPreposiciones as EntradaCruda | EntradaCruda[]),
  ...aplanar(explicacionConjunciones as EntradaCruda | EntradaCruda[]),
  ...aplanar(explicacionComas as EntradaCruda | EntradaCruda[]),
  ...aplanar(explicacionInterrogacionExclamacion as EntradaCruda | EntradaCruda[]),
  ...aplanar(explicacionSerEstar as EntradaCruda | EntradaCruda[]),
  ...aplanar(explicacionOracionesCompuestas as EntradaCruda | EntradaCruda[]),
]
